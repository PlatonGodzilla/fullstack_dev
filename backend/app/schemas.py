from pydantic import BaseModel, ConfigDict, Field


class FamilyMemberInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=200)


class FamilyMemberRead(FamilyMemberInput):
    model_config = ConfigDict(from_attributes=True)

    id: int


class MedicineInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    member_id: int = Field(gt=0, strict=True)
    name: str = Field(min_length=1, max_length=100)
    dose: str = Field(min_length=1, max_length=100)
    time: str = Field(pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$")
    note: str = Field(default="", max_length=500)
    taken: bool = Field(default=False, strict=True)


class MedicineTaken(BaseModel):
    model_config = ConfigDict(extra="forbid")

    taken: bool = Field(strict=True)


class MedicineRead(MedicineInput):
    model_config = ConfigDict(from_attributes=True)

    id: int


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=3, max_length=32, pattern=r"^[a-zA-Z0-9_]+$")
    password: str = Field(min_length=8, max_length=128, repr=False)


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str


class AccessToken(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
