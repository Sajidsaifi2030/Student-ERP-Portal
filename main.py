from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel
import sqlite3
import hashlib
import secrets

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

DB_PATH = BACKEND_DIR / "student_erp.db"

app = FastAPI(title="CampusOne Student ERP")


def connect_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()


def init_db():
    with connect_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                course TEXT NOT NULL,
                semester TEXT NOT NULL,
                email TEXT NOT NULL,
                password_hash TEXT NOT NULL
            )
        """)

        student = conn.execute(
            "SELECT id FROM students WHERE student_id=?",
            ("STU2026001",)
        ).fetchone()

        if not student:
            conn.execute("""
                INSERT INTO students
                (student_id, full_name, course, semester,
                 email, password_hash)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                "STU2026001",
                "Aarav Sharma",
                "B.Tech Computer Science",
                "Semester 6",
                "aarav.demo@campusone.edu",
                hash_password("student123")
            ))


init_db()

sessions = {}


class LoginData(BaseModel):
    student_id: str
    password: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/login")
def login(data: LoginData):
    with connect_db() as conn:
        student = conn.execute(
            "SELECT * FROM students WHERE student_id=?",
            (data.student_id.strip(),)
        ).fetchone()

    if not student:
        raise HTTPException(
            status_code=401,
            detail="Invalid Student ID or password"
        )

    if student["password_hash"] != hash_password(data.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid Student ID or password"
        )

    token = secrets.token_urlsafe(32)
    sessions[token] = student["id"]

    return {
        "token": token,
        "student": {
            "student_id": student["student_id"],
            "full_name": student["full_name"],
            "course": student["course"],
            "semester": student["semester"],
            "email": student["email"]
        }
    }


def get_student(request: Request):
    token = request.headers.get(
        "Authorization", ""
    ).replace("Bearer ", "").strip()

    student_id = sessions.get(token)

    if not student_id:
        raise HTTPException(
            status_code=401,
            detail="Please login first"
        )

    with connect_db() as conn:
        student = conn.execute(
            "SELECT * FROM students WHERE id=?",
            (student_id,)
        ).fetchone()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


@app.get("/api/me")
def get_profile(request: Request):
    s = get_student(request)

    return {
        "student_id": s["student_id"],
        "full_name": s["full_name"],
        "course": s["course"],
        "semester": s["semester"],
        "email": s["email"]
    }


@app.get("/api/attendance")
def get_attendance(request: Request):
    get_student(request)

    return {
        "present": 82,
        "absent": 8,
        "total": 90,
        "percentage": 91.1
    }


@app.get("/api/fees")
def get_fees(request: Request):
    get_student(request)

    return {
        "total_fee": 65000,
        "paid": 50000,
        "due": 15000,
        "status": "Partially Paid"
    }


@app.get("/api/results")
def get_results(request: Request):
    get_student(request)

    return [
        {
            "subject": "Data Structures",
            "marks": "86/100",
            "grade": "A"
        },
        {
            "subject": "Database Management",
            "marks": "92/100",
            "grade": "A+"
        },
        {
            "subject": "Computer Networks",
            "marks": "78/100",
            "grade": "B+"
        },
        {
            "subject": "Operating Systems",
            "marks": "88/100",
            "grade": "A"
        }
    ]


@app.post("/api/logout")
def logout(request: Request):
    token = request.headers.get(
        "Authorization", ""
    ).replace("Bearer ", "").strip()

    sessions.pop(token, None)

    return {"message": "Logged out"}


@app.get("/")
def home():
    return FileResponse(PROJECT_DIR / "index.html")


@app.get("/style.css")
def css_file():
    return FileResponse(
        PROJECT_DIR / "style.css",
        media_type="text/css"
    )


@app.get("/script.js")
def js_file():
    return FileResponse(
        PROJECT_DIR / "script.js",
        media_type="application/javascript"
    )


@app.get("/student-demo.png")
def student_photo():
    return FileResponse(
        PROJECT_DIR / "student-demo.jpeg",
        media_type="image/jpeg"
    )
