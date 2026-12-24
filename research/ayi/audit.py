"""Read-only GLB 2.0 audit. Python 3.9+, standard library."""
import argparse
import csv
import json
from pathlib import Path
import struct
import sys


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def inspect(path):
    data = path.read_bytes()
    magic, version, length, size, kind = struct.unpack_from('<4sIII4s', data)
    require((magic, version, length, kind) == (b'glTF', 2, len(data), b'JSON'), 'not GLB 2')
    j = json.loads(data[20:20+size])
    n, tag = struct.unpack_from('<I4s', data, 20+size)
    binary = memoryview(data)[28+size:]
    require(tag == b'BIN\0' and len(binary) == n, 'invalid BIN')
    require(len(j['buffers']) == 1 and 'uri' not in j['buffers'][0], 'external buffer')
    require(not any('sparse' in a for a in j['accessors']), 'sparse accessor')
    require(not any('compression' in x for x in j.get('extensionsUsed', [])), 'compressed mesh')
    views = j['bufferViews']
    spans = sorted((v.get('byteOffset', 0), v['byteLength']) for v in views)
    end = 0
    for start, width in spans:
        require(start >= end and width > 0 and start+width <= n, 'overlap or invalid view')
        end = start+width
    def accessor(i):
        return j['accessors'][i]
    attrs, idx, positions = set(), set(), set()
    triangles = 0
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            require(p.get('mode', 4) == 4 and not p.get('targets'), 'requires triangles without morphs')
            pos = p['attributes']['POSITION']
            positions.add(pos)
            attrs.update(accessor(i)['bufferView'] for i in p['attributes'].values())
            count = accessor(pos)['count']
            if 'indices' in p:
                idx.add(p['indices'])
                count = accessor(p['indices'])['count']
            require(count % 3 == 0, 'incomplete triangle')
            triangles += count//3
    images = {im['bufferView'] for im in j.get('images', [])}
    indexes = {accessor(i)['bufferView'] for i in idx}
    require(not (attrs & indexes or attrs & images or indexes & images), 'shared categories')
    peak, saving = -1, 0
    for i in sorted(idx):
        a = accessor(i)
        v = views[a['bufferView']]
        fmt = {5121:'B', 5123:'H', 5125:'I'}[a['componentType']]
        width = struct.calcsize('<'+fmt)
        start = v.get('byteOffset', 0)
        require(a['type']=='SCALAR' and not a.get('byteOffset') and
                'byteStride' not in v and a['count']*width == v['byteLength']
                and len(indexes)==len(idx), 'requires separate packed index views')
        raw = binary[start:start+v['byteLength']]
        maximum = max(x[0] for x in struct.iter_unpack('<'+fmt, raw))
        peak = max(peak, maximum)
        if width == 4 and maximum < 65535:
            # Round-trip every value, never modify source files.
            packed = b''.join(struct.pack('<H', x) for x, in struct.iter_unpack('<I', raw))
            require(all(x == y for x,y in zip(struct.iter_unpack('<H', packed),
                                               struct.iter_unpack('<I', raw))), 'round trip')
            saving += len(raw)-len(packed)
    def total(ids):
        return sum(views[i]['byteLength'] for i in ids)
    vb, ib, tb = map(total, (attrs, indexes, images))
    return dict(file=path.name, bytes=length, triangles=triangles,
                vertices=sum(accessor(i)['count'] for i in positions),
                vertex_bytes=vb, index_bytes=ib, image_bytes=tb,
                other_bytes=length-vb-ib-tb, max_index=peak, u16_payload_saving=saving)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    files = sorted(args.directory.glob('*.glb'))
    if not files:
        parser.error('no *.glb files')
    rows = []
    for path in files:
        try:
            rows.append(inspect(path))
        except (ValueError, KeyError, TypeError, IndexError, struct.error) as exc:
            parser.error(f'{path.name}: {exc}')
    out = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys(), lineterminator='\n')
    out.writeheader()
    out.writerows(sorted(rows, key=lambda r:-r['bytes']))


if __name__ == '__main__':
    main()
