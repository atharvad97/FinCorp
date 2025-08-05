from fastapi import APIRouter, HTTPException
from app import models, schemas
from groq import Groq
from datetime import datetime
from langdetect import detect
from googletrans import Translator

router = APIRouter()

groq_client = Groq(api_key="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")

translator = Translator()

def checkLanguage(text: str) -> str:
    language = detect(text)
    print(f"Detected language: {language}")
    return language

@router.post("/chat")
async def chat(request: schemas.ChatRequest):
    session_token = request.session_token
    if not session_token:
        raise HTTPException(status_code=401, detail="Session token required")

    # Query session document from MongoDB
    session_obj = models.Session.objects(session_token=session_token).first()
    if not session_obj:
        raise HTTPException(status_code=401, detail="Invalid session token")

    user = session_obj.user
    prompt = request.prompt

    prefix = "You are an official AI-powered personal financial advisor from Deutsche Bank. Please respond in English only." 

    prompt = prefix + prompt


    try:
        language = checkLanguage(prompt)
        chat_response = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-8b-8192"
        )
        response_text = chat_response.choices[0].message.content
        response_lang = checkLanguage(response_text)

        if language == response_lang:
            final_response = response_text
        else:
            translation_response = await translator.translate(response_text, dest=language)
            print(f"Original: {response_text}")
            print(f"Translated: {translation_response.text}")
            final_response = translation_response.text

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Error: {str(e)}")

    # Save chat history in MongoDB
    new_chat = models.ChatHistory(
        user=user,
        session=session_obj,
        prompt=prompt,
        response=final_response,
        timestamp=datetime.utcnow()
    )
    new_chat.save()

    return {"response": final_response}

@router.delete("/clear-chat")
async def clear_chat(session_token: str):
    session_obj = models.Session.objects(session_token=session_token).first()
    if not session_obj:
        raise HTTPException(status_code=401, detail="Invalid session token")

    # Delete chat history tied to this session
    models.ChatHistory.objects(session=session_obj).delete()
    return {"message": "Chat history cleared successfully."}
