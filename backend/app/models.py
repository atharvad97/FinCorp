from mongoengine import Document, StringField, IntField, FloatField, EmailField, DateTimeField, ReferenceField
from datetime import datetime
from mongoengine import connect
import os

# MongoDB Atlas connection URI
connect(
    host="mongodb+srv://root:root@chatdb.wlkt5jr.mongodb.net/?retryWrites=true&w=majority&appName=chatdb"
)

# User document
class User(Document):
    username = StringField(required=True, unique=True, max_length=100)
    email = EmailField(required=True, unique=True)
    password = StringField(required=True, max_length=255)

    name = StringField(max_length=150)
    age = IntField()
    occupation = StringField(max_length=150)
    income = FloatField()

    created_at = DateTimeField(default=datetime.utcnow)

# Session document
class Session(Document):
    user = ReferenceField(User, required=True)
    session_token = StringField(required=True, unique=True, max_length=255)
    created_at = DateTimeField(default=datetime.utcnow)

# Chat history document
class ChatHistory(Document):
    user = ReferenceField(User, required=True)
    session = ReferenceField(Session, required=True)
    prompt = StringField(required=True)
    response = StringField(required=True)
    timestamp = DateTimeField(default=datetime.utcnow)
