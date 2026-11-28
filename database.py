from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base,sessionmaker
declarative_base

#SQLite database

DATABASE_URL = "sqlite:///./student_erp.db"

#Database engine

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread":False}
)

#Database session

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

#Base class for models

Base = declarative_base()

#Database dependency

def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close ()