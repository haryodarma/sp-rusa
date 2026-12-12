from pydantic import BaseModel, ConfigDict

class Deer(BaseModel):
    id: int
    name: str
    slug: str | None = None

    model_config = ConfigDict(from_attributes=True)

class DeerCreate(BaseModel):
    name: str
    slug: str | None = None

    model_config = ConfigDict(from_attributes=True)

class DeerUpdate(BaseModel):
    name: str
    slug: str | None = None

    model_config = ConfigDict(from_attributes=True)