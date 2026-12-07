"""Structured SMS format for Case A intake: NEED WATER 5 SECTOR3.

Grammar (case-insensitive, order fixed):
    (NEED | SEND) <category> [quantity] [SECTOR<n> | WARD<n>]

A message that does not parse returns None and the caller falls back to
treating the whole text as free-form. The structured path exists because
it gives the classifier's category for free and names a place the sector
lookup can turn into coordinates, since SMS carries no GPS.
"""
import re

CATEGORIES = {"water": "water", "food": "food", "medical": "medical", "shelter": "shelter"}

_VERB = r"(?P<verb>NEED|SEND)"
_CATEGORY = r"(?P<category>WATER|FOOD|MEDICAL|SHELTER)"
_QTY = r"(?P<quantity>\d{1,4})"
_PLACE = r"(?P<place>(?:SECTOR|WARD)\s*-?\s*\d{1,3})"

# quantity and place are optional, in that order
_PATTERN = re.compile(
    rf"^\s*{_VERB}\s+{_CATEGORY}(?:\s+{_QTY})?(?:\s+{_PLACE})?\s*$",
    re.IGNORECASE,
)


def parse_structured_sms(text: str) -> dict | None:
    """Returns {category, quantity, place} or None when the message does not
    match the structured format."""
    match = _PATTERN.match(text or "")
    if match is None:
        return None
    place = match.group("place")
    return {
        "verb": match.group("verb").lower(),
        "category": CATEGORIES[match.group("category").lower()],
        "quantity": int(match.group("quantity")) if match.group("quantity") else None,
        "place": re.sub(r"\s+", "", place.upper()).replace("-", "") if place else None,
    }
