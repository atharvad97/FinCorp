from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime
import uuid
import logging

from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Configure logging
logging.basicConfig(level=logging.INFO)

# SQLite DB setup
DATABASE_URL = "sqlite:///./chat_history.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()

# DB model
class ChatHistory(Base):
    __tablename__ = "chats"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100))
    user_prompt = Column(Text)
    bot_response = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# FastAPI app
app = FastAPI()

# Request model
class ChatRequest(BaseModel):
    prompt: str
    session_id: str = None

# POST endpoint
@app.post("/chat")
def chat_endpoint(request: ChatRequest):
    session_id = request.session_id or str(uuid.uuid4())
    prompt = request.prompt

    # --- REPLACE this with your actual AI call ---
    response = f"AI says: '{prompt}'"
    # --------------------------------------------

    # Save to DB
    db = SessionLocal()
    chat_entry = ChatHistory(
        session_id=session_id,
        user_prompt=prompt,
        bot_response=response
    )
    db.add(chat_entry)
    db.commit()
    db.refresh(chat_entry)
    db.clo
