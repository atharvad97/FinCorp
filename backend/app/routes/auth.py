from fastapi import APIRouter, HTTPException
import uuid
import hashlib
from app import models, schemas

router = APIRouter()

def hash_password(password: str):
    return hashlib.sha256(password.encode()).hexdigest()

@router.post("/signup")
def signup(user: schemas.UserSignup):
    # Check if user exists
    if models.User.objects(username=user.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    
    hashed_pwd = hash_password(user.password)
    new_user = models.User(
        username=user.username,
        email=user.email,
        password=hashed_pwd,
        name=getattr(user, "name", None),
        age=getattr(user, "age", None),
        occupation=getattr(user, "occupation", None),
        income=getattr(user, "income", None)
    )
    new_user.save()
    return {"message": "User created successfully"}

@router.post("/login")
def login(credentials: schemas.UserLogin):
    user = models.User.objects(username=credentials.username).first()
    if not user or user.password != hash_password(credentials.password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    session_token = str(uuid.uuid4())
    new_session = models.Session(user=user, session_token=session_token)
    new_session.save()

    return {"session_token": session_token}
