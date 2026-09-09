"""
Pydantic schemas for User registration, login, profile, and authentication token response.
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, json_schema_extra={"example": "Rahul Sharma"})
    email: EmailStr = Field(..., json_schema_extra={"example": "rahul@scms.edu"})
    password: str = Field(..., min_length=6, max_length=100, json_schema_extra={"example": "Student@123"})


class UserLogin(BaseModel):
    email: EmailStr = Field(..., json_schema_extra={"example": "admin@scms.edu"})
    password: str = Field(..., json_schema_extra={"example": "Admin@123"})


class UserRead(BaseModel):
    id: int
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead
