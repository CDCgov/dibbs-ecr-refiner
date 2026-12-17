from __future__ import annotations

from typing import Any


class BaseApplicationException(Exception):
    """
    Base exception for all application-specific exceptions.
    """

    def __init__(self, message: str, details: dict[str, Any] | None = None):
        """
        Initialize the base application exception.

        Args:
            message: The error message to be displayed.
            details: Optional dictionary containing additional error details.
        """

        self.message = message
        self.details = details or {}
        super().__init__(self.message)


class StructureValidationError(BaseApplicationException):
    """
    Raised when XML structure doesn't match expected format.
    """


__all__ = [
    "BaseApplicationException",
    "StructureValidationError",
]
