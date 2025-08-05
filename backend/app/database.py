import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


#MONGO_URI = "mysql+pymysql://root:password@localhost/chat_db"
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://root:root@chatdb.wlkt5jr.mongodb.net/?retryWrites=true&w=majority&appName=chatdb")

from mongoengine import connect

connect(
    host="mongodb+srv://root:root@chatdb.wlkt5jr.mongodb.net/?retryWrites=true&w=majority&appName=chatdb"
)

from mongoengine import get_connection

conn = get_connection()
client_session = conn.start_session()
