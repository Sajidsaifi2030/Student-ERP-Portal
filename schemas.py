from pydantic import BaseModel

class StudentLogin(BaseModel):
    student_id: str
    password: str

class StudentPublicInfo(BaseModel):
    student_id: str
    full_name: str
    course: str
    semester: str
    email: str
