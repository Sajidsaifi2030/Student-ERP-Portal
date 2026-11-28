from dataclasses import dataclass

@dataclass
class Student:
    student_id: int
    full_name: str
    course: str
    semester: str
    email: str
