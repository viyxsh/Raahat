"""Place-name to coordinate lookup for SMS intake.

SMS carries no GPS, so a structured message names a sector or ward and this
table turns that into coordinates. The demo values are Bhopal-area points;
a real deployment would load its city's ward boundaries here.
"""

# SECTOR3 / SECTOR 3 / SECTOR-3 all normalise to the same key
SECTOR_COORDS = {
    "SECTOR1": (23.2114, 77.4119),
    "SECTOR2": (23.1987, 77.4281),
    "SECTOR3": (23.2136, 77.4402),
    "SECTOR4": (23.1865, 77.4047),
    "SECTOR5": (23.2251, 77.4215),
    "SECTOR6": (23.1927, 77.4470),
}


def resolve_place(place: str | None) -> tuple[float, float] | None:
    if not place:
        return None
    return SECTOR_COORDS.get(place.replace(" ", "").replace("-", "").upper())
