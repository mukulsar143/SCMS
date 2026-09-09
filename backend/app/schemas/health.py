"""
Pydantic schema for the health-check response.
"""

from pydantic import BaseModel, model_validator
from datetime import datetime, timezone
from typing import Optional


class HealthResponse(BaseModel):
    status: str
    database: str
    version: str = "0.1.0"
    timestamp: Optional[datetime] = None

    @model_validator(mode="after")
    def set_timestamp(self) -> "HealthResponse":
        if self.timestamp is None:
            self.timestamp = datetime.now(timezone.utc)
        return self
