from fastapi import FastAPI
from app.routes import auth, chat
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.include_router(auth.router)
app.include_router(chat.router)

origins = [
    "http://localhost:3000",  # local dev
    "https://frontend-314485200500.europe-west1.run.app",
    "169.254.169.126:*",
    "http://127.0.0.1:3000"  # if you have a custom domain
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Include your frontend port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8080)
