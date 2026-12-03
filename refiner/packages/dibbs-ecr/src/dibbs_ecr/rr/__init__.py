from __future__ import annotations

from dataclasses import dataclass
from typing import TypedDict

# NOTE:
# REPORTABLE CONDITION MODELS
# =============================================================================


@dataclass
class ReportableCondition:
    """
    Object to hold the properties of a reportable condition.
    """

    code: str
    display_name: str


@dataclass
class JurisdictionReportableConditions:
    """
    Object to hold all reportable conditions for a given jurisdiction.
    """

    jurisdiction: str
    conditions: list[ReportableCondition]


class ProcessedRR(TypedDict):
    """
    The returned result of processing an RR.
    """

    reportable_conditions: list[JurisdictionReportableConditions]


__all__ = [
    "JurisdictionReportableConditions",
    "ProcessedRR",
    "ReportableCondition",
]
