from fastapi import FastAPI, Depends
from fastapi.responses import FileResponse
from pathlib import Path

# from fastapi.middleware.cors import CORSMiddleware
# from sqlalchemy.orm import Session

# from database import engine, get_db
# from models import Base, Student
# from schemas import StudentCreate,StudentResponse

#Create database tables

# Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student ERP API")

BASE_DIR=Path(__file__).resolve().parent.parent

# #Allow frontend to connect

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

#Frontend

@app.get("/")
def home():
    return FileResponse(BASE_DIR / "index.html")

#CSS

@app.get("/style.css")
def css():
    return FileResponse(BASE_DIR / "style.css")

#Javascript

@app.get("/script.js")
def javascript():
    return FileResponse(BASE_DIR / "script.js")

#Backend test

@app.get("/api/test")
def test():
    return {"Working"}

# #Create student

# @app.post("/api/students",response_model=StudentResponse)
# def create_student(student: StudentCreate,db: Session = Depends(get_db)):
    
#     new_student = Student(
#         student_id=student.student_id,
#         name=student.name,
#         email=student.email,
#         password=student.password,
#         course=student.course,
#         semester=student.semester,
#     )

#     db.add(new_student)
#     db.commit()
#     db.refresh(new_student)

#     return new_student

# #Get all students

# @app.get("/api/students")
# def get_students(db: Session = Depends(get_db)):
#     students = db.query(Student).all()
#     return students