"""A/B experiment only on exact known inputs, no files exported."""
import csv
import hashlib
import json
from pathlib import Path
import struct
import sys
import zlib


def read(b):
    size = struct.unpack_from('<I', b, 12)[0]
    return json.loads(b[20:20+size]), b[28+size:]


def view(j, data, number):
    v = j['bufferViews'][number]
    start = v.get('byteOffset', 0)
    return data[start:start+v['byteLength']]


def pad(data, char=b'\0'):
    return data + char*((-len(data)) % 4)


def pack(b, narrow):
    j, data = read(b)
    i, = [p['indices'] for m in j['meshes'] for p in m['primitives']]
    a = j['accessors'][i]
    payload = bytearray()
    for number, v in enumerate(j['bufferViews']):
        raw = view(j, data, number)
        v['byteOffset'] = len(payload)
        if narrow and number == a['bufferView']:
            if a['componentType'] != 5125 or len(raw) != a['count']*4:
                raise ValueError('unexpected accessor')
            raw = b''.join(struct.pack('<H', x) for x, in struct.iter_unpack('<I', raw))
            a['componentType'] = 5123
        v['byteLength'] = len(raw)
        payload.extend(pad(raw))
    j['buffers'][0]['byteLength'] = len(payload)
    meta = pad(json.dumps(j, separators=(',',':')).encode(), b' ')
    return (struct.pack('<4sIIII', b'glTF', 2, 28+len(meta)+len(payload), len(meta), 0x4E4F534A)
            + meta + struct.pack('<I4s', len(payload), b'BIN\0') + payload)


def compare(b, result):
    j, data = read(b)
    k, new = read(result)
    idx = j['accessors'][j['meshes'][0]['primitives'][0]['indices']]['bufferView']
    for i in range(len(j['bufferViews'])):
        x, y = view(j, data, i), view(k, new, i)
        if i == idx:
            y = b''.join(struct.pack('<I', n) for n, in struct.iter_unpack('<H', y))
        if x != y:
            raise ValueError(f'view {i} did not round-trip')


def gzip_size(b):
    stream = zlib.compressobj(6, zlib.DEFLATED, 31)
    return len(stream.compress(b)+stream.flush())


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('usage: python3 repack.py path/to/models')
    rows = []
    for line in Path(__file__).with_name('inputs.sha256').read_text().splitlines():
        expected, name = line.split()
        raw = (Path(sys.argv[1])/name).read_bytes()
        if hashlib.sha256(raw).hexdigest() != expected:
            sys.exit('unexpected file: '+name)
        a, b = pack(raw, False), pack(raw, True)
        compare(raw, b)
        rows.append([name,len(raw),len(a),len(b),gzip_size(a),gzip_size(b)])
    w = csv.writer(sys.stdout, lineterminator='\n')
    w.writerow(['file','original','control32','test16','gzip32','gzip16'])
    w.writerows(rows)
    print('zlib', zlib.ZLIB_RUNTIME_VERSION, 'totals', [sum(col) for col in list(zip(*rows))[1:]],file=sys.stderr)
