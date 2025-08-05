from pydantic import BaseModel
from typing import Optional

class UserSignup(BaseModel):
    username: str
    email: str
    password: str
    name: Optional[str]
    age: Optional[int]
    occupation: Optional[str]
    income: Optional[float]

class UserLogin(BaseModel):
    username: str
    password: str

class ChatRequest(BaseModel):
    session_token: Optional[str]
    prompt: str
