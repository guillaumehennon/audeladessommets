"""Convert GPX tracks/routes to lightweight GeoJSON before Vite builds."""
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET
from gpx_statistics import calculate_statistics

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'gpx'

def simplify(points, tolerance=5):
    if len(points) <= 2:
        return points
    # Local metric projection, suitable for regional hiking routes.
    scale = 111195 * math.cos(math.radians(sum(p[1] for p in points) / len(points)))
    xy = [(p[0] * scale, p[1] * 111195) for p in points]
    keep = {0, len(points)-1}
    stack = [(0, len(points)-1)]
    while stack:
        a, b = stack.pop()
        x, y = xy[a]
        dx, dy = xy[b][0]-x, xy[b][1]-y
        norm = dx*dx+dy*dy
        best, index = tolerance*tolerance, None
        for i in range(a+1, b):
            px, py = xy[i][0]-x, xy[i][1]-y
            t = max(0, min(1, (px*dx+py*dy)/norm)) if norm else 0
            d = (px-t*dx)**2+(py-t*dy)**2
            if d > best:
                best, index = d, i
        if index is not None:
            keep.add(index)
            stack.extend([(a,index),(index,b)])
    return [points[i] for i in sorted(keep)]

def convert(source):
    root = ET.parse(source).getroot()
    for element in root.iter():
        element.tag = element.tag.split('}')[-1]
    segments = root.findall('./trk/trkseg')
    groups = [s.findall('trkpt') for s in segments]
    if not any(len(g)>=2 for g in groups):
        groups = [r.findall('rtept') for r in root.findall('./rte')]
    lines = []
    total = 0
    for group in groups:
        points = []
        for p in group:
            lon, lat = float(p.attrib['lon']), float(p.attrib['lat'])
            if not (-180 <= lon <= 180 and -90 <= lat <= 90):
                raise ValueError('Invalid coordinates')
            points.append([lon,lat])
        if len(points)>=2:
            total += len(points)
            lines.append(simplify(points))
    if not lines:
        raise ValueError('No usable track or route')
    geometry = {'type':'LineString','coordinates':lines[0]} if len(lines)==1 else {'type':'MultiLineString','coordinates':lines}
    result = {'type':'FeatureCollection','features':[{'type':'Feature','properties':{},'geometry':geometry}]}
    statistics = calculate_statistics(groups)
    stats_target = source.with_suffix('.stats.json')
    stats_target.write_text(
        json.dumps(
            statistics,
            separators=(',', ':'),
            allow_nan=False
        ),
        encoding='utf-8'
    )
    target = source.with_suffix('.geojson')
    target.write_text(json.dumps(result,separators=(',',':'),allow_nan=False),encoding='utf-8')
    print(f'{source.name}: {total} -> {sum(map(len,lines))} points; {target.stat().st_size} bytes')

def main():
    if not ROOT.is_dir():
        raise SystemExit(f'Missing directory: {ROOT}')
    for source in sorted(ROOT.glob('*.gpx')):
        try:
            convert(source)
        except Exception as exc:
            raise SystemExit(f'{source.name}: {exc}') from exc

if __name__ == '__main__':
    main()
