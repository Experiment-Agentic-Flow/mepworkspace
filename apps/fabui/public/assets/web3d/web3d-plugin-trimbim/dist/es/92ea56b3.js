const t = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
  'a',
  'b',
  'c',
  'd',
  'e',
  'f',
  'g',
  'h',
  'i',
  'j',
  'k',
  'l',
  'm',
  'n',
  'o',
  'p',
  'q',
  'r',
  's',
  't',
  'u',
  'v',
  'w',
  'x',
  'y',
  'z',
  '_',
  '$',
];
class s {
  data;
  type = 'UUID';
  constructor({ data: t, ifcGuid: s, msGuid: a }) {
    t ? (this.data = t) : s ? this.setIfcGuid(s) : a ? this.setMsGuid(a) : (this.data = new Uint8Array(16));
  }
  fromJSON({ type: t, data: s }) {
    if ('UUID' !== t) throw TypeError('Incorrect type, type needs to be UUID');
    this.data = new Uint8Array(JSON.parse('[' + s + ']'));
  }
  equals(t) {
    for (let s = 0; s < 16; s++) if (this.data[s] !== t.data[s]) return !1;
    return !0;
  }
  toString() {
    return this.msGuid;
  }
  get msGuid() {
    const t = this.data.byteOffset,
      s = new DataView(this.data.buffer, t, 16);
    return `${s.getUint32(0, !0).toString(16).padStart(8, '0')}-${s.getUint16(4, !0).toString(16).padStart(4, '0')}-${s.getUint16(6, !0).toString(16).padStart(4, '0')}-${s.getUint8(8).toString(16).padStart(2, '0')}${s.getUint8(9).toString(16).padStart(2, '0')}-${s.getUint8(10).toString(16).padStart(2, '0')}${s.getUint8(11).toString(16).padStart(2, '0')}${s.getUint8(12).toString(16).padStart(2, '0')}${s.getUint8(13).toString(16).padStart(2, '0')}${s.getUint8(14).toString(16).padStart(2, '0')}${s.getUint8(15).toString(16).padStart(2, '0')}`;
  }
  setMsGuid(t) {
    this.data = this.data || new Uint8Array(16);
    const s = this.data.byteOffset,
      a = new DataView(this.data.buffer, s, 16),
      i = (s, a) => parseInt(t.slice(s, s + a), 16);
    (a.setUint32(0, i(0, 8), !0),
      a.setUint16(4, i(9, 4), !0),
      a.setUint16(6, i(14, 4), !0),
      a.setUint8(8, i(19, 2)),
      a.setUint8(9, i(21, 2)),
      a.setUint8(10, i(24, 2)),
      a.setUint8(11, i(26, 2)),
      a.setUint8(12, i(28, 2)),
      a.setUint8(13, i(30, 2)),
      a.setUint8(14, i(32, 2)),
      a.setUint8(15, i(34, 2)));
  }
  get ifcGuid() {
    const t = new Uint8Array(24),
      s = this.data;
    ((t[0] = s[15]),
      (t[1] = s[14]),
      (t[2] = s[13]),
      (t[3] = 0),
      (t[4] = s[12]),
      (t[5] = s[11]),
      (t[6] = s[10]),
      (t[7] = 0),
      (t[8] = s[9]),
      (t[9] = s[8]),
      (t[10] = s[6]),
      (t[11] = 0),
      (t[12] = s[7]),
      (t[13] = s[4]),
      (t[14] = s[5]),
      (t[15] = 0),
      (t[16] = s[0]),
      (t[17] = s[1]),
      (t[18] = s[2]),
      (t[19] = 0),
      (t[20] = s[3]),
      (t[21] = 0),
      (t[22] = 0),
      (t[23] = 0));
    const a = new Uint32Array(t.buffer);
    return (
      this.toBase64(a[5], 8) +
      this.toBase64(a[4], 24) +
      this.toBase64(a[3], 24) +
      this.toBase64(a[2], 24) +
      this.toBase64(a[1], 24) +
      this.toBase64(a[0], 24)
    );
  }
  setIfcGuid(t) {
    this.data = new Uint8Array(16);
    const s = this.fromBase64(t[0], 6) + this.fromBase64(t[1], 0),
      a = this.fromBase64(t[2], 18) + this.fromBase64(t[3], 12) + this.fromBase64(t[4], 6) + this.fromBase64(t[5], 0),
      i = this.fromBase64(t[6], 18) + this.fromBase64(t[7], 12) + this.fromBase64(t[8], 6) + this.fromBase64(t[9], 0),
      e =
        this.fromBase64(t[10], 18) + this.fromBase64(t[11], 12) + this.fromBase64(t[12], 6) + this.fromBase64(t[13], 0),
      r =
        this.fromBase64(t[14], 18) + this.fromBase64(t[15], 12) + this.fromBase64(t[16], 6) + this.fromBase64(t[17], 0),
      n =
        this.fromBase64(t[18], 18) + this.fromBase64(t[19], 12) + this.fromBase64(t[20], 6) + this.fromBase64(t[21], 0),
      h = this.getBytes(n),
      o = this.getBytes(r),
      d = this.getBytes(e),
      f = this.getBytes(i),
      B = this.getBytes(a),
      U = this.getBytes(s);
    ((this.data[15] = h[0]),
      (this.data[14] = h[1]),
      (this.data[13] = h[2]),
      (this.data[12] = o[0]),
      (this.data[11] = o[1]),
      (this.data[10] = o[2]),
      (this.data[9] = d[0]),
      (this.data[8] = d[1]),
      (this.data[6] = d[2]),
      (this.data[7] = f[0]),
      (this.data[4] = f[1]),
      (this.data[5] = f[2]),
      (this.data[0] = B[0]),
      (this.data[1] = B[1]),
      (this.data[2] = B[2]),
      (this.data[3] = U[0]));
  }
  setFromBufferData(t, s) {
    this.data = new Uint8Array(t, s, 16);
  }
  toBase64(s, a) {
    let i = '';
    if (a > 0) {
      ((i += t[63 & s]), (i = this.toBase64(s >> 6, a - 6) + i));
    }
    return i;
  }
  fromBase64(s, a) {
    let i = 0;
    for (; i < 64 && t[i] != s; ) i++;
    return i << a;
  }
  getBytes(t) {
    const s = new ArrayBuffer(8);
    return ((new Int32Array(s)[0] = t), new Uint8Array(s));
  }
}
export { s as U };
//# sourceMappingURL=92ea56b3.js.map
