"""Calculate lightweight statistics and elevation profiles from GPX points."""

import math
from bisect import bisect_left

EARTH_RADIUS = 6371000
SAMPLE_STEP = 20
ELEVATION_THRESHOLD = 8
PROFILE_LIMIT = 600


def distance(a, b):
    lon1, lat1 = map(math.radians, a[:2])
    lon2, lat2 = map(math.radians, b[:2])
    h = (
        math.sin((lat2 - lat1) / 2) ** 2
        + math.cos(lat1) * math.cos(lat2)
        * math.sin((lon2 - lon1) / 2) ** 2
    )
    return 2 * EARTH_RADIUS * math.asin(math.sqrt(min(1, h)))


def interpolate(points, distances, position):
    i = bisect_left(distances, position)
    if i == 0:
        return points[0]
    if i >= len(points):
        return points[-1]
    span = distances[i] - distances[i - 1]
    ratio = (position - distances[i - 1]) / span if span else 0
    return [
        a + (b - a) * ratio
        for a, b in zip(points[i - 1], points[i])
    ]


def elevation_gain(values):
    if not values:
        return 0, 0
    gain = loss = 0
    reference = values[0]

    for altitude in values[1:]:
        delta = altitude - reference
        if abs(delta) >= ELEVATION_THRESHOLD:
            gain += max(0, delta)
            loss += max(0, -delta)
            reference = altitude

    return gain, loss


def calculate_statistics(groups):
    total_distance = 0
    total_gain = total_loss = 0
    elevations = []
    profiles = []
    complete = True

    for group in groups:
        if len(group) < 2:
            continue

        points = []
        for point in group:
            lon = float(point.attrib["lon"])
            lat = float(point.attrib["lat"])
            try:
                ele = float(point.findtext("ele", ""))
                if not math.isfinite(ele):
                    ele = None
            except ValueError:
                ele = None

            points.append([lon, lat, ele])

        distances = [0.0]
        for a, b in zip(points, points[1:]):
            distances.append(distances[-1] + distance(a, b))

        length = distances[-1]
        valid = all(p[2] is not None for p in points)

        if valid:
            elevations.extend(p[2] for p in points)

            positions = list(range(0, int(length), SAMPLE_STEP))
            positions.append(length)

            sampled = [
                interpolate(points, distances, d)[2]
                for d in positions
            ]

            gain, loss = elevation_gain(sampled)
            total_gain += gain
            total_loss += loss

            count = min(
                PROFILE_LIMIT,
                max(2, math.ceil(length / SAMPLE_STEP) + 1)
            )

            profile = []
            for i in range(count):
                d = length * i / (count - 1)
                lon, lat, ele = interpolate(points, distances, d)
                profile.append([
                    round((total_distance + d) / 1000, 3),
                    round(ele, 1),
                    round(lon, 6),
                    round(lat, 6)
                ])

            profiles.append(profile)
        else:
            complete = False

        total_distance += length

    available = complete and bool(elevations)

    return {
        "distanceKm": round(total_distance / 1000, 2),
        "ascentM": round(total_gain) if available else None,
        "descentM": round(total_loss) if available else None,
        "minElevationM": round(min(elevations)) if available else None,
        "maxElevationM": round(max(elevations)) if available else None,
        "profile": profiles if available else [],
        "method": {
            "distance": "haversine",
            "sampleStepM": SAMPLE_STEP,
            "elevationThresholdM": ELEVATION_THRESHOLD
        }
    }
