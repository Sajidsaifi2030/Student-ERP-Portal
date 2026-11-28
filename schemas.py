from pydantic import BaseModel

class StudentCreate(BaseModel):
    student_id:str
    name:str
    email:str
    password:str
    course:str
    semester:str

class StudentResponse(BaseModel):
    id:int
    student_id:str
    name:str
    email:str
    course:str
    semester:str

    class Config:
        from_attributes = True