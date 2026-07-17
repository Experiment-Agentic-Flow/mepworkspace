import {
  i as t,
  f as e,
  b as s,
  c as i,
  E as r,
  d as n,
  e as b,
  A as o,
  T as a,
  G as d,
  I as _,
  S as h,
  L as c,
} from './dbe2b255.js';
import { S as u, F as p, a as f, b as g, P as F, c as m, f as w, d as V } from './26e832af.js';
export { l as loadBinaryFile } from './26e832af.js';
import { Vector3 as I, Box3 as y, Vector2 as S, Box2 as v } from '../../../web3d/dist/es/index.js';
class O {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  x() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_x(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  y() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_y(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  z() {
    return this.bb.readFloat32(this.bb_pos + 8);
  }
  mutate_z(t) {
    return (this.bb.writeFloat32(this.bb_pos + 8, t), !0);
  }
  static sizeOf() {
    return 12;
  }
  static createVec3f(t, e, s, i) {
    return (t.prep(4, 12), t.writeFloat32(i), t.writeFloat32(s), t.writeFloat32(e), t.offset());
  }
}
class x {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  min(t) {
    return (t || new O()).__init(this.bb_pos, this.bb);
  }
  max(t) {
    return (t || new O()).__init(this.bb_pos + 12, this.bb);
  }
  static sizeOf() {
    return 24;
  }
  static createAABB3f(t, e, s, i, r, n, b) {
    return (
      t.prep(4, 24),
      t.prep(4, 12),
      t.writeFloat32(b),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(4, 12),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class A {
  constructor(t) {
    ((this.bytes_ = t), (this.position_ = 0), (this.text_decoder_ = new TextDecoder()));
  }
  static allocate(t) {
    return new A(new Uint8Array(t));
  }
  clear() {
    this.position_ = 0;
  }
  bytes() {
    return this.bytes_;
  }
  position() {
    return this.position_;
  }
  setPosition(t) {
    this.position_ = t;
  }
  capacity() {
    return this.bytes_.length;
  }
  readInt8(t) {
    return (this.readUint8(t) << 24) >> 24;
  }
  readUint8(t) {
    return this.bytes_[t];
  }
  readInt16(t) {
    return (this.readUint16(t) << 16) >> 16;
  }
  readUint16(t) {
    return this.bytes_[t] | (this.bytes_[t + 1] << 8);
  }
  readInt32(t) {
    return this.bytes_[t] | (this.bytes_[t + 1] << 8) | (this.bytes_[t + 2] << 16) | (this.bytes_[t + 3] << 24);
  }
  readUint32(t) {
    return this.readInt32(t) >>> 0;
  }
  readInt64(t) {
    return BigInt.asIntN(64, BigInt(this.readUint32(t)) + (BigInt(this.readUint32(t + 4)) << BigInt(32)));
  }
  readUint64(t) {
    return BigInt.asUintN(64, BigInt(this.readUint32(t)) + (BigInt(this.readUint32(t + 4)) << BigInt(32)));
  }
  readFloat32(s) {
    return ((t[0] = this.readInt32(s)), e[0]);
  }
  readFloat64(e) {
    return ((t[s ? 0 : 1] = this.readInt32(e)), (t[s ? 1 : 0] = this.readInt32(e + 4)), i[0]);
  }
  writeInt8(t, e) {
    this.bytes_[t] = e;
  }
  writeUint8(t, e) {
    this.bytes_[t] = e;
  }
  writeInt16(t, e) {
    ((this.bytes_[t] = e), (this.bytes_[t + 1] = e >> 8));
  }
  writeUint16(t, e) {
    ((this.bytes_[t] = e), (this.bytes_[t + 1] = e >> 8));
  }
  writeInt32(t, e) {
    ((this.bytes_[t] = e),
      (this.bytes_[t + 1] = e >> 8),
      (this.bytes_[t + 2] = e >> 16),
      (this.bytes_[t + 3] = e >> 24));
  }
  writeUint32(t, e) {
    ((this.bytes_[t] = e),
      (this.bytes_[t + 1] = e >> 8),
      (this.bytes_[t + 2] = e >> 16),
      (this.bytes_[t + 3] = e >> 24));
  }
  writeInt64(t, e) {
    (this.writeInt32(t, Number(BigInt.asIntN(32, e))),
      this.writeInt32(t + 4, Number(BigInt.asIntN(32, e >> BigInt(32)))));
  }
  writeUint64(t, e) {
    (this.writeUint32(t, Number(BigInt.asUintN(32, e))),
      this.writeUint32(t + 4, Number(BigInt.asUintN(32, e >> BigInt(32)))));
  }
  writeFloat32(s, i) {
    ((e[0] = i), this.writeInt32(s, t[0]));
  }
  writeFloat64(e, r) {
    ((i[0] = r), this.writeInt32(e, t[s ? 0 : 1]), this.writeInt32(e + 4, t[s ? 1 : 0]));
  }
  getBufferIdentifier() {
    if (this.bytes_.length < this.position_ + u + p)
      throw new Error('FlatBuffers: ByteBuffer is too short to contain an identifier.');
    let t = '';
    for (let e = 0; e < p; e++) t += String.fromCharCode(this.readInt8(this.position_ + u + e));
    return t;
  }
  __offset(t, e) {
    const s = t - this.readInt32(t);
    return e < this.readInt16(s) ? this.readInt16(s + e) : 0;
  }
  __union(t, e) {
    return ((t.bb_pos = e + this.readInt32(e)), (t.bb = this), t);
  }
  __string(t, e) {
    t += this.readInt32(t);
    const s = this.readInt32(t);
    t += u;
    const i = this.bytes_.subarray(t, t + s);
    return e === r.UTF8_BYTES ? i : this.text_decoder_.decode(i);
  }
  __union_with_string(t, e) {
    return 'string' == typeof t ? this.__string(e) : this.__union(t, e);
  }
  __indirect(t) {
    return t + this.readInt32(t);
  }
  __vector(t) {
    return t + this.readInt32(t) + u;
  }
  __vector_len(t) {
    return this.readInt32(t + this.readInt32(t));
  }
  __has_identifier(t) {
    if (t.length != p) throw new Error('FlatBuffers: file identifier must be length ' + p);
    for (let e = 0; e < p; e++) if (t.charCodeAt(e) != this.readInt8(this.position() + u + e)) return !1;
    return !0;
  }
  createScalarList(t, e) {
    const s = [];
    for (let i = 0; i < e; ++i) {
      const e = t(i);
      null !== e && s.push(e);
    }
    return s;
  }
  createObjList(t, e) {
    const s = [];
    for (let i = 0; i < e; ++i) {
      const e = t(i);
      null !== e && s.push(e.unpack());
    }
    return s;
  }
}
class T {
  constructor(t) {
    let e;
    ((this.minalign = 1),
      (this.vtable = null),
      (this.vtable_in_use = 0),
      (this.isNested = !1),
      (this.object_start = 0),
      (this.vtables = []),
      (this.vector_num_elems = 0),
      (this.force_defaults = !1),
      (this.string_maps = null),
      (this.text_encoder = new TextEncoder()),
      (e = t || 1024),
      (this.bb = A.allocate(e)),
      (this.space = e));
  }
  clear() {
    (this.bb.clear(),
      (this.space = this.bb.capacity()),
      (this.minalign = 1),
      (this.vtable = null),
      (this.vtable_in_use = 0),
      (this.isNested = !1),
      (this.object_start = 0),
      (this.vtables = []),
      (this.vector_num_elems = 0),
      (this.force_defaults = !1),
      (this.string_maps = null));
  }
  forceDefaults(t) {
    this.force_defaults = t;
  }
  dataBuffer() {
    return this.bb;
  }
  asUint8Array() {
    return this.bb.bytes().subarray(this.bb.position(), this.bb.position() + this.offset());
  }
  prep(t, e) {
    t > this.minalign && (this.minalign = t);
    const s = (1 + ~(this.bb.capacity() - this.space + e)) & (t - 1);
    for (; this.space < s + t + e; ) {
      const t = this.bb.capacity();
      ((this.bb = T.growByteBuffer(this.bb)), (this.space += this.bb.capacity() - t));
    }
    this.pad(s);
  }
  pad(t) {
    for (let e = 0; e < t; e++) this.bb.writeInt8(--this.space, 0);
  }
  writeInt8(t) {
    this.bb.writeInt8((this.space -= 1), t);
  }
  writeInt16(t) {
    this.bb.writeInt16((this.space -= 2), t);
  }
  writeInt32(t) {
    this.bb.writeInt32((this.space -= 4), t);
  }
  writeInt64(t) {
    this.bb.writeInt64((this.space -= 8), t);
  }
  writeFloat32(t) {
    this.bb.writeFloat32((this.space -= 4), t);
  }
  writeFloat64(t) {
    this.bb.writeFloat64((this.space -= 8), t);
  }
  addInt8(t) {
    (this.prep(1, 0), this.writeInt8(t));
  }
  addInt16(t) {
    (this.prep(2, 0), this.writeInt16(t));
  }
  addInt32(t) {
    (this.prep(4, 0), this.writeInt32(t));
  }
  addInt64(t) {
    (this.prep(8, 0), this.writeInt64(t));
  }
  addFloat32(t) {
    (this.prep(4, 0), this.writeFloat32(t));
  }
  addFloat64(t) {
    (this.prep(8, 0), this.writeFloat64(t));
  }
  addFieldInt8(t, e, s) {
    (this.force_defaults || e != s) && (this.addInt8(e), this.slot(t));
  }
  addFieldInt16(t, e, s) {
    (this.force_defaults || e != s) && (this.addInt16(e), this.slot(t));
  }
  addFieldInt32(t, e, s) {
    (this.force_defaults || e != s) && (this.addInt32(e), this.slot(t));
  }
  addFieldInt64(t, e, s) {
    (this.force_defaults || e !== s) && (this.addInt64(e), this.slot(t));
  }
  addFieldFloat32(t, e, s) {
    (this.force_defaults || e != s) && (this.addFloat32(e), this.slot(t));
  }
  addFieldFloat64(t, e, s) {
    (this.force_defaults || e != s) && (this.addFloat64(e), this.slot(t));
  }
  addFieldOffset(t, e, s) {
    (this.force_defaults || e != s) && (this.addOffset(e), this.slot(t));
  }
  addFieldStruct(t, e, s) {
    e != s && (this.nested(e), this.slot(t));
  }
  nested(t) {
    if (t != this.offset()) throw new TypeError('FlatBuffers: struct must be serialized inline.');
  }
  notNested() {
    if (this.isNested) throw new TypeError('FlatBuffers: object serialization must not be nested.');
  }
  slot(t) {
    null !== this.vtable && (this.vtable[t] = this.offset());
  }
  offset() {
    return this.bb.capacity() - this.space;
  }
  static growByteBuffer(t) {
    const e = t.capacity();
    if (3221225472 & e) throw new Error('FlatBuffers: cannot grow buffer beyond 2 gigabytes.');
    const s = e << 1,
      i = A.allocate(s);
    return (i.setPosition(s - e), i.bytes().set(t.bytes(), s - e), i);
  }
  addOffset(t) {
    (this.prep(u, 0), this.writeInt32(this.offset() - t + u));
  }
  startObject(t) {
    (this.notNested(), null == this.vtable && (this.vtable = []), (this.vtable_in_use = t));
    for (let e = 0; e < t; e++) this.vtable[e] = 0;
    ((this.isNested = !0), (this.object_start = this.offset()));
  }
  endObject() {
    if (null == this.vtable || !this.isNested) throw new Error('FlatBuffers: endObject called without startObject');
    this.addInt32(0);
    const t = this.offset();
    let e = this.vtable_in_use - 1;
    for (; e >= 0 && 0 == this.vtable[e]; e--);
    const s = e + 1;
    for (; e >= 0; e--) this.addInt16(0 != this.vtable[e] ? t - this.vtable[e] : 0);
    this.addInt16(t - this.object_start);
    const i = (s + 2) * f;
    this.addInt16(i);
    let r = 0;
    const n = this.space;
    t: for (e = 0; e < this.vtables.length; e++) {
      const t = this.bb.capacity() - this.vtables[e];
      if (i == this.bb.readInt16(t)) {
        for (let e = f; e < i; e += f) if (this.bb.readInt16(n + e) != this.bb.readInt16(t + e)) continue t;
        r = this.vtables[e];
        break;
      }
    }
    return (
      r
        ? ((this.space = this.bb.capacity() - t), this.bb.writeInt32(this.space, r - t))
        : (this.vtables.push(this.offset()), this.bb.writeInt32(this.bb.capacity() - t, this.offset() - t)),
      (this.isNested = !1),
      t
    );
  }
  finish(t, e, s) {
    const i = s ? g : 0;
    if (e) {
      const t = e;
      if ((this.prep(this.minalign, u + p + i), t.length != p))
        throw new TypeError('FlatBuffers: file identifier must be length ' + p);
      for (let e = p - 1; e >= 0; e--) this.writeInt8(t.charCodeAt(e));
    }
    (this.prep(this.minalign, u + i),
      this.addOffset(t),
      i && this.addInt32(this.bb.capacity() - this.space),
      this.bb.setPosition(this.space));
  }
  finishSizePrefixed(t, e) {
    this.finish(t, e, !0);
  }
  requiredField(t, e) {
    const s = this.bb.capacity() - t,
      i = s - this.bb.readInt32(s);
    if (!(e < this.bb.readInt16(i) && 0 != this.bb.readInt16(i + e)))
      throw new TypeError('FlatBuffers: field ' + e + ' must be set');
  }
  startVector(t, e, s) {
    (this.notNested(), (this.vector_num_elems = e), this.prep(u, t * e), this.prep(s, t * e));
  }
  endVector() {
    return (this.writeInt32(this.vector_num_elems), this.offset());
  }
  createSharedString(t) {
    if (!t) return 0;
    if ((this.string_maps || (this.string_maps = new Map()), this.string_maps.has(t))) return this.string_maps.get(t);
    const e = this.createString(t);
    return (this.string_maps.set(t, e), e);
  }
  createString(t) {
    if (null == t) return 0;
    let e;
    ((e = t instanceof Uint8Array ? t : this.text_encoder.encode(t)),
      this.addInt8(0),
      this.startVector(1, e.length, 1),
      this.bb.setPosition((this.space -= e.length)));
    for (let t = 0, s = this.space, i = this.bb.bytes(); t < e.length; t++) i[s++] = e[t];
    return this.endVector();
  }
  createObjectOffset(t) {
    return null === t ? 0 : 'string' == typeof t ? this.createString(t) : t.pack(this);
  }
  createObjectOffsetList(t) {
    const e = [];
    for (let s = 0; s < t.length; ++s) {
      const i = t[s];
      if (null === i) throw new TypeError('FlatBuffers: Argument for createObjectOffsetList cannot contain null.');
      e.push(this.createObjectOffset(i));
    }
    return e;
  }
  createStructOffsetList(t, e) {
    return (e(this, t.length), this.createObjectOffsetList(t.slice().reverse()), this.endVector());
  }
}
class P {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  x() {
    return this.bb.readFloat64(this.bb_pos);
  }
  mutate_x(t) {
    return (this.bb.writeFloat64(this.bb_pos + 0, t), !0);
  }
  y() {
    return this.bb.readFloat64(this.bb_pos + 8);
  }
  mutate_y(t) {
    return (this.bb.writeFloat64(this.bb_pos + 8, t), !0);
  }
  static sizeOf() {
    return 16;
  }
  static createVec2d(t, e, s) {
    return (t.prep(8, 16), t.writeFloat64(s), t.writeFloat64(e), t.offset());
  }
}
class M {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsHorizontalCircularArcSegment(t, e) {
    return (e || new M()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsHorizontalCircularArcSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new M()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startPoint(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new P()).__init(this.bb_pos + e, this.bb) : null;
  }
  startDirection() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDirection(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  segmentLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_segmentLength(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  radius() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_radius(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  isCcw() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isCCW(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  static startHorizontalCircularArcSegment(t) {
    t.startObject(7);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartPoint(t, e) {
    t.addFieldStruct(2, e, 0);
  }
  static addStartDirection(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addSegmentLength(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addRadius(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addIsCcw(t, e) {
    t.addFieldInt8(6, +e, 0);
  }
  static endHorizontalCircularArcSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
class L {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsHorizontalClothoidalArcSegment(t, e) {
    return (e || new L()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsHorizontalClothoidalArcSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new L()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startPoint(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new P()).__init(this.bb_pos + e, this.bb) : null;
  }
  startDirection() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDirection(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  segmentLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_segmentLength(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startRadius() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startRadius(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  clothoidConstant() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_clothoidConstant(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  isCcw() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isCCW(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  isEntry() {
    const t = this.bb.__offset(this.bb_pos, 20);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isEntry(t) {
    const e = this.bb.__offset(this.bb_pos, 20);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  static startHorizontalClothoidalArcSegment(t) {
    t.startObject(9);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartPoint(t, e) {
    t.addFieldStruct(2, e, 0);
  }
  static addStartDirection(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addSegmentLength(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addStartRadius(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addClothoidConstant(t, e) {
    t.addFieldFloat64(6, e, 0);
  }
  static addIsCcw(t, e) {
    t.addFieldInt8(7, +e, 0);
  }
  static addIsEntry(t, e) {
    t.addFieldInt8(8, +e, 0);
  }
  static endHorizontalClothoidalArcSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
class C {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsHorizontalLineSegment(t, e) {
    return (e || new C()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsHorizontalLineSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new C()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startPoint(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new P()).__init(this.bb_pos + e, this.bb) : null;
  }
  startDirection() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDirection(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  segmentLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_segmentLength(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  static startHorizontalLineSegment(t) {
    t.startObject(5);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartPoint(t, e) {
    t.addFieldStruct(2, e, 0);
  }
  static addStartDirection(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addSegmentLength(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static endHorizontalLineSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
class z {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsHorizontalTransitionArcSegment(t, e) {
    return (e || new z()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsHorizontalTransitionArcSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new z()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startPoint(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new P()).__init(this.bb_pos + e, this.bb) : null;
  }
  startDirection() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDirection(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  segmentLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_segmentLength(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startRadius() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startRadius(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  endRadius() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_endRadius(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  isStartRadiusCcw() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isStartRadiusCCW(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  isEndRadiusCcw() {
    const t = this.bb.__offset(this.bb_pos, 20);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isEndRadiusCCW(t) {
    const e = this.bb.__offset(this.bb_pos, 20);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  type() {
    const t = this.bb.__offset(this.bb_pos, 22);
    return t ? this.bb.readInt8(this.bb_pos + t) : n.Invalid;
  }
  mutate_type(t) {
    const e = this.bb.__offset(this.bb_pos, 22);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, t), !0);
  }
  static startHorizontalTransitionArcSegment(t) {
    t.startObject(10);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartPoint(t, e) {
    t.addFieldStruct(2, e, 0);
  }
  static addStartDirection(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addSegmentLength(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addStartRadius(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addEndRadius(t, e) {
    t.addFieldFloat64(6, e, 0);
  }
  static addIsStartRadiusCcw(t, e) {
    t.addFieldInt8(7, +e, 0);
  }
  static addIsEndRadiusCcw(t, e) {
    t.addFieldInt8(8, +e, 0);
  }
  static addType(t, e) {
    t.addFieldInt8(9, e, n.Invalid);
  }
  static endHorizontalTransitionArcSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
class B {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsHorizontalCurve(t, e) {
    return (e || new B()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsHorizontalCurve(t, e) {
    return (t.setPosition(t.position() + g), (e || new B()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startAlongDistance() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startAlongDistance(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  segmentTypes(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readInt8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  segmentTypesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  segmentTypesArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Int8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  lineSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new C()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  lineSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  circularArcSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new M()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  circularArcSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  clothoidalArcSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? (e || new L()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  clothoidalArcSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  transitionArcSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 14);
    return s ? (e || new z()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  transitionArcSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startHorizontalCurve(t) {
    t.startObject(6);
  }
  static addStartAlongDistance(t, e) {
    t.addFieldFloat64(0, e, 0);
  }
  static addSegmentTypes(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createSegmentTypesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startSegmentTypesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static addLineSegments(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static createLineSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startLineSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addCircularArcSegments(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createCircularArcSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startCircularArcSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addClothoidalArcSegments(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static createClothoidalArcSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startClothoidalArcSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTransitionArcSegments(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static createTransitionArcSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTransitionArcSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endHorizontalCurve(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      t.requiredField(e, 14),
      e
    );
  }
  static createHorizontalCurve(t, e, s, i, r, n, b) {
    return (
      B.startHorizontalCurve(t),
      B.addStartAlongDistance(t, e),
      B.addSegmentTypes(t, s),
      B.addLineSegments(t, i),
      B.addCircularArcSegments(t, r),
      B.addClothoidalArcSegments(t, n),
      B.addTransitionArcSegments(t, b),
      B.endHorizontalCurve(t)
    );
  }
}
class D {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsVerticalCircularArcSegment(t, e) {
    return (e || new D()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsVerticalCircularArcSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new D()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startDistAlong() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDistAlong(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  horizontalLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_horizontalLength(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startHeight() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startHeight(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startGradient() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startGradient(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  radius() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_radius(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  isConvex() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isConvex(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  static startVerticalCircularArcSegment(t) {
    t.startObject(8);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartDistAlong(t, e) {
    t.addFieldFloat64(2, e, 0);
  }
  static addHorizontalLength(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addStartHeight(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addStartGradient(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addRadius(t, e) {
    t.addFieldFloat64(6, e, 0);
  }
  static addIsConvex(t, e) {
    t.addFieldInt8(7, +e, 0);
  }
  static endVerticalCircularArcSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createVerticalCircularArcSegment(t, e, s, i, r, n, b, o, a) {
    return (
      D.startVerticalCircularArcSegment(t),
      D.addStartTag(t, e),
      D.addEndTag(t, s),
      D.addStartDistAlong(t, i),
      D.addHorizontalLength(t, r),
      D.addStartHeight(t, n),
      D.addStartGradient(t, b),
      D.addRadius(t, o),
      D.addIsConvex(t, a),
      D.endVerticalCircularArcSegment(t)
    );
  }
}
class R {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsVerticalLineSegment(t, e) {
    return (e || new R()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsVerticalLineSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new R()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startDistAlong() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDistAlong(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  horizontalLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_horizontalLength(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startHeight() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startHeight(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startGradient() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startGradient(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  static startVerticalLineSegment(t) {
    t.startObject(6);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartDistAlong(t, e) {
    t.addFieldFloat64(2, e, 0);
  }
  static addHorizontalLength(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addStartHeight(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addStartGradient(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static endVerticalLineSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createVerticalLineSegment(t, e, s, i, r, n, b) {
    return (
      R.startVerticalLineSegment(t),
      R.addStartTag(t, e),
      R.addEndTag(t, s),
      R.addStartDistAlong(t, i),
      R.addHorizontalLength(t, r),
      R.addStartHeight(t, n),
      R.addStartGradient(t, b),
      R.endVerticalLineSegment(t)
    );
  }
}
class U {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsVerticalParabolicArcSegment(t, e) {
    return (e || new U()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsVerticalParabolicArcSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new U()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  startTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  endTag(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  startDistAlong() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startDistAlong(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  horizontalLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_horizontalLength(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startHeight() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startHeight(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  startGradient() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_startGradient(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  parabolaConstant() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_parabolaConstant(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  isConvex() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return !!t && !!this.bb.readInt8(this.bb_pos + t);
  }
  mutate_isConvex(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, +t), !0);
  }
  static startVerticalParabolicArcSegment(t) {
    t.startObject(8);
  }
  static addStartTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addEndTag(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addStartDistAlong(t, e) {
    t.addFieldFloat64(2, e, 0);
  }
  static addHorizontalLength(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addStartHeight(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addStartGradient(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addParabolaConstant(t, e) {
    t.addFieldFloat64(6, e, 0);
  }
  static addIsConvex(t, e) {
    t.addFieldInt8(7, +e, 0);
  }
  static endVerticalParabolicArcSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createVerticalParabolicArcSegment(t, e, s, i, r, n, b, o, a) {
    return (
      U.startVerticalParabolicArcSegment(t),
      U.addStartTag(t, e),
      U.addEndTag(t, s),
      U.addStartDistAlong(t, i),
      U.addHorizontalLength(t, r),
      U.addStartHeight(t, n),
      U.addStartGradient(t, b),
      U.addParabolaConstant(t, o),
      U.addIsConvex(t, a),
      U.endVerticalParabolicArcSegment(t)
    );
  }
}
class q {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsVerticalCurve(t, e) {
    return (e || new q()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsVerticalCurve(t, e) {
    return (t.setPosition(t.position() + g), (e || new q()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  segmentTypes(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.readInt8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  segmentTypesLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  segmentTypesArray() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t
      ? new Int8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  lineSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new R()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  lineSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  circularArcSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new D()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  circularArcSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  parabolicArcSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new U()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  parabolicArcSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startVerticalCurve(t) {
    t.startObject(4);
  }
  static addSegmentTypes(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createSegmentTypesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startSegmentTypesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static addLineSegments(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createLineSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startLineSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addCircularArcSegments(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static createCircularArcSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startCircularArcSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addParabolicArcSegments(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createParabolicArcSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startParabolicArcSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endVerticalCurve(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), t.requiredField(e, 10), e);
  }
  static createVerticalCurve(t, e, s, i, r) {
    return (
      q.startVerticalCurve(t),
      q.addSegmentTypes(t, e),
      q.addLineSegments(t, s),
      q.addCircularArcSegments(t, i),
      q.addParabolicArcSegments(t, r),
      q.endVerticalCurve(t)
    );
  }
}
let j = class t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsAlignmentCurve(e, s) {
    return (s || new t()).__init(e.readInt32(e.position()) + e.position(), e);
  }
  static getSizePrefixedRootAsAlignmentCurve(e, s) {
    return (e.setPosition(e.position() + g), (s || new t()).__init(e.readInt32(e.position()) + e.position(), e));
  }
  horizontalCurve(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? (t || new B()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
  }
  verticalCurve(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? (t || new q()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
  }
  name(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  static startAlignmentCurve(t) {
    t.startObject(3);
  }
  static addHorizontalCurve(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addVerticalCurve(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addName(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static endAlignmentCurve(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), e);
  }
};
class G {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  x() {
    return this.bb.readFloat64(this.bb_pos);
  }
  mutate_x(t) {
    return (this.bb.writeFloat64(this.bb_pos + 0, t), !0);
  }
  y() {
    return this.bb.readFloat64(this.bb_pos + 8);
  }
  mutate_y(t) {
    return (this.bb.writeFloat64(this.bb_pos + 8, t), !0);
  }
  z() {
    return this.bb.readFloat64(this.bb_pos + 16);
  }
  mutate_z(t) {
    return (this.bb.writeFloat64(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 24;
  }
  static createVec3d(t, e, s, i) {
    return (t.prep(8, 24), t.writeFloat64(i), t.writeFloat64(s), t.writeFloat64(e), t.offset());
  }
}
class H {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  center(t) {
    return (t || new G()).__init(this.bb_pos, this.bb);
  }
  axis(t) {
    return (t || new G()).__init(this.bb_pos + 24, this.bb);
  }
  refDirection(t) {
    return (t || new G()).__init(this.bb_pos + 48, this.bb);
  }
  radius() {
    return this.bb.readFloat64(this.bb_pos + 72);
  }
  mutate_radius(t) {
    return (this.bb.writeFloat64(this.bb_pos + 72, t), !0);
  }
  angle() {
    return this.bb.readFloat64(this.bb_pos + 80);
  }
  mutate_angle(t) {
    return (this.bb.writeFloat64(this.bb_pos + 80, t), !0);
  }
  static sizeOf() {
    return 88;
  }
  static createArc3d(t, e, s, i, r, n, b, o, a, d, _, h) {
    return (
      t.prep(8, 88),
      t.writeFloat64(h),
      t.writeFloat64(_),
      t.prep(8, 24),
      t.writeFloat64(d),
      t.writeFloat64(a),
      t.writeFloat64(o),
      t.prep(8, 24),
      t.writeFloat64(b),
      t.writeFloat64(n),
      t.writeFloat64(r),
      t.prep(8, 24),
      t.writeFloat64(i),
      t.writeFloat64(s),
      t.writeFloat64(e),
      t.offset()
    );
  }
}
class N {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  center(t) {
    return (t || new O()).__init(this.bb_pos, this.bb);
  }
  axis(t) {
    return (t || new O()).__init(this.bb_pos + 12, this.bb);
  }
  refDirection(t) {
    return (t || new O()).__init(this.bb_pos + 24, this.bb);
  }
  radius() {
    return this.bb.readFloat32(this.bb_pos + 36);
  }
  mutate_radius(t) {
    return (this.bb.writeFloat32(this.bb_pos + 36, t), !0);
  }
  angle() {
    return this.bb.readFloat32(this.bb_pos + 40);
  }
  mutate_angle(t) {
    return (this.bb.writeFloat32(this.bb_pos + 40, t), !0);
  }
  static sizeOf() {
    return 44;
  }
  static createArc3f(t, e, s, i, r, n, b, o, a, d, _, h) {
    return (
      t.prep(4, 44),
      t.writeFloat32(h),
      t.writeFloat32(_),
      t.prep(4, 12),
      t.writeFloat32(d),
      t.writeFloat32(a),
      t.writeFloat32(o),
      t.prep(4, 12),
      t.writeFloat32(b),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(4, 12),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class W {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsInnerWire(t, e) {
    return (e || new W()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsInnerWire(t, e) {
    return (t.setPosition(t.position() + g), (e || new W()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  outerWire() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readUint16(this.bb_pos + t) : 0;
  }
  mutate_outerWire(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeUint16(this.bb_pos + e, t), !0);
  }
  vertexIndices(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readUint16(this.bb.__vector(this.bb_pos + e) + 2 * t) : 0;
  }
  vertexIndicesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertexIndicesArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Uint16Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startInnerWire(t) {
    t.startObject(2);
  }
  static addOuterWire(t, e) {
    t.addFieldInt16(0, e, 0);
  }
  static addVertexIndices(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createVertexIndicesVector(t, e) {
    t.startVector(2, e.length, 2);
    for (let s = e.length - 1; s >= 0; s--) t.addInt16(e[s]);
    return t.endVector();
  }
  static startVertexIndicesVector(t, e) {
    t.startVector(2, e, 2);
  }
  static endInnerWire(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), e);
  }
  static createInnerWire(t, e, s) {
    return (W.startInnerWire(t), W.addOuterWire(t, e), W.addVertexIndices(t, s), W.endInnerWire(t));
  }
}
class E {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsOuterWire(t, e) {
    return (e || new E()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsOuterWire(t, e) {
    return (t.setPosition(t.position() + g), (e || new E()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  vertexIndices(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.readUint16(this.bb.__vector(this.bb_pos + e) + 2 * t) : 0;
  }
  vertexIndicesLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertexIndicesArray() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t
      ? new Uint16Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startOuterWire(t) {
    t.startObject(1);
  }
  static addVertexIndices(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createVertexIndicesVector(t, e) {
    t.startVector(2, e.length, 2);
    for (let s = e.length - 1; s >= 0; s--) t.addInt16(e[s]);
    return t.endVector();
  }
  static startVertexIndicesVector(t, e) {
    t.startVector(2, e, 2);
  }
  static endOuterWire(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), e);
  }
  static createOuterWire(t, e) {
    return (E.startOuterWire(t), E.addVertexIndices(t, e), E.endOuterWire(t));
  }
}
class k {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBRep(t, e) {
    return (e || new k()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsBRep(t, e) {
    return (t.setPosition(t.position() + g), (e || new k()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  outerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new E()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  outerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  innerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new W()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  innerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startBRep(t) {
    t.startObject(3);
  }
  static addOuterWires(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createOuterWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startOuterWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addInnerWires(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createInnerWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startInnerWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(12, e, 4);
  }
  static endBRep(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), e);
  }
  static createBRep(t, e, s, i) {
    return (k.startBRep(t), k.addOuterWires(t, e), k.addInnerWires(t, s), k.addVertices(t, i), k.endBRep(t));
  }
}
class X {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  position(t) {
    return (t || new O()).__init(this.bb_pos, this.bb);
  }
  normal(t) {
    return (t || new O()).__init(this.bb_pos + 12, this.bb);
  }
  static sizeOf() {
    return 24;
  }
  static createPositionNormal(t, e, s, i, r, n, b) {
    return (
      t.prep(4, 24),
      t.prep(4, 12),
      t.writeFloat32(b),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(4, 12),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class Y {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBRepWithNormal(t, e) {
    return (e || new Y()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsBRepWithNormal(t, e) {
    return (t.setPosition(t.position() + g), (e || new Y()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  outerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new E()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  outerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  innerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new W()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  innerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new X()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startBRepWithNormal(t) {
    t.startObject(3);
  }
  static addOuterWires(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createOuterWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startOuterWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addInnerWires(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createInnerWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startInnerWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(24, e, 4);
  }
  static endBRepWithNormal(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), e);
  }
  static createBRepWithNormal(t, e, s, i) {
    return (
      Y.startBRepWithNormal(t),
      Y.addOuterWires(t, e),
      Y.addInnerWires(t, s),
      Y.addVertices(t, i),
      Y.endBRepWithNormal(t)
    );
  }
}
class Z {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  u() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_u(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  v() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_v(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  static sizeOf() {
    return 8;
  }
  static createUV(t, e, s) {
    return (t.prep(4, 8), t.writeFloat32(s), t.writeFloat32(e), t.offset());
  }
}
class $ {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  position(t) {
    return (t || new O()).__init(this.bb_pos, this.bb);
  }
  uv(t) {
    return (t || new Z()).__init(this.bb_pos + 12, this.bb);
  }
  static sizeOf() {
    return 20;
  }
  static createPositionUV(t, e, s, i, r, n) {
    return (
      t.prep(4, 20),
      t.prep(4, 8),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(4, 12),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class K {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBRepWithUV(t, e) {
    return (e || new K()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsBRepWithUV(t, e) {
    return (t.setPosition(t.position() + g), (e || new K()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  outerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new E()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  outerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  innerWires(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new W()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  innerWiresLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new $()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startBRepWithUV(t) {
    t.startObject(3);
  }
  static addOuterWires(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createOuterWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startOuterWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addInnerWires(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createInnerWiresVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startInnerWiresVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(20, e, 4);
  }
  static endBRepWithUV(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), e);
  }
  static createBRepWithUV(t, e, s, i) {
    return (
      K.startBRepWithUV(t),
      K.addOuterWires(t, e),
      K.addInnerWires(t, s),
      K.addVertices(t, i),
      K.endBRepWithUV(t)
    );
  }
}
class J {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBillboard(t, e) {
    return (e || new J()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsBillboard(t, e) {
    return (t.setPosition(t.position() + g), (e || new J()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  static startBillboard(t) {
    t.startObject(0);
  }
  static endBillboard(t) {
    return t.endObject();
  }
  static createBillboard(t) {
    return (J.startBillboard(t), J.endBillboard(t));
  }
}
let Q = class t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBillboardText(e, s) {
    return (s || new t()).__init(e.readInt32(e.position()) + e.position(), e);
  }
  static getSizePrefixedRootAsBillboardText(e, s) {
    return (e.setPosition(e.position() + g), (s || new t()).__init(e.readInt32(e.position()) + e.position(), e));
  }
  textStyleId() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readUint32(this.bb_pos + t) : 0;
  }
  mutate_textStyleId(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
  }
  text(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  static startBillboardText(t) {
    t.startObject(2);
  }
  static addTextStyleId(t, e) {
    t.addFieldInt32(0, e, 0);
  }
  static addText(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static endBillboardText(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), e);
  }
  static createBillboardText(e, s, i) {
    return (t.startBillboardText(e), t.addTextStyleId(e, s), t.addText(e, i), t.endBillboardText(e));
  }
};
class tt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  topDiameter() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_topDiameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  thickness() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_thickness(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  diameter() {
    return this.bb.readFloat32(this.bb_pos + 8);
  }
  mutate_diameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 8, t), !0);
  }
  length() {
    return this.bb.readFloat32(this.bb_pos + 12);
  }
  mutate_length(t) {
    return (this.bb.writeFloat32(this.bb_pos + 12, t), !0);
  }
  type() {
    return this.bb.readInt8(this.bb_pos + 16);
  }
  mutate_type(t) {
    return (this.bb.writeInt8(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 20;
  }
  static createBoltTop(t, e, s, i, r, n) {
    return (
      t.prep(4, 20),
      t.pad(3),
      t.writeInt8(n),
      t.writeFloat32(r),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class et {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  offset() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_offset(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  length() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_length(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  diameter() {
    return this.bb.readFloat32(this.bb_pos + 8);
  }
  mutate_diameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 8, t), !0);
  }
  xslot() {
    return this.bb.readFloat32(this.bb_pos + 12);
  }
  mutate_xslot(t) {
    return (this.bb.writeFloat32(this.bb_pos + 12, t), !0);
  }
  yslot() {
    return this.bb.readFloat32(this.bb_pos + 16);
  }
  mutate_yslot(t) {
    return (this.bb.writeFloat32(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 20;
  }
  static createHole(t, e, s, i, r, n) {
    return (
      t.prep(4, 20),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class st {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  offset() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_offset(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  innerDiameter() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_innerDiameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  outerDiameter() {
    return this.bb.readFloat32(this.bb_pos + 8);
  }
  mutate_outerDiameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 8, t), !0);
  }
  thickness() {
    return this.bb.readFloat32(this.bb_pos + 12);
  }
  mutate_thickness(t) {
    return (this.bb.writeFloat32(this.bb_pos + 12, t), !0);
  }
  static sizeOf() {
    return 16;
  }
  static createNut(t, e, s, i, r) {
    return (t.prep(4, 16), t.writeFloat32(r), t.writeFloat32(i), t.writeFloat32(s), t.writeFloat32(e), t.offset());
  }
}
class it {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  offset() {
    return this.bb.readFloat32(this.bb_pos);
  }
  mutate_offset(t) {
    return (this.bb.writeFloat32(this.bb_pos + 0, t), !0);
  }
  innerDiameter() {
    return this.bb.readFloat32(this.bb_pos + 4);
  }
  mutate_innerDiameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 4, t), !0);
  }
  outerDiameter() {
    return this.bb.readFloat32(this.bb_pos + 8);
  }
  mutate_outerDiameter(t) {
    return (this.bb.writeFloat32(this.bb_pos + 8, t), !0);
  }
  thickness() {
    return this.bb.readFloat32(this.bb_pos + 12);
  }
  mutate_thickness(t) {
    return (this.bb.writeFloat32(this.bb_pos + 12, t), !0);
  }
  static sizeOf() {
    return 16;
  }
  static createWasher(t, e, s, i, r) {
    return (t.prep(4, 16), t.writeFloat32(r), t.writeFloat32(i), t.writeFloat32(s), t.writeFloat32(e), t.offset());
  }
}
class rt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsBolt(t, e) {
    return (e || new rt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsBolt(t, e) {
    return (t.setPosition(t.position() + g), (e || new rt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  top(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? (t || new tt()).__init(this.bb_pos + e, this.bb) : null;
  }
  washers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new it()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
  }
  washersLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  nuts(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new st()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
  }
  nutsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  holes(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new et()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
  }
  holesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startBolt(t) {
    t.startObject(4);
  }
  static addTop(t, e) {
    t.addFieldStruct(0, e, 0);
  }
  static addWashers(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startWashersVector(t, e) {
    t.startVector(16, e, 4);
  }
  static addNuts(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startNutsVector(t, e) {
    t.startVector(16, e, 4);
  }
  static addHoles(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static startHolesVector(t, e) {
    t.startVector(20, e, 4);
  }
  static endBolt(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), t.requiredField(e, 8), t.requiredField(e, 10), e);
  }
  static createBolt(t, e, s, i, r) {
    return (rt.startBolt(t), rt.addTop(t, e), rt.addWashers(t, s), rt.addNuts(t, i), rt.addHoles(t, r), rt.endBolt(t));
  }
}
class nt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsCoordinateGeometryPoint(t, e) {
    return (e || new nt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsCoordinateGeometryPoint(t, e) {
    return (t.setPosition(t.position() + g), (e || new nt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  name(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  symbol(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  static startCoordinateGeometryPoint(t) {
    t.startObject(2);
  }
  static addName(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addSymbol(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static endCoordinateGeometryPoint(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createCoordinateGeometryPoint(t, e, s) {
    return (nt.startCoordinateGeometryPoint(t), nt.addName(t, e), nt.addSymbol(t, s), nt.endCoordinateGeometryPoint(t));
  }
}
class bt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  start(t) {
    return (t || new O()).__init(this.bb_pos, this.bb);
  }
  end(t) {
    return (t || new O()).__init(this.bb_pos + 12, this.bb);
  }
  static sizeOf() {
    return 24;
  }
  static createLine3f(t, e, s, i, r, n, b) {
    return (
      t.prep(4, 24),
      t.prep(4, 12),
      t.writeFloat32(b),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(4, 12),
      t.writeFloat32(i),
      t.writeFloat32(s),
      t.writeFloat32(e),
      t.offset()
    );
  }
}
class ot {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsPolyline3f(t, e) {
    return (e || new ot()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsPolyline3f(t, e) {
    return (t.setPosition(t.position() + g), (e || new ot()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  points(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  pointsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startPolyline3f(t) {
    t.startObject(1);
  }
  static addPoints(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startPointsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static endPolyline3f(t) {
    return t.endObject();
  }
  static createPolyline3f(t, e) {
    return (ot.startPolyline3f(t), ot.addPoints(t, e), ot.endPolyline3f(t));
  }
}
class at {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsDirectrix(t, e) {
    return (e || new at()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsDirectrix(t, e) {
    return (t.setPosition(t.position() + g), (e || new at()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  types(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.readInt8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  typesLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  typesArray() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t
      ? new Int8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  indexes(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readUint32(this.bb.__vector(this.bb_pos + e) + 4 * t) : 0;
  }
  indexesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indexesArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Uint32Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  lineSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new bt()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
  }
  lineSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  polyLines(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new ot()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  polyLinesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  arcs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? (e || new N()).__init(this.bb.__vector(this.bb_pos + s) + 44 * t, this.bb) : null;
  }
  arcsLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startDirectrix(t) {
    t.startObject(5);
  }
  static addTypes(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createTypesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startTypesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static addIndexes(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createIndexesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addInt32(e[s]);
    return t.endVector();
  }
  static startIndexesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addLineSegments(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startLineSegmentsVector(t, e) {
    t.startVector(24, e, 4);
  }
  static addPolyLines(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createPolyLinesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startPolyLinesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addArcs(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static startArcsVector(t, e) {
    t.startVector(44, e, 4);
  }
  static endDirectrix(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      e
    );
  }
  static createDirectrix(t, e, s, i, r, n) {
    return (
      at.startDirectrix(t),
      at.addTypes(t, e),
      at.addIndexes(t, s),
      at.addLineSegments(t, i),
      at.addPolyLines(t, r),
      at.addArcs(t, n),
      at.endDirectrix(t)
    );
  }
}
class dt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  origin(t) {
    return (t || new G()).__init(this.bb_pos, this.bb);
  }
  xAxis(t) {
    return (t || new O()).__init(this.bb_pos + 24, this.bb);
  }
  yAxis(t) {
    return (t || new O()).__init(this.bb_pos + 36, this.bb);
  }
  static sizeOf() {
    return 48;
  }
  static createPlacement3(t, e, s, i, r, n, b, o, a, d) {
    return (
      t.prep(8, 48),
      t.prep(4, 12),
      t.writeFloat32(d),
      t.writeFloat32(a),
      t.writeFloat32(o),
      t.prep(4, 12),
      t.writeFloat32(b),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.prep(8, 24),
      t.writeFloat64(i),
      t.writeFloat64(s),
      t.writeFloat64(e),
      t.offset()
    );
  }
}
class _t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  type() {
    return this.bb.readInt8(this.bb_pos);
  }
  mutate_type(t) {
    return (this.bb.writeInt8(this.bb_pos + 0, t), !0);
  }
  identifierIndex() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_identifierIndex(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  classIndex() {
    return this.bb.readUint32(this.bb_pos + 8);
  }
  mutate_classIndex(t) {
    return (this.bb.writeUint32(this.bb_pos + 8, t), !0);
  }
  globalPlacement(t) {
    return (t || new dt()).__init(this.bb_pos + 16, this.bb);
  }
  static sizeOf() {
    return 64;
  }
  static createEntity(t, e, s, i, r, n, b, o, a, d, _, h, c) {
    return (
      t.prep(8, 64),
      t.prep(8, 48),
      t.prep(4, 12),
      t.writeFloat32(c),
      t.writeFloat32(h),
      t.writeFloat32(_),
      t.prep(4, 12),
      t.writeFloat32(d),
      t.writeFloat32(a),
      t.writeFloat32(o),
      t.prep(8, 24),
      t.writeFloat64(b),
      t.writeFloat64(n),
      t.writeFloat64(r),
      t.pad(4),
      t.writeInt32(i),
      t.writeInt32(s),
      t.pad(3),
      t.writeInt8(e),
      t.offset()
    );
  }
}
let ht = class {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  type() {
    return this.bb.readInt8(this.bb_pos);
  }
  mutate_type(t) {
    return (this.bb.writeInt8(this.bb_pos + 0, t), !0);
  }
  index() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_index(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  boundingBox(t) {
    return (t || new x()).__init(this.bb_pos + 8, this.bb);
  }
  static sizeOf() {
    return 32;
  }
  static createGeometryDefinition(t, e, s, i, r, n, b, o, a) {
    return (
      t.prep(4, 32),
      t.prep(4, 24),
      t.prep(4, 12),
      t.writeFloat32(a),
      t.writeFloat32(o),
      t.writeFloat32(b),
      t.prep(4, 12),
      t.writeFloat32(n),
      t.writeFloat32(r),
      t.writeFloat32(i),
      t.writeInt32(s),
      t.pad(3),
      t.writeInt8(e),
      t.offset()
    );
  }
};
class ct {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  localPlacementId() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_localPlacementId(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  entityId() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_entityId(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  definitionId() {
    return this.bb.readUint32(this.bb_pos + 8);
  }
  mutate_definitionId(t) {
    return (this.bb.writeUint32(this.bb_pos + 8, t), !0);
  }
  surfaceMaterialId() {
    return this.bb.readUint32(this.bb_pos + 12);
  }
  mutate_surfaceMaterialId(t) {
    return (this.bb.writeUint32(this.bb_pos + 12, t), !0);
  }
  layerId() {
    return this.bb.readUint32(this.bb_pos + 16);
  }
  mutate_layerId(t) {
    return (this.bb.writeUint32(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 20;
  }
  static createGeometryInstance(t, e, s, i, r, n) {
    return (
      t.prep(4, 20),
      t.writeInt32(n),
      t.writeInt32(r),
      t.writeInt32(i),
      t.writeInt32(s),
      t.writeInt32(e),
      t.offset()
    );
  }
}
class lt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsGraphicsContainer(t, e) {
    return (e || new lt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsGraphicsContainer(t, e) {
    return (t.setPosition(t.position() + g), (e || new lt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  lineSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new bt()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
  }
  lineSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  arcs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new N()).__init(this.bb.__vector(this.bb_pos + s) + 44 * t, this.bb) : null;
  }
  arcsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startGraphicsContainer(t) {
    t.startObject(2);
  }
  static addLineSegments(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startLineSegmentsVector(t, e) {
    t.startVector(24, e, 4);
  }
  static addArcs(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startArcsVector(t, e) {
    t.startVector(44, e, 4);
  }
  static endGraphicsContainer(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createGraphicsContainer(t, e, s) {
    return (lt.startGraphicsContainer(t), lt.addLineSegments(t, e), lt.addArcs(t, s), lt.endGraphicsContainer(t));
  }
}
class ut {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsGridArc(t, e) {
    return (e || new ut()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsGridArc(t, e) {
    return (t.setPosition(t.position() + g), (e || new ut()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  axisTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  arc(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? (t || new H()).__init(this.bb_pos + e, this.bb) : null;
  }
  static startGridArc(t) {
    t.startObject(2);
  }
  static addAxisTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addArc(t, e) {
    t.addFieldStruct(1, e, 0);
  }
  static endGridArc(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
class pt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  start(t) {
    return (t || new G()).__init(this.bb_pos, this.bb);
  }
  end(t) {
    return (t || new G()).__init(this.bb_pos + 24, this.bb);
  }
  static sizeOf() {
    return 48;
  }
  static createLine3d(t, e, s, i, r, n, b) {
    return (
      t.prep(8, 48),
      t.prep(8, 24),
      t.writeFloat64(b),
      t.writeFloat64(n),
      t.writeFloat64(r),
      t.prep(8, 24),
      t.writeFloat64(i),
      t.writeFloat64(s),
      t.writeFloat64(e),
      t.offset()
    );
  }
}
class ft {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsGridLineSegment(t, e) {
    return (e || new ft()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsGridLineSegment(t, e) {
    return (t.setPosition(t.position() + g), (e || new ft()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  axisTag(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  lineSegment(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? (t || new pt()).__init(this.bb_pos + e, this.bb) : null;
  }
  static startGridLineSegment(t) {
    t.startObject(2);
  }
  static addAxisTag(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addLineSegment(t, e) {
    t.addFieldStruct(1, e, 0);
  }
  static endGridLineSegment(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
}
let gt = class t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsGridLineContainer(e, s) {
    return (s || new t()).__init(e.readInt32(e.position()) + e.position(), e);
  }
  static getSizePrefixedRootAsGridLineContainer(e, s) {
    return (e.setPosition(e.position() + g), (s || new t()).__init(e.readInt32(e.position()) + e.position(), e));
  }
  gridLineSegments(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new ft()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  gridLineSegmentsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  gridArcs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new ut()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  gridArcsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startGridLineContainer(t) {
    t.startObject(2);
  }
  static addGridLineSegments(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createGridLineSegmentsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startGridLineSegmentsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addGridArcs(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createGridArcsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startGridArcsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endGridLineContainer(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createGridLineContainer(e, s, i) {
    return (t.startGridLineContainer(e), t.addGridLineSegments(e, s), t.addGridArcs(e, i), t.endGridLineContainer(e));
  }
};
class Ft {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  data1() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_data1(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  data2() {
    return this.bb.readUint16(this.bb_pos + 4);
  }
  mutate_data2(t) {
    return (this.bb.writeUint16(this.bb_pos + 4, t), !0);
  }
  data3() {
    return this.bb.readUint16(this.bb_pos + 6);
  }
  mutate_data3(t) {
    return (this.bb.writeUint16(this.bb_pos + 6, t), !0);
  }
  data41() {
    return this.bb.readUint8(this.bb_pos + 8);
  }
  mutate_data4_1(t) {
    return (this.bb.writeUint8(this.bb_pos + 8, t), !0);
  }
  data42() {
    return this.bb.readUint8(this.bb_pos + 9);
  }
  mutate_data4_2(t) {
    return (this.bb.writeUint8(this.bb_pos + 9, t), !0);
  }
  data43() {
    return this.bb.readUint8(this.bb_pos + 10);
  }
  mutate_data4_3(t) {
    return (this.bb.writeUint8(this.bb_pos + 10, t), !0);
  }
  data44() {
    return this.bb.readUint8(this.bb_pos + 11);
  }
  mutate_data4_4(t) {
    return (this.bb.writeUint8(this.bb_pos + 11, t), !0);
  }
  data45() {
    return this.bb.readUint8(this.bb_pos + 12);
  }
  mutate_data4_5(t) {
    return (this.bb.writeUint8(this.bb_pos + 12, t), !0);
  }
  data46() {
    return this.bb.readUint8(this.bb_pos + 13);
  }
  mutate_data4_6(t) {
    return (this.bb.writeUint8(this.bb_pos + 13, t), !0);
  }
  data47() {
    return this.bb.readUint8(this.bb_pos + 14);
  }
  mutate_data4_7(t) {
    return (this.bb.writeUint8(this.bb_pos + 14, t), !0);
  }
  data48() {
    return this.bb.readUint8(this.bb_pos + 15);
  }
  mutate_data4_8(t) {
    return (this.bb.writeUint8(this.bb_pos + 15, t), !0);
  }
  static sizeOf() {
    return 16;
  }
  static createGuid(t, e, s, i, r, n, b, o, a, d, _, h) {
    return (
      t.prep(4, 16),
      t.writeInt8(h),
      t.writeInt8(_),
      t.writeInt8(d),
      t.writeInt8(a),
      t.writeInt8(o),
      t.writeInt8(b),
      t.writeInt8(n),
      t.writeInt8(r),
      t.writeInt16(i),
      t.writeInt16(s),
      t.writeInt32(e),
      t.offset()
    );
  }
}
class mt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  parentElementId() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_parentElementId(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  childElementId() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_childElementId(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  type() {
    return this.bb.readInt8(this.bb_pos + 8);
  }
  mutate_type(t) {
    return (this.bb.writeInt8(this.bb_pos + 8, t), !0);
  }
  static sizeOf() {
    return 12;
  }
  static createHierarchyNode(t, e, s, i) {
    return (t.prep(4, 12), t.pad(3), t.writeInt8(i), t.writeInt32(s), t.writeInt32(e), t.offset());
  }
}
class wt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  state() {
    return this.bb.readInt8(this.bb_pos);
  }
  mutate_state(t) {
    return (this.bb.writeInt8(this.bb_pos + 0, t), !0);
  }
  changeAction() {
    return this.bb.readInt8(this.bb_pos + 1);
  }
  mutate_changeAction(t) {
    return (this.bb.writeInt8(this.bb_pos + 1, t), !0);
  }
  creationDate() {
    return this.bb.readInt64(this.bb_pos + 8);
  }
  mutate_creationDate(t) {
    return (this.bb.writeInt64(this.bb_pos + 8, t), !0);
  }
  lastModificationDate() {
    return this.bb.readInt64(this.bb_pos + 16);
  }
  mutate_lastModificationDate(t) {
    return (this.bb.writeInt64(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 24;
  }
  static createHistory(t, e, s, i, r) {
    return (
      t.prep(8, 24),
      t.writeInt64(BigInt(r ?? 0)),
      t.writeInt64(BigInt(i ?? 0)),
      t.pad(6),
      t.writeInt8(s),
      t.writeInt8(e),
      t.offset()
    );
  }
}
class Vt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  positionIndex() {
    return this.bb.readUint16(this.bb_pos);
  }
  mutate_positionIndex(t) {
    return (this.bb.writeUint16(this.bb_pos + 0, t), !0);
  }
  normalIndex() {
    return this.bb.readUint16(this.bb_pos + 2);
  }
  mutate_normalIndex(t) {
    return (this.bb.writeUint16(this.bb_pos + 2, t), !0);
  }
  static sizeOf() {
    return 4;
  }
  static createIndexedVertex(t, e, s) {
    return (t.prep(2, 4), t.writeInt16(s), t.writeInt16(e), t.offset());
  }
}
class It {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  positionIndex() {
    return this.bb.readUint8(this.bb_pos);
  }
  mutate_positionIndex(t) {
    return (this.bb.writeUint8(this.bb_pos + 0, t), !0);
  }
  normalIndex() {
    return this.bb.readUint8(this.bb_pos + 1);
  }
  mutate_normalIndex(t) {
    return (this.bb.writeUint8(this.bb_pos + 1, t), !0);
  }
  static sizeOf() {
    return 2;
  }
  static createIndexedVertex8(t, e, s) {
    return (t.prep(1, 2), t.writeInt8(s), t.writeInt8(e), t.offset());
  }
}
class yt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsMapConversion(t, e) {
    return (e || new yt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsMapConversion(t, e) {
    return (t.setPosition(t.position() + g), (e || new yt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  eastings() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_eastings(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  northings() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_northings(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  orthogonalHeight() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_orthogonalHeight(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  xAxisAbscissa() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_xAxisAbscissa(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  xAxisOrdinate() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_xAxisOrdinate(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  scaleToMapProjection() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_scaleToMapProjection(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  projectionName(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionDescription(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionGeodeticDatum(t) {
    const e = this.bb.__offset(this.bb_pos, 20);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionVerticalDatum(t) {
    const e = this.bb.__offset(this.bb_pos, 22);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionProjectionType(t) {
    const e = this.bb.__offset(this.bb_pos, 24);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionZone(t) {
    const e = this.bb.__offset(this.bb_pos, 26);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionUnitName(t) {
    const e = this.bb.__offset(this.bb_pos, 28);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  projectionScaleToMetric() {
    const t = this.bb.__offset(this.bb_pos, 30);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_projectionScaleToMetric(t) {
    const e = this.bb.__offset(this.bb_pos, 30);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  sourceOrigin(t) {
    const e = this.bb.__offset(this.bb_pos, 32);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  static startMapConversion(t) {
    t.startObject(15);
  }
  static addEastings(t, e) {
    t.addFieldFloat64(0, e, 0);
  }
  static addNorthings(t, e) {
    t.addFieldFloat64(1, e, 0);
  }
  static addOrthogonalHeight(t, e) {
    t.addFieldFloat64(2, e, 0);
  }
  static addXAxisAbscissa(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addXAxisOrdinate(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addScaleToMapProjection(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addProjectionName(t, e) {
    t.addFieldOffset(6, e, 0);
  }
  static addProjectionDescription(t, e) {
    t.addFieldOffset(7, e, 0);
  }
  static addProjectionGeodeticDatum(t, e) {
    t.addFieldOffset(8, e, 0);
  }
  static addProjectionVerticalDatum(t, e) {
    t.addFieldOffset(9, e, 0);
  }
  static addProjectionProjectionType(t, e) {
    t.addFieldOffset(10, e, 0);
  }
  static addProjectionZone(t, e) {
    t.addFieldOffset(11, e, 0);
  }
  static addProjectionUnitName(t, e) {
    t.addFieldOffset(12, e, 0);
  }
  static addProjectionScaleToMetric(t, e) {
    t.addFieldFloat64(13, e, 0);
  }
  static addSourceOrigin(t, e) {
    t.addFieldStruct(14, e, 0);
  }
  static endMapConversion(t) {
    return t.endObject();
  }
}
class St {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsMetadataEntry(t, e) {
    return (e || new St()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsMetadataEntry(t, e) {
    return (t.setPosition(t.position() + g), (e || new St()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  key(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  value(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  static startMetadataEntry(t) {
    t.startObject(2);
  }
  static addKey(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addValue(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static endMetadataEntry(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createMetadataEntry(t, e, s) {
    return (St.startMetadataEntry(t), St.addKey(t, e), St.addValue(t, s), St.endMetadataEntry(t));
  }
}
class vt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  x() {
    return this.bb.readFloat64(this.bb_pos);
  }
  mutate_x(t) {
    return (this.bb.writeFloat64(this.bb_pos + 0, t), !0);
  }
  y() {
    return this.bb.readFloat64(this.bb_pos + 8);
  }
  mutate_y(t) {
    return (this.bb.writeFloat64(this.bb_pos + 8, t), !0);
  }
  z() {
    return this.bb.readFloat64(this.bb_pos + 16);
  }
  mutate_z(t) {
    return (this.bb.writeFloat64(this.bb_pos + 16, t), !0);
  }
  d0() {
    return this.bb.readFloat64(this.bb_pos + 24);
  }
  mutate_d0(t) {
    return (this.bb.writeFloat64(this.bb_pos + 24, t), !0);
  }
  d1() {
    return this.bb.readFloat64(this.bb_pos + 32);
  }
  mutate_d1(t) {
    return (this.bb.writeFloat64(this.bb_pos + 32, t), !0);
  }
  d2() {
    return this.bb.readFloat64(this.bb_pos + 40);
  }
  mutate_d2(t) {
    return (this.bb.writeFloat64(this.bb_pos + 40, t), !0);
  }
  d3() {
    return this.bb.readFloat64(this.bb_pos + 48);
  }
  mutate_d3(t) {
    return (this.bb.writeFloat64(this.bb_pos + 48, t), !0);
  }
  d4() {
    return this.bb.readFloat64(this.bb_pos + 56);
  }
  mutate_d4(t) {
    return (this.bb.writeFloat64(this.bb_pos + 56, t), !0);
  }
  d5() {
    return this.bb.readFloat64(this.bb_pos + 64);
  }
  mutate_d5(t) {
    return (this.bb.writeFloat64(this.bb_pos + 64, t), !0);
  }
  d6() {
    return this.bb.readFloat64(this.bb_pos + 72);
  }
  mutate_d6(t) {
    return (this.bb.writeFloat64(this.bb_pos + 72, t), !0);
  }
  d7() {
    return this.bb.readFloat64(this.bb_pos + 80);
  }
  mutate_d7(t) {
    return (this.bb.writeFloat64(this.bb_pos + 80, t), !0);
  }
  static sizeOf() {
    return 88;
  }
  static createSpatialHash(t, e, s, i, r, n, b, o, a, d, _, h) {
    return (
      t.prep(8, 88),
      t.writeFloat64(h),
      t.writeFloat64(_),
      t.writeFloat64(d),
      t.writeFloat64(a),
      t.writeFloat64(o),
      t.writeFloat64(b),
      t.writeFloat64(n),
      t.writeFloat64(r),
      t.writeFloat64(i),
      t.writeFloat64(s),
      t.writeFloat64(e),
      t.offset()
    );
  }
}
class Ot {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsModelEntities(t, e) {
    return (e || new Ot()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsModelEntities(t, e) {
    return (t.setPosition(t.position() + g), (e || new Ot()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  entities(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new _t()).__init(this.bb.__vector(this.bb_pos + s) + 64 * t, this.bb) : null;
  }
  entitiesLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  hierarchies(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new mt()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  hierarchiesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  guidIdentifiers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new Ft()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
  }
  guidIdentifiersLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  stringIdentifiers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  stringIdentifiersLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  spatialHashIdentifiers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? (e || new vt()).__init(this.bb.__vector(this.bb_pos + s) + 88 * t, this.bb) : null;
  }
  spatialHashIdentifiersLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  dwgHandleIdentifiers(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return e ? this.bb.readInt64(this.bb.__vector(this.bb_pos + e) + 8 * t) : BigInt(0);
  }
  dwgHandleIdentifiersLength() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  entityClasses(t, e) {
    const s = this.bb.__offset(this.bb_pos, 16);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  entityClassesLength() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startModelEntities(t) {
    t.startObject(7);
  }
  static addEntities(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startEntitiesVector(t, e) {
    t.startVector(64, e, 8);
  }
  static addHierarchies(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startHierarchiesVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addGuidIdentifiers(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startGuidIdentifiersVector(t, e) {
    t.startVector(16, e, 4);
  }
  static addStringIdentifiers(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createStringIdentifiersVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startStringIdentifiersVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addSpatialHashIdentifiers(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static startSpatialHashIdentifiersVector(t, e) {
    t.startVector(88, e, 8);
  }
  static addDwgHandleIdentifiers(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static createDwgHandleIdentifiersVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addInt64(e[s]);
    return t.endVector();
  }
  static startDwgHandleIdentifiersVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addEntityClasses(t, e) {
    t.addFieldOffset(6, e, 0);
  }
  static createEntityClassesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startEntityClassesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endModelEntities(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      t.requiredField(e, 14),
      t.requiredField(e, 16),
      e
    );
  }
  static createModelEntities(t, e, s, i, r, n, b, o) {
    return (
      Ot.startModelEntities(t),
      Ot.addEntities(t, e),
      Ot.addHierarchies(t, s),
      Ot.addGuidIdentifiers(t, i),
      Ot.addStringIdentifiers(t, r),
      Ot.addSpatialHashIdentifiers(t, n),
      Ot.addDwgHandleIdentifiers(t, b),
      Ot.addEntityClasses(t, o),
      Ot.endModelEntities(t)
    );
  }
}
class xt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  r() {
    return this.bb.readUint8(this.bb_pos);
  }
  mutate_r(t) {
    return (this.bb.writeUint8(this.bb_pos + 0, t), !0);
  }
  g() {
    return this.bb.readUint8(this.bb_pos + 1);
  }
  mutate_g(t) {
    return (this.bb.writeUint8(this.bb_pos + 1, t), !0);
  }
  b() {
    return this.bb.readUint8(this.bb_pos + 2);
  }
  mutate_b(t) {
    return (this.bb.writeUint8(this.bb_pos + 2, t), !0);
  }
  a() {
    return this.bb.readUint8(this.bb_pos + 3);
  }
  mutate_a(t) {
    return (this.bb.writeUint8(this.bb_pos + 3, t), !0);
  }
  textureId() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_textureId(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  sidedness() {
    return this.bb.readInt8(this.bb_pos + 8);
  }
  mutate_sidedness(t) {
    return (this.bb.writeInt8(this.bb_pos + 8, t), !0);
  }
  lineStyle() {
    return this.bb.readInt8(this.bb_pos + 9);
  }
  mutate_lineStyle(t) {
    return (this.bb.writeInt8(this.bb_pos + 9, t), !0);
  }
  metallic() {
    return this.bb.readFloat32(this.bb_pos + 12);
  }
  mutate_metallic(t) {
    return (this.bb.writeFloat32(this.bb_pos + 12, t), !0);
  }
  roughness() {
    return this.bb.readFloat32(this.bb_pos + 16);
  }
  mutate_roughness(t) {
    return (this.bb.writeFloat32(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 20;
  }
  static createSurfaceMaterial(t, e, s, i, r, n, b, o, a, d) {
    return (
      t.prep(4, 20),
      t.writeFloat32(d),
      t.writeFloat32(a),
      t.pad(2),
      t.writeInt8(o),
      t.writeInt8(b),
      t.writeInt32(n),
      t.writeInt8(r),
      t.writeInt8(i),
      t.writeInt8(s),
      t.writeInt8(e),
      t.offset()
    );
  }
}
class At {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsSweptDiskSolidContainer(t, e) {
    return (e || new At()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsSweptDiskSolidContainer(t, e) {
    return (t.setPosition(t.position() + g), (e || new At()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  directrices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new at()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  directricesLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  radius(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  radiusLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  radiusArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startSweptDiskSolidContainer(t) {
    t.startObject(2);
  }
  static addDirectrices(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static createDirectricesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startDirectricesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addRadius(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createRadiusVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startRadiusVector(t, e) {
    t.startVector(8, e, 8);
  }
  static endSweptDiskSolidContainer(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), e);
  }
  static createSweptDiskSolidContainer(t, e, s) {
    return (
      At.startSweptDiskSolidContainer(t),
      At.addDirectrices(t, e),
      At.addRadius(t, s),
      At.endSweptDiskSolidContainer(t)
    );
  }
}
class Tt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTextStyle(t, e) {
    return (e || new Tt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsTextStyle(t, e) {
    return (t.setPosition(t.position() + g), (e || new Tt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  font(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  size() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_size(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  options() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.readUint32(this.bb_pos + t) : 0;
  }
  mutate_options(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
  }
  verticalAlign() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_verticalAlign(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  horizontalAlign() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_horizontalAlign(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  rotationAngle() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_rotationAngle(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  layout() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.readInt8(this.bb_pos + t) : b.Invalid;
  }
  mutate_layout(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, t), !0);
  }
  alignment() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return t ? this.bb.readInt8(this.bb_pos + t) : o.Invalid;
  }
  mutate_alignment(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, t), !0);
  }
  maxAutoScale() {
    const t = this.bb.__offset(this.bb_pos, 20);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_maxAutoScale(t) {
    const e = this.bb.__offset(this.bb_pos, 20);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  verticalDistanceToObject() {
    const t = this.bb.__offset(this.bb_pos, 22);
    return t ? this.bb.readFloat64(this.bb_pos + t) : 0;
  }
  mutate_verticalDistanceToObject(t) {
    const e = this.bb.__offset(this.bb_pos, 22);
    return 0 !== e && (this.bb.writeFloat64(this.bb_pos + e, t), !0);
  }
  static startTextStyle(t) {
    t.startObject(10);
  }
  static addFont(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addSize(t, e) {
    t.addFieldFloat64(1, e, 0);
  }
  static addOptions(t, e) {
    t.addFieldInt32(2, e, 0);
  }
  static addVerticalAlign(t, e) {
    t.addFieldFloat64(3, e, 0);
  }
  static addHorizontalAlign(t, e) {
    t.addFieldFloat64(4, e, 0);
  }
  static addRotationAngle(t, e) {
    t.addFieldFloat64(5, e, 0);
  }
  static addLayout(t, e) {
    t.addFieldInt8(6, e, b.Invalid);
  }
  static addAlignment(t, e) {
    t.addFieldInt8(7, e, o.Invalid);
  }
  static addMaxAutoScale(t, e) {
    t.addFieldFloat64(8, e, 0);
  }
  static addVerticalDistanceToObject(t, e) {
    t.addFieldFloat64(9, e, 0);
  }
  static endTextStyle(t) {
    return t.endObject();
  }
  static createTextStyle(t, e, s, i, r, n, b, o, a, d, _) {
    return (
      Tt.startTextStyle(t),
      Tt.addFont(t, e),
      Tt.addSize(t, s),
      Tt.addOptions(t, i),
      Tt.addVerticalAlign(t, r),
      Tt.addHorizontalAlign(t, n),
      Tt.addRotationAngle(t, b),
      Tt.addLayout(t, o),
      Tt.addAlignment(t, a),
      Tt.addMaxAutoScale(t, d),
      Tt.addVerticalDistanceToObject(t, _),
      Tt.endTextStyle(t)
    );
  }
}
class Pt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTexture(t, e) {
    return (e || new Pt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsTexture(t, e) {
    return (t.setPosition(t.position() + g), (e || new Pt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  type() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readInt8(this.bb_pos + t) : a.None;
  }
  mutate_type(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, t), !0);
  }
  bytes(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readInt8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  bytesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  bytesArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Int8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startTexture(t) {
    t.startObject(2);
  }
  static addType(t, e) {
    t.addFieldInt8(0, e, a.None);
  }
  static addBytes(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createBytesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startBytesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static endTexture(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), e);
  }
  static createTexture(t, e, s) {
    return (Pt.startTexture(t), Pt.addType(t, e), Pt.addBytes(t, s), Pt.endTexture(t));
  }
}
let Mt = class {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  leftUpXy(t) {
    return (t || new P()).__init(this.bb_pos, this.bb);
  }
  leftUpUv(t) {
    return (t || new P()).__init(this.bb_pos + 16, this.bb);
  }
  rightDownXy(t) {
    return (t || new P()).__init(this.bb_pos + 32, this.bb);
  }
  rightDownUv(t) {
    return (t || new P()).__init(this.bb_pos + 48, this.bb);
  }
  isInWorldUnits() {
    return !!this.bb.readInt8(this.bb_pos + 64);
  }
  mutate_IsInWorldUnits(t) {
    return (this.bb.writeInt8(this.bb_pos + 64, Number(t)), !0);
  }
  static sizeOf() {
    return 72;
  }
  static createTexturedBillboard(t, e, s, i, r, n, b, o, a, d) {
    return (
      t.prep(8, 72),
      t.pad(7),
      t.writeInt8(Number(Boolean(d))),
      t.prep(8, 16),
      t.writeFloat64(a),
      t.writeFloat64(o),
      t.prep(8, 16),
      t.writeFloat64(b),
      t.writeFloat64(n),
      t.prep(8, 16),
      t.writeFloat64(r),
      t.writeFloat64(i),
      t.prep(8, 16),
      t.writeFloat64(s),
      t.writeFloat64(e),
      t.offset()
    );
  }
};
class Lt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTexturedTriangleMesh(t, e) {
    return (e || new Lt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsTexturedTriangleMesh(t, e) {
    return (t.setPosition(t.position() + g), (e || new Lt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  positions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  positionsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  normals(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  normalsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  uvs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new Z()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
  }
  uvsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new Vt()).__init(this.bb.__vector(this.bb_pos + s) + 4 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indices(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return e ? this.bb.readUint16(this.bb.__vector(this.bb_pos + e) + 2 * t) : 0;
  }
  indicesLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indicesArray() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t
      ? new Uint16Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startTexturedTriangleMesh(t) {
    t.startObject(5);
  }
  static addPositions(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startPositionsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addNormals(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startNormalsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addUvs(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startUvsVector(t, e) {
    t.startVector(8, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(4, e, 2);
  }
  static addIndices(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static createIndicesVector(t, e) {
    t.startVector(2, e.length, 2);
    for (let s = e.length - 1; s >= 0; s--) t.addInt16(e[s]);
    return t.endVector();
  }
  static startIndicesVector(t, e) {
    t.startVector(2, e, 2);
  }
  static endTexturedTriangleMesh(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      e
    );
  }
  static createTexturedTriangleMesh(t, e, s, i, r, n) {
    return (
      Lt.startTexturedTriangleMesh(t),
      Lt.addPositions(t, e),
      Lt.addNormals(t, s),
      Lt.addUvs(t, i),
      Lt.addVertices(t, r),
      Lt.addIndices(t, n),
      Lt.endTexturedTriangleMesh(t)
    );
  }
}
class Ct {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTexturedTriangleMesh8(t, e) {
    return (e || new Ct()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsTexturedTriangleMesh8(t, e) {
    return (t.setPosition(t.position() + g), (e || new Ct()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  positions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  positionsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  normals(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  normalsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  uvs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new Z()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
  }
  uvsLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new It()).__init(this.bb.__vector(this.bb_pos + s) + 2 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indices(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return e ? this.bb.readUint8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  indicesLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indicesArray() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t
      ? new Uint8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startTexturedTriangleMesh8(t) {
    t.startObject(5);
  }
  static addPositions(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startPositionsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addNormals(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startNormalsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addUvs(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startUvsVector(t, e) {
    t.startVector(8, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(2, e, 1);
  }
  static addIndices(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static createIndicesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startIndicesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static endTexturedTriangleMesh8(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      e
    );
  }
  static createTexturedTriangleMesh8(t, e, s, i, r, n) {
    return (
      Ct.startTexturedTriangleMesh8(t),
      Ct.addPositions(t, e),
      Ct.addNormals(t, s),
      Ct.addUvs(t, i),
      Ct.addVertices(t, r),
      Ct.addIndices(t, n),
      Ct.endTexturedTriangleMesh8(t)
    );
  }
}
let zt = class t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTriangleMesh(e, s) {
    return (s || new t()).__init(e.readInt32(e.position()) + e.position(), e);
  }
  static getSizePrefixedRootAsTriangleMesh(e, s) {
    return (e.setPosition(e.position() + g), (s || new t()).__init(e.readInt32(e.position()) + e.position(), e));
  }
  positions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  positionsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  normals(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  normalsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new Vt()).__init(this.bb.__vector(this.bb_pos + s) + 4 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indices(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return e ? this.bb.readUint16(this.bb.__vector(this.bb_pos + e) + 2 * t) : 0;
  }
  indicesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indicesArray() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t
      ? new Uint16Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startTriangleMesh(t) {
    t.startObject(4);
  }
  static addPositions(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startPositionsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addNormals(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startNormalsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(4, e, 2);
  }
  static addIndices(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createIndicesVector(t, e) {
    t.startVector(2, e.length, 2);
    for (let s = e.length - 1; s >= 0; s--) t.addInt16(e[s]);
    return t.endVector();
  }
  static startIndicesVector(t, e) {
    t.startVector(2, e, 2);
  }
  static endTriangleMesh(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), t.requiredField(e, 10), e);
  }
  static createTriangleMesh(e, s, i, r, n) {
    return (
      t.startTriangleMesh(e),
      t.addPositions(e, s),
      t.addNormals(e, i),
      t.addVertices(e, r),
      t.addIndices(e, n),
      t.endTriangleMesh(e)
    );
  }
};
class Bt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsTriangleMesh8(t, e) {
    return (e || new Bt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsTriangleMesh8(t, e) {
    return (t.setPosition(t.position() + g), (e || new Bt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  positions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  positionsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  normals(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new O()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
  }
  normalsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  vertices(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new It()).__init(this.bb.__vector(this.bb_pos + s) + 2 * t, this.bb) : null;
  }
  verticesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indices(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return e ? this.bb.readUint8(this.bb.__vector(this.bb_pos + e) + t) : 0;
  }
  indicesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  indicesArray() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t
      ? new Uint8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startTriangleMesh8(t) {
    t.startObject(4);
  }
  static addPositions(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startPositionsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addNormals(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startNormalsVector(t, e) {
    t.startVector(12, e, 4);
  }
  static addVertices(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static startVerticesVector(t, e) {
    t.startVector(2, e, 1);
  }
  static addIndices(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createIndicesVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(e[s]);
    return t.endVector();
  }
  static startIndicesVector(t, e) {
    t.startVector(1, e, 1);
  }
  static endTriangleMesh8(t) {
    const e = t.endObject();
    return (t.requiredField(e, 4), t.requiredField(e, 6), t.requiredField(e, 8), t.requiredField(e, 10), e);
  }
  static createTriangleMesh8(t, e, s, i, r) {
    return (
      Bt.startTriangleMesh8(t),
      Bt.addPositions(t, e),
      Bt.addNormals(t, s),
      Bt.addVertices(t, i),
      Bt.addIndices(t, r),
      Bt.endTriangleMesh8(t)
    );
  }
}
class Dt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsModelGeometry(t, e) {
    return (e || new Dt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsModelGeometry(t, e) {
    return (t.setPosition(t.position() + g), (e || new Dt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  localPlacements(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new dt()).__init(this.bb.__vector(this.bb_pos + s) + 48 * t, this.bb) : null;
  }
  localPlacementsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  surfaceMaterials(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new xt()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
  }
  surfaceMaterialsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  layers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  layersLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  definitions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new ht()).__init(this.bb.__vector(this.bb_pos + s) + 32 * t, this.bb) : null;
  }
  definitionsLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  instances(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? (e || new ct()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
  }
  instancesLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  textures(t, e) {
    const s = this.bb.__offset(this.bb_pos, 14);
    return s ? (e || new Pt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  texturesLength() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  bReps(t, e) {
    const s = this.bb.__offset(this.bb_pos, 16);
    return s ? (e || new k()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  bRepsLength() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  triangleMeshes(t, e) {
    const s = this.bb.__offset(this.bb_pos, 18);
    return s ? (e || new zt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  triangleMeshesLength() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  triangleMeshes8(t, e) {
    const s = this.bb.__offset(this.bb_pos, 20);
    return s ? (e || new Bt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  triangleMeshes8Length() {
    const t = this.bb.__offset(this.bb_pos, 20);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  texturedTriangleMeshes(t, e) {
    const s = this.bb.__offset(this.bb_pos, 22);
    return s ? (e || new Lt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  texturedTriangleMeshesLength() {
    const t = this.bb.__offset(this.bb_pos, 22);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  texturedTriangleMeshes8(t, e) {
    const s = this.bb.__offset(this.bb_pos, 24);
    return s ? (e || new Ct()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  texturedTriangleMeshes8Length() {
    const t = this.bb.__offset(this.bb_pos, 24);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  sweptDiskSolids(t, e) {
    const s = this.bb.__offset(this.bb_pos, 26);
    return s ? (e || new At()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  sweptDiskSolidsLength() {
    const t = this.bb.__offset(this.bb_pos, 26);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  bRepWithUvs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 28);
    return s ? (e || new K()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  bRepWithUvsLength() {
    const t = this.bb.__offset(this.bb_pos, 28);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  bRepWithNormals(t, e) {
    const s = this.bb.__offset(this.bb_pos, 30);
    return s ? (e || new Y()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  bRepWithNormalsLength() {
    const t = this.bb.__offset(this.bb_pos, 30);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  graphicsContainers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 32);
    return s ? (e || new lt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  graphicsContainersLength() {
    const t = this.bb.__offset(this.bb_pos, 32);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  alignmentCurves(t, e) {
    const s = this.bb.__offset(this.bb_pos, 34);
    return s ? (e || new j()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  alignmentCurvesLength() {
    const t = this.bb.__offset(this.bb_pos, 34);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  gridLineContainers(t, e) {
    const s = this.bb.__offset(this.bb_pos, 36);
    return s ? (e || new gt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  gridLineContainersLength() {
    const t = this.bb.__offset(this.bb_pos, 36);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  coordinateGeometryPoints(t, e) {
    const s = this.bb.__offset(this.bb_pos, 38);
    return s ? (e || new nt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  coordinateGeometryPointsLength() {
    const t = this.bb.__offset(this.bb_pos, 38);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  billboardTexts(t, e) {
    const s = this.bb.__offset(this.bb_pos, 40);
    return s ? (e || new Q()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  billboardTextsLength() {
    const t = this.bb.__offset(this.bb_pos, 40);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  textStyles(t, e) {
    const s = this.bb.__offset(this.bb_pos, 42);
    return s ? (e || new Tt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  textStylesLength() {
    const t = this.bb.__offset(this.bb_pos, 42);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  billboards(t, e) {
    const s = this.bb.__offset(this.bb_pos, 44);
    return s ? (e || new J()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  billboardsLength() {
    const t = this.bb.__offset(this.bb_pos, 44);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  texturedBillboards(t, e) {
    const s = this.bb.__offset(this.bb_pos, 46);
    return s ? (e || new Mt()).__init(this.bb.__vector(this.bb_pos + s) + 72 * t, this.bb) : null;
  }
  texturedBillboardsLength() {
    const t = this.bb.__offset(this.bb_pos, 46);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  bolts(t, e) {
    const s = this.bb.__offset(this.bb_pos, 48);
    return s ? (e || new rt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  boltsLength() {
    const t = this.bb.__offset(this.bb_pos, 48);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  layerDefaultVisibility(t) {
    const e = this.bb.__offset(this.bb_pos, 50);
    return !!e && !!this.bb.readInt8(this.bb.__vector(this.bb_pos + e) + t);
  }
  layerDefaultVisibilityLength() {
    const t = this.bb.__offset(this.bb_pos, 50);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  layerDefaultVisibilityArray() {
    const t = this.bb.__offset(this.bb_pos, 50);
    return t
      ? new Int8Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startModelGeometry(t) {
    t.startObject(24);
  }
  static addLocalPlacements(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startLocalPlacementsVector(t, e) {
    t.startVector(48, e, 8);
  }
  static addSurfaceMaterials(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startSurfaceMaterialsVector(t, e) {
    t.startVector(20, e, 4);
  }
  static addLayers(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static createLayersVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startLayersVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addDefinitions(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static startDefinitionsVector(t, e) {
    t.startVector(32, e, 4);
  }
  static addInstances(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static startInstancesVector(t, e) {
    t.startVector(20, e, 4);
  }
  static addTextures(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static createTexturesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTexturesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addBReps(t, e) {
    t.addFieldOffset(6, e, 0);
  }
  static createBRepsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBRepsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTriangleMeshes(t, e) {
    t.addFieldOffset(7, e, 0);
  }
  static createTriangleMeshesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTriangleMeshesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTriangleMeshes8(t, e) {
    t.addFieldOffset(8, e, 0);
  }
  static createTriangleMeshes8Vector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTriangleMeshes8Vector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTexturedTriangleMeshes(t, e) {
    t.addFieldOffset(9, e, 0);
  }
  static createTexturedTriangleMeshesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTexturedTriangleMeshesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTexturedTriangleMeshes8(t, e) {
    t.addFieldOffset(10, e, 0);
  }
  static createTexturedTriangleMeshes8Vector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTexturedTriangleMeshes8Vector(t, e) {
    t.startVector(4, e, 4);
  }
  static addSweptDiskSolids(t, e) {
    t.addFieldOffset(11, e, 0);
  }
  static createSweptDiskSolidsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startSweptDiskSolidsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addBRepWithUvs(t, e) {
    t.addFieldOffset(12, e, 0);
  }
  static createBRepWithUvsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBRepWithUvsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addBRepWithNormals(t, e) {
    t.addFieldOffset(13, e, 0);
  }
  static createBRepWithNormalsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBRepWithNormalsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addGraphicsContainers(t, e) {
    t.addFieldOffset(14, e, 0);
  }
  static createGraphicsContainersVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startGraphicsContainersVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addAlignmentCurves(t, e) {
    t.addFieldOffset(15, e, 0);
  }
  static createAlignmentCurvesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startAlignmentCurvesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addGridLineContainers(t, e) {
    t.addFieldOffset(16, e, 0);
  }
  static createGridLineContainersVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startGridLineContainersVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addCoordinateGeometryPoints(t, e) {
    t.addFieldOffset(17, e, 0);
  }
  static createCoordinateGeometryPointsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startCoordinateGeometryPointsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addBillboardTexts(t, e) {
    t.addFieldOffset(18, e, 0);
  }
  static createBillboardTextsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBillboardTextsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTextStyles(t, e) {
    t.addFieldOffset(19, e, 0);
  }
  static createTextStylesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startTextStylesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addBillboards(t, e) {
    t.addFieldOffset(20, e, 0);
  }
  static createBillboardsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBillboardsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addTexturedBillboards(t, e) {
    t.addFieldOffset(21, e, 0);
  }
  static startTexturedBillboardsVector(t, e) {
    t.startVector(72, e, 8);
  }
  static addBolts(t, e) {
    t.addFieldOffset(22, e, 0);
  }
  static createBoltsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startBoltsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addLayerDefaultVisibility(t, e) {
    t.addFieldOffset(23, e, 0);
  }
  static createLayerDefaultVisibilityVector(t, e) {
    t.startVector(1, e.length, 1);
    for (let s = e.length - 1; s >= 0; s--) t.addInt8(+e[s]);
    return t.endVector();
  }
  static startLayerDefaultVisibilityVector(t, e) {
    t.startVector(1, e, 1);
  }
  static endModelGeometry(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      t.requiredField(e, 14),
      t.requiredField(e, 16),
      t.requiredField(e, 18),
      t.requiredField(e, 20),
      t.requiredField(e, 22),
      t.requiredField(e, 24),
      t.requiredField(e, 26),
      t.requiredField(e, 28),
      t.requiredField(e, 30),
      t.requiredField(e, 32),
      t.requiredField(e, 34),
      t.requiredField(e, 36),
      t.requiredField(e, 38),
      t.requiredField(e, 40),
      t.requiredField(e, 42),
      t.requiredField(e, 44),
      t.requiredField(e, 46),
      t.requiredField(e, 48),
      e
    );
  }
  static createModelGeometry(t, e, s, i, r, n, b, o, a, d, _, h, c, l, u, p, f, g, F, m, w, V, I, y, S) {
    return (
      Dt.startModelGeometry(t),
      Dt.addLocalPlacements(t, e),
      Dt.addSurfaceMaterials(t, s),
      Dt.addLayers(t, i),
      Dt.addDefinitions(t, r),
      Dt.addInstances(t, n),
      Dt.addTextures(t, b),
      Dt.addBReps(t, o),
      Dt.addTriangleMeshes(t, a),
      Dt.addTriangleMeshes8(t, d),
      Dt.addTexturedTriangleMeshes(t, _),
      Dt.addTexturedTriangleMeshes8(t, h),
      Dt.addSweptDiskSolids(t, c),
      Dt.addBRepWithUvs(t, l),
      Dt.addBRepWithNormals(t, u),
      Dt.addGraphicsContainers(t, p),
      Dt.addAlignmentCurves(t, f),
      Dt.addGridLineContainers(t, g),
      Dt.addCoordinateGeometryPoints(t, F),
      Dt.addBillboardTexts(t, m),
      Dt.addTextStyles(t, w),
      Dt.addBillboards(t, V),
      Dt.addTexturedBillboards(t, I),
      Dt.addBolts(t, y),
      Dt.addLayerDefaultVisibility(t, S),
      Dt.endModelGeometry(t)
    );
  }
}
class Rt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsOwner(t, e) {
    return (e || new Rt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsOwner(t, e) {
    return (t.setPosition(t.position() + g), (e || new Rt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  personId(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  personFamilyName(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  personGivenName(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  personMiddleNames(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  personRoles(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  organizationId(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  organizationName(t) {
    const e = this.bb.__offset(this.bb_pos, 16);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  organizationDescription(t) {
    const e = this.bb.__offset(this.bb_pos, 18);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  organizationRoles(t) {
    const e = this.bb.__offset(this.bb_pos, 20);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  applicationVersion(t) {
    const e = this.bb.__offset(this.bb_pos, 22);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  applicationFullName(t) {
    const e = this.bb.__offset(this.bb_pos, 24);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  applicationIdentifier(t) {
    const e = this.bb.__offset(this.bb_pos, 26);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  static startOwner(t) {
    t.startObject(12);
  }
  static addPersonId(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addPersonFamilyName(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addPersonGivenName(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static addPersonMiddleNames(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static addPersonRoles(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static addOrganizationId(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static addOrganizationName(t, e) {
    t.addFieldOffset(6, e, 0);
  }
  static addOrganizationDescription(t, e) {
    t.addFieldOffset(7, e, 0);
  }
  static addOrganizationRoles(t, e) {
    t.addFieldOffset(8, e, 0);
  }
  static addApplicationVersion(t, e) {
    t.addFieldOffset(9, e, 0);
  }
  static addApplicationFullName(t, e) {
    t.addFieldOffset(10, e, 0);
  }
  static addApplicationIdentifier(t, e) {
    t.addFieldOffset(11, e, 0);
  }
  static endOwner(t) {
    return t.endObject();
  }
  static createOwner(t, e, s, i, r, n, b, o, a, d, _, h, c) {
    return (
      Rt.startOwner(t),
      Rt.addPersonId(t, e),
      Rt.addPersonFamilyName(t, s),
      Rt.addPersonGivenName(t, i),
      Rt.addPersonMiddleNames(t, r),
      Rt.addPersonRoles(t, n),
      Rt.addOrganizationId(t, b),
      Rt.addOrganizationName(t, o),
      Rt.addOrganizationDescription(t, a),
      Rt.addOrganizationRoles(t, d),
      Rt.addApplicationVersion(t, _),
      Rt.addApplicationFullName(t, h),
      Rt.addApplicationIdentifier(t, c),
      Rt.endOwner(t)
    );
  }
}
class Ut {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  owner() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_owner(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  history() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_history(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  name() {
    return this.bb.readUint32(this.bb_pos + 8);
  }
  mutate_name(t) {
    return (this.bb.writeUint32(this.bb_pos + 8, t), !0);
  }
  description() {
    return this.bb.readUint32(this.bb_pos + 12);
  }
  mutate_description(t) {
    return (this.bb.writeUint32(this.bb_pos + 12, t), !0);
  }
  objectType() {
    return this.bb.readUint32(this.bb_pos + 16);
  }
  mutate_objectType(t) {
    return (this.bb.writeUint32(this.bb_pos + 16, t), !0);
  }
  static sizeOf() {
    return 20;
  }
  static createProduct(t, e, s, i, r, n) {
    return (
      t.prep(4, 20),
      t.writeInt32(n),
      t.writeInt32(r),
      t.writeInt32(i),
      t.writeInt32(s),
      t.writeInt32(e),
      t.offset()
    );
  }
}
class qt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  entityId() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_entityId(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  productId() {
    return this.bb.readUint32(this.bb_pos + 4);
  }
  mutate_productId(t) {
    return (this.bb.writeUint32(this.bb_pos + 4, t), !0);
  }
  static sizeOf() {
    return 8;
  }
  static createProductBinding(t, e, s) {
    return (t.prep(4, 8), t.writeInt32(s), t.writeInt32(e), t.offset());
  }
}
class jt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsModelProperties(t, e) {
    return (e || new jt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsModelProperties(t, e) {
    return (t.setPosition(t.position() + g), (e || new jt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  productBindings(t, e) {
    const s = this.bb.__offset(this.bb_pos, 4);
    return s ? (e || new qt()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
  }
  productBindingsLength() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  products(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new Ut()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
  }
  productsLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  owners(t, e) {
    const s = this.bb.__offset(this.bb_pos, 8);
    return s ? (e || new Rt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  ownersLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  histories(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new wt()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
  }
  historiesLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  names(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  namesLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  descriptions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 14);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  descriptionsLength() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  objectTypes(t, e) {
    const s = this.bb.__offset(this.bb_pos, 16);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  objectTypesLength() {
    const t = this.bb.__offset(this.bb_pos, 16);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  propertySetBindings(t, e) {
    const s = this.bb.__offset(this.bb_pos, 18);
    return s ? (e || new F()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  propertySetBindingsLength() {
    const t = this.bb.__offset(this.bb_pos, 18);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  propertySetNames(t, e) {
    const s = this.bb.__offset(this.bb_pos, 20);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  propertySetNamesLength() {
    const t = this.bb.__offset(this.bb_pos, 20);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  propertyNames(t, e) {
    const s = this.bb.__offset(this.bb_pos, 22);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  propertyNamesLength() {
    const t = this.bb.__offset(this.bb_pos, 22);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  definitions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 24);
    return s ? (e || new m()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  definitionsLength() {
    const t = this.bb.__offset(this.bb_pos, 24);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  lengthMeasures(t) {
    const e = this.bb.__offset(this.bb_pos, 26);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  lengthMeasuresLength() {
    const t = this.bb.__offset(this.bb_pos, 26);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  lengthMeasuresArray() {
    const t = this.bb.__offset(this.bb_pos, 26);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  areaMeasures(t) {
    const e = this.bb.__offset(this.bb_pos, 28);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  areaMeasuresLength() {
    const t = this.bb.__offset(this.bb_pos, 28);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  areaMeasuresArray() {
    const t = this.bb.__offset(this.bb_pos, 28);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  volumeMeasures(t) {
    const e = this.bb.__offset(this.bb_pos, 30);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  volumeMeasuresLength() {
    const t = this.bb.__offset(this.bb_pos, 30);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  volumeMeasuresArray() {
    const t = this.bb.__offset(this.bb_pos, 30);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  massMeasures(t) {
    const e = this.bb.__offset(this.bb_pos, 32);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  massMeasuresLength() {
    const t = this.bb.__offset(this.bb_pos, 32);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  massMeasuresArray() {
    const t = this.bb.__offset(this.bb_pos, 32);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  angleMeasures(t) {
    const e = this.bb.__offset(this.bb_pos, 34);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  angleMeasuresLength() {
    const t = this.bb.__offset(this.bb_pos, 34);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  angleMeasuresArray() {
    const t = this.bb.__offset(this.bb_pos, 34);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  stringValues(t, e) {
    const s = this.bb.__offset(this.bb_pos, 36);
    return s ? this.bb.__string(this.bb.__vector(this.bb_pos + s) + 4 * t, e) : null;
  }
  stringValuesLength() {
    const t = this.bb.__offset(this.bb_pos, 36);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  doubleValues(t) {
    const e = this.bb.__offset(this.bb_pos, 38);
    return e ? this.bb.readFloat64(this.bb.__vector(this.bb_pos + e) + 8 * t) : 0;
  }
  doubleValuesLength() {
    const t = this.bb.__offset(this.bb_pos, 38);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  doubleValuesArray() {
    const t = this.bb.__offset(this.bb_pos, 38);
    return t
      ? new Float64Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  dateTimeValues(t) {
    const e = this.bb.__offset(this.bb_pos, 40);
    return e ? this.bb.readInt64(this.bb.__vector(this.bb_pos + e) + 8 * t) : BigInt(0);
  }
  dateTimeValuesLength() {
    const t = this.bb.__offset(this.bb_pos, 40);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startModelProperties(t) {
    t.startObject(19);
  }
  static addProductBindings(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static startProductBindingsVector(t, e) {
    t.startVector(8, e, 4);
  }
  static addProducts(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startProductsVector(t, e) {
    t.startVector(20, e, 4);
  }
  static addOwners(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static createOwnersVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startOwnersVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addHistories(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static startHistoriesVector(t, e) {
    t.startVector(24, e, 8);
  }
  static addNames(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static createNamesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startNamesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addDescriptions(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static createDescriptionsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startDescriptionsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addObjectTypes(t, e) {
    t.addFieldOffset(6, e, 0);
  }
  static createObjectTypesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startObjectTypesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addPropertySetBindings(t, e) {
    t.addFieldOffset(7, e, 0);
  }
  static createPropertySetBindingsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startPropertySetBindingsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addPropertySetNames(t, e) {
    t.addFieldOffset(8, e, 0);
  }
  static createPropertySetNamesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startPropertySetNamesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addPropertyNames(t, e) {
    t.addFieldOffset(9, e, 0);
  }
  static createPropertyNamesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startPropertyNamesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addDefinitions(t, e) {
    t.addFieldOffset(10, e, 0);
  }
  static createDefinitionsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startDefinitionsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addLengthMeasures(t, e) {
    t.addFieldOffset(11, e, 0);
  }
  static createLengthMeasuresVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startLengthMeasuresVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addAreaMeasures(t, e) {
    t.addFieldOffset(12, e, 0);
  }
  static createAreaMeasuresVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startAreaMeasuresVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addVolumeMeasures(t, e) {
    t.addFieldOffset(13, e, 0);
  }
  static createVolumeMeasuresVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startVolumeMeasuresVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addMassMeasures(t, e) {
    t.addFieldOffset(14, e, 0);
  }
  static createMassMeasuresVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startMassMeasuresVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addAngleMeasures(t, e) {
    t.addFieldOffset(15, e, 0);
  }
  static createAngleMeasuresVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startAngleMeasuresVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addStringValues(t, e) {
    t.addFieldOffset(16, e, 0);
  }
  static createStringValuesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startStringValuesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addDoubleValues(t, e) {
    t.addFieldOffset(17, e, 0);
  }
  static createDoubleValuesVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addFloat64(e[s]);
    return t.endVector();
  }
  static startDoubleValuesVector(t, e) {
    t.startVector(8, e, 8);
  }
  static addDateTimeValues(t, e) {
    t.addFieldOffset(18, e, 0);
  }
  static createDateTimeValuesVector(t, e) {
    t.startVector(8, e.length, 8);
    for (let s = e.length - 1; s >= 0; s--) t.addInt64(e[s]);
    return t.endVector();
  }
  static startDateTimeValuesVector(t, e) {
    t.startVector(8, e, 8);
  }
  static endModelProperties(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      t.requiredField(e, 14),
      t.requiredField(e, 16),
      t.requiredField(e, 18),
      t.requiredField(e, 20),
      t.requiredField(e, 22),
      t.requiredField(e, 24),
      t.requiredField(e, 26),
      t.requiredField(e, 28),
      t.requiredField(e, 30),
      t.requiredField(e, 32),
      t.requiredField(e, 34),
      t.requiredField(e, 36),
      t.requiredField(e, 38),
      t.requiredField(e, 40),
      e
    );
  }
  static createModelProperties(t, e, s, i, r, n, b, o, a, d, _, h, c, l, u, p, f, g, F, m) {
    return (
      jt.startModelProperties(t),
      jt.addProductBindings(t, e),
      jt.addProducts(t, s),
      jt.addOwners(t, i),
      jt.addHistories(t, r),
      jt.addNames(t, n),
      jt.addDescriptions(t, b),
      jt.addObjectTypes(t, o),
      jt.addPropertySetBindings(t, a),
      jt.addPropertySetNames(t, d),
      jt.addPropertyNames(t, _),
      jt.addDefinitions(t, h),
      jt.addLengthMeasures(t, c),
      jt.addAreaMeasures(t, l),
      jt.addVolumeMeasures(t, u),
      jt.addMassMeasures(t, p),
      jt.addAngleMeasures(t, f),
      jt.addStringValues(t, g),
      jt.addDoubleValues(t, F),
      jt.addDateTimeValues(t, m),
      jt.endModelProperties(t)
    );
  }
}
class Gt {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsXRef(t, e) {
    return (e || new Gt()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsXRef(t, e) {
    return (t.setPosition(t.position() + g), (e || new Gt()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  filename(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? this.bb.__string(this.bb_pos + e, t) : null;
  }
  origin(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  axisX(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  axisY(t) {
    const e = this.bb.__offset(this.bb_pos, 10);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  axisZ(t) {
    const e = this.bb.__offset(this.bb_pos, 12);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  scale(t) {
    const e = this.bb.__offset(this.bb_pos, 14);
    return e ? (t || new G()).__init(this.bb_pos + e, this.bb) : null;
  }
  static startXRef(t) {
    t.startObject(6);
  }
  static addFilename(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addOrigin(t, e) {
    t.addFieldStruct(1, e, 0);
  }
  static addAxisX(t, e) {
    t.addFieldStruct(2, e, 0);
  }
  static addAxisY(t, e) {
    t.addFieldStruct(3, e, 0);
  }
  static addAxisZ(t, e) {
    t.addFieldStruct(4, e, 0);
  }
  static addScale(t, e) {
    t.addFieldStruct(5, e, 0);
  }
  static endXRef(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      t.requiredField(e, 14),
      e
    );
  }
}
class Ht {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsModel(t, e) {
    return (e || new Ht()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsModel(t, e) {
    return (t.setPosition(t.position() + g), (e || new Ht()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  static bufferHasIdentifier(t) {
    return t.__has_identifier('TRB8');
  }
  entities(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return e ? (t || new Ot()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
  }
  properties(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? (t || new jt()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
  }
  geometry(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? (t || new Dt()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
  }
  mapConversions(t, e) {
    const s = this.bb.__offset(this.bb_pos, 10);
    return s ? (e || new yt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  mapConversionsLength() {
    const t = this.bb.__offset(this.bb_pos, 10);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  metadata(t, e) {
    const s = this.bb.__offset(this.bb_pos, 12);
    return s ? (e || new St()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  metadataLength() {
    const t = this.bb.__offset(this.bb_pos, 12);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  xrefs(t, e) {
    const s = this.bb.__offset(this.bb_pos, 14);
    return s ? (e || new Gt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
  }
  xrefsLength() {
    const t = this.bb.__offset(this.bb_pos, 14);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startModel(t) {
    t.startObject(6);
  }
  static addEntities(t, e) {
    t.addFieldOffset(0, e, 0);
  }
  static addProperties(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static addGeometry(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static addMapConversions(t, e) {
    t.addFieldOffset(3, e, 0);
  }
  static createMapConversionsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startMapConversionsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addMetadata(t, e) {
    t.addFieldOffset(4, e, 0);
  }
  static createMetadataVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startMetadataVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addXrefs(t, e) {
    t.addFieldOffset(5, e, 0);
  }
  static createXrefsVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addOffset(e[s]);
    return t.endVector();
  }
  static startXrefsVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endModel(t) {
    const e = t.endObject();
    return (
      t.requiredField(e, 4),
      t.requiredField(e, 6),
      t.requiredField(e, 8),
      t.requiredField(e, 10),
      t.requiredField(e, 12),
      e
    );
  }
  static finishModelBuffer(t, e) {
    t.finish(e, 'TRB8');
  }
  static finishSizePrefixedModelBuffer(t, e) {
    t.finish(e, 'TRB8', !0);
  }
}
class Nt {
  index = -1;
}
class Wt extends Nt {
  horizontalCurve;
  verticalCurve;
  name;
  get type() {
    return d.AlignmentCurve;
  }
  get boundingBox() {
    const t = this.calculateHorizontalCurveBoundingBox(),
      e = this.calculateVerticalHeightRange(),
      s = new I(t.min.x, t.min.y, e[0]),
      i = new I(t.max.x, t.max.y, e[1]);
    return new y(s, i);
  }
  getHorizontalLineSegmentPointAt(t, e) {
    const s = t.segmentLength,
      i = t.startPoint.clone(),
      r = t.startDirection;
    (e < 0 && (e = 0), e > s && (e = s));
    const n = new S(e * Math.cos(r), e * Math.sin(r));
    return (i.add(n), i);
  }
  getHorizontalCircularArcSegmentPointAt(t, e) {
    const s = t.startDirection,
      i = e / t.radius,
      r = t.startDirection + (t.isCCW ? -Math.PI / 2 : Math.PI / 2) + (t.isCCW ? i : -i),
      n = s + (t.isCCW ? Math.PI / 2 : -Math.PI / 2),
      b = Math.cos(n),
      o = Math.sin(n),
      a = new S(b, o).multiplyScalar(t.radius),
      d = t.startPoint.clone().add(a),
      _ = Math.cos(r),
      h = Math.sin(r),
      c = new S(_, h).multiplyScalar(t.radius);
    return d.add(c);
  }
  calculateHorizontalCircularArcSegmentBoundingBox(t) {
    const e = t.segmentLength / t.radius,
      s = t.startDirection + (t.isCCW ? -Math.PI / 2 : Math.PI / 2);
    let i = t.isCCW ? s : s - e,
      r = t.isCCW ? s + e : s;
    const n = t.isCCW ? t.startDirection + Math.PI / 2 : t.startDirection - Math.PI / 2,
      b = Math.cos(n) * t.radius,
      o = Math.sin(n) * t.radius,
      a = new S(b, o),
      d = t.startPoint.clone().add(a),
      _ = t.radius;
    i < 0 && ((i += 2 * Math.PI), (r += 2 * Math.PI));
    const h = this.getHorizontalCircularArcSegmentPointAt(t, 0),
      c = h.clone();
    for (let t = 0; t < 8; t++) {
      const e = (Math.PI / 2) * t;
      if (i < e && r > e) {
        const t = Math.cos(e) * _,
          s = Math.sin(e) * _,
          i = new S(t, s),
          r = d.clone().add(i);
        (h.min(r), c.max(r));
      }
    }
    const l = this.getHorizontalCircularArcSegmentPointAt(t, t.segmentLength);
    return (h.min(l), c.max(l), new v(h, c));
  }
  calculateHorizontalLineSegmentBoundingBox(t) {
    const e = t.segmentLength,
      s = this.getHorizontalLineSegmentPointAt(t, 0),
      i = this.getHorizontalLineSegmentPointAt(t, e),
      r = s.clone(),
      n = s.clone();
    return (r.min(i), n.max(i), new v(r, n));
  }
  calculateHorizontalTransientCurveSegmentBoundingBox(t) {
    const e = t.startPoint,
      s = t.startDirection,
      i = t.segmentLength,
      r = t.isStartRadiusCCW,
      n = Math.cos(s) * i,
      b = Math.sin(s) * i,
      o = new S(n, b),
      a = e.clone().add(o),
      d = r ? s + Math.PI / 4 : -Math.PI / 4,
      _ = Math.cos(d) * i,
      h = Math.sin(d) * i,
      c = new S(_, h),
      l = e.clone().add(c),
      u = e.clone(),
      p = e.clone();
    return (u.min(a), u.min(l), p.max(a), p.max(l), new v(u, p));
  }
  mergeBox2(t, e) {
    return (t.min.min(e.min), t.max.max(e.max), t);
  }
  calculateHorizontalCurveBoundingBox() {
    let t = new v(),
      e = 0,
      s = 0,
      i = 0;
    for (const r of this.horizontalCurve.segmentTypes)
      switch (r) {
        case 0:
        case 3:
          break;
        case 1:
          ((t = this.mergeBox2(
            this.calculateHorizontalLineSegmentBoundingBox(this.horizontalCurve.lineSegments[e]),
            t
          )),
            e++);
          break;
        case 2:
          ((t = this.mergeBox2(
            this.calculateHorizontalCircularArcSegmentBoundingBox(this.horizontalCurve.circularArcSegments[s]),
            t
          )),
            s++);
          break;
        case 4:
          ((t = this.mergeBox2(
            this.calculateHorizontalTransientCurveSegmentBoundingBox(this.horizontalCurve.transitionArcSegments[i]),
            t
          )),
            i++);
      }
    return t;
  }
  calculateVerticalLineSegmentHeightRange(t) {
    const e = t.horizontalLength,
      s = t.startHeight,
      i = s + e * t.startGradient;
    return [Math.min(s, i), Math.max(s, i)];
  }
  calculateVerticalCircularArcSegmentHeightRange(t) {
    const e = t.startHeight,
      s = t.startDistAlong,
      i = t.horizontalLength,
      r = t.startGradient;
    let n = t.radius;
    t.isConvex || (n = -n);
    const b = s + (r * n) / Math.sqrt(r * r + 1),
      o = e - n / Math.sqrt(r * r + 1),
      a = o + n,
      d =
        o +
        (t.isConvex ? Math.sqrt(n * n - Math.pow(i - (b - s), 2)) : -1 * Math.sqrt(n * n - Math.pow(i - (b - s), 2)));
    return [Math.min(d, e, a), Math.max(d, e, a)];
  }
  calculateVerticalHeightRange() {
    let t,
      e,
      s = [],
      i = 0,
      r = 0;
    for (const n of this.verticalCurve.segmentTypes)
      switch (n) {
        case 0:
          break;
        case 1:
          ((s = this.calculateVerticalLineSegmentHeightRange(this.verticalCurve.lineSegments[i])),
            (t = void 0 !== t ? Math.min(s[0], t) : s[0]),
            (e = void 0 !== e ? Math.max(s[1], e) : s[1]),
            i++);
          break;
        case 2:
          ((s = this.calculateVerticalCircularArcSegmentHeightRange(this.verticalCurve.circularArcSegments[r])),
            (t = void 0 !== t ? Math.min(s[0], t) : s[0]),
            (e = void 0 !== e ? Math.max(s[1], e) : s[1]),
            r++);
      }
    return [t, e];
  }
  generate(t) {
    const e = this.generateHorizontalCurve(t),
      s = this.generateVerticalCurve(t),
      i = t.createString(this.name);
    return (
      j.startAlignmentCurve(t),
      j.addName(t, i),
      j.addHorizontalCurve(t, e),
      j.addVerticalCurve(t, s),
      j.endAlignmentCurve(t)
    );
  }
  generateHorizontalCurve(t) {
    const e = B.createSegmentTypesVector(t, this.horizontalCurve.segmentTypes),
      s = B.createLineSegmentsVector(
        t,
        this.horizontalCurve.lineSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            C.startHorizontalLineSegment(t),
            C.addStartTag(t, s),
            C.addEndTag(t, i),
            C.addStartPoint(t, P.createVec2d(t, e.startPoint.x, e.startPoint.y)),
            C.addStartDirection(t, e.startDirection),
            C.addSegmentLength(t, e.segmentLength),
            C.endHorizontalLineSegment(t)
          );
        })
      ),
      i = B.createCircularArcSegmentsVector(
        t,
        this.horizontalCurve.circularArcSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            M.startHorizontalCircularArcSegment(t),
            M.addStartTag(t, s),
            M.addEndTag(t, i),
            M.addStartPoint(t, P.createVec2d(t, e.startPoint.x, e.startPoint.y)),
            M.addStartDirection(t, e.startDirection),
            M.addSegmentLength(t, e.segmentLength),
            M.addRadius(t, e.radius),
            M.addIsCcw(t, e.isCCW),
            M.endHorizontalCircularArcSegment(t)
          );
        })
      ),
      r = B.createClothoidalArcSegmentsVector(
        t,
        this.horizontalCurve.clothoidalArcSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            L.startHorizontalClothoidalArcSegment(t),
            L.addStartTag(t, s),
            L.addEndTag(t, i),
            L.addStartPoint(t, P.createVec2d(t, e.startPoint.x, e.startPoint.y)),
            L.addStartDirection(t, e.startDirection),
            L.addSegmentLength(t, e.segmentLength),
            L.addStartRadius(t, e.startRadius),
            L.addClothoidConstant(t, e.clothoidConstant),
            L.addIsCcw(t, e.isCCW),
            L.addIsEntry(t, e.isEntry),
            L.endHorizontalClothoidalArcSegment(t)
          );
        })
      ),
      n = B.createTransitionArcSegmentsVector(
        t,
        this.horizontalCurve.transitionArcSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            z.startHorizontalTransitionArcSegment(t),
            z.addStartTag(t, s),
            z.addEndTag(t, i),
            z.addStartPoint(t, P.createVec2d(t, e.startPoint.x, e.startPoint.y)),
            z.addStartDirection(t, e.startDirection),
            z.addSegmentLength(t, e.segmentLength),
            z.addStartRadius(t, e.startRadius),
            z.addEndRadius(t, e.endRadius),
            z.addIsStartRadiusCcw(t, e.isStartRadiusCCW),
            z.addIsEndRadiusCcw(t, e.isEndRadiusCCW),
            z.addType(t, e.type),
            z.endHorizontalTransitionArcSegment(t)
          );
        })
      );
    return (
      B.startHorizontalCurve(t),
      B.addStartAlongDistance(t, this.horizontalCurve.startAlongDistance),
      B.addSegmentTypes(t, e),
      B.addLineSegments(t, s),
      B.addCircularArcSegments(t, i),
      B.addClothoidalArcSegments(t, r),
      B.addTransitionArcSegments(t, n),
      B.endHorizontalCurve(t)
    );
  }
  generateVerticalCurve(t) {
    const e = q.createSegmentTypesVector(t, this.verticalCurve.segmentTypes),
      s = q.createLineSegmentsVector(
        t,
        this.verticalCurve.lineSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            R.startVerticalLineSegment(t),
            R.addStartTag(t, s),
            R.addEndTag(t, i),
            R.addStartDistAlong(t, e.startDistAlong),
            R.addHorizontalLength(t, e.horizontalLength),
            R.addStartHeight(t, e.startHeight),
            R.addStartGradient(t, e.startGradient),
            R.endVerticalLineSegment(t)
          );
        })
      ),
      i = q.createCircularArcSegmentsVector(
        t,
        this.verticalCurve.circularArcSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            D.startVerticalCircularArcSegment(t),
            D.addStartTag(t, s),
            D.addEndTag(t, i),
            D.addStartDistAlong(t, e.startDistAlong),
            D.addHorizontalLength(t, e.horizontalLength),
            D.addStartHeight(t, e.startHeight),
            D.addStartGradient(t, e.startGradient),
            D.addRadius(t, e.radius),
            D.addIsConvex(t, e.isConvex),
            D.endVerticalCircularArcSegment(t)
          );
        })
      ),
      r = q.createParabolicArcSegmentsVector(
        t,
        this.verticalCurve.parabolicArcSegments.map((e) => {
          const s = t.createString(e.startTag),
            i = t.createString(e.endTag);
          return (
            U.startVerticalParabolicArcSegment(t),
            U.addStartTag(t, s),
            U.addEndTag(t, i),
            U.addStartDistAlong(t, e.startDistAlong),
            U.addHorizontalLength(t, e.horizontalLength),
            U.addStartHeight(t, e.startHeight),
            U.addStartGradient(t, e.startGradient),
            U.addParabolaConstant(t, e.parabolaConstant),
            U.addIsConvex(t, e.isConvex),
            U.endVerticalParabolicArcSegment(t)
          );
        })
      );
    return (
      q.startVerticalCurve(t),
      q.addSegmentTypes(t, e),
      q.addLineSegments(t, s),
      q.addCircularArcSegments(t, i),
      q.addParabolicArcSegments(t, r),
      q.endVerticalCurve(t)
    );
  }
}
const Et = new y(new I(0, 0, 0), new I(0, 0, 0));
class kt extends Nt {
  leftUpXY;
  leftUpUV;
  rightDownXY;
  rightDownUV;
  IsInWorldUnits;
  get type() {
    return d.TexturedBillboard;
  }
  get boundingBox() {
    return Et;
  }
  generate(t) {
    return Mt.createTexturedBillboard(
      t,
      this.leftUpXY.x,
      this.leftUpXY.y,
      this.leftUpUV.x,
      this.leftUpUV.y,
      this.rightDownXY.x,
      this.rightDownXY.y,
      this.rightDownUV.x,
      this.rightDownUV.y,
      this.IsInWorldUnits
    );
  }
}
class Xt extends Nt {
  textStyleId;
  text;
  get type() {
    return d.BillboardText;
  }
  get boundingBox() {
    return Et;
  }
  generate(t) {
    const e = t.createString(this.text);
    return (Q.startBillboardText(t), Q.addTextStyleId(t, this.textStyleId), Q.addText(t, e), Q.endBillboardText(t));
  }
}
class Yt extends Nt {
  positions;
  normals;
  vertices;
  indices;
  get type() {
    return d.TriangleMesh;
  }
  get boundingBox() {
    const t = new y(this.positions[0].clone(), this.positions[0].clone());
    for (const e of this.positions) t.expandByPoint(e);
    return t;
  }
  generate(t) {
    (zt.startPositionsVector(t, this.positions.length),
      w(this.positions, (e) => {
        O.createVec3f(t, e.x, e.y, e.z);
      }));
    const e = t.endVector();
    (zt.startNormalsVector(t, this.normals.length),
      w(this.normals, (e) => {
        O.createVec3f(t, e.x, e.y, e.z);
      }));
    const s = t.endVector();
    (zt.startVerticesVector(t, this.vertices.length),
      w(this.vertices, (e) => {
        Vt.createIndexedVertex(t, e.positionIndex, e.normalIndex);
      }));
    const i = t.endVector(),
      r = zt.createIndicesVector(t, this.indices);
    return (
      zt.startTriangleMesh(t),
      zt.addPositions(t, e),
      zt.addNormals(t, s),
      zt.addVertices(t, i),
      zt.addIndices(t, r),
      zt.endTriangleMesh(t)
    );
  }
}
class Zt extends Nt {
  gridLineSegments;
  get type() {
    return d.GridLineContainer;
  }
  get boundingBox() {
    if (0 === this.gridLineSegments.length) return Et;
    const t = new I(1 / 0, 1 / 0, 1 / 0),
      e = new I(-1 / 0, -1 / 0, -1 / 0);
    for (const s of this.gridLineSegments)
      ((t.x = Math.min(t.x, s.start.x, s.end.x)),
        (t.y = Math.min(t.y, s.start.y, s.end.y)),
        (t.z = Math.min(t.z, s.start.z, s.end.z)),
        (e.x = Math.max(e.x, s.start.x, s.end.x)),
        (e.y = Math.max(e.y, s.start.y, s.end.y)),
        (e.z = Math.max(e.z, s.start.z, s.end.z)));
    return new y(t, e);
  }
  generate(t) {
    const e = this.gridLineSegments.map((e) => {
        const s = t.createString(e.axisTag);
        return (
          ft.startGridLineSegment(t),
          ft.addAxisTag(t, s),
          ft.addLineSegment(t, pt.createLine3d(t, e.start.x, e.start.y, e.start.z, e.end.x, e.end.y, e.end.z)),
          ft.endGridLineSegment(t)
        );
      }),
      s = gt.createGridLineSegmentsVector(t, e),
      i = gt.createGridArcsVector(t, []);
    return (
      gt.startGridLineContainer(t),
      gt.addGridLineSegments(t, s),
      gt.addGridArcs(t, i),
      gt.endGridLineContainer(t)
    );
  }
}
class $t extends Nt {
  positions;
  get type() {
    return d.GraphicsContainer;
  }
  get boundingBox() {
    const t = new y(this.positions[0].clone(), this.positions[0].clone());
    for (const e of this.positions) t.expandByPoint(e);
    return t;
  }
  generate(t) {
    (lt.startLineSegmentsVector(t, this.positions.length - 1),
      Array.from({ length: this.positions.length - 1 }).forEach((e, s) =>
        bt.createLine3f(
          t,
          this.positions[s].x,
          this.positions[s].y,
          this.positions[s].z,
          this.positions[s + 1].x,
          this.positions[s + 1].y,
          this.positions[s + 1].z
        )
      ));
    const e = t.endVector();
    lt.startArcsVector(t, 0);
    const s = t.endVector();
    return (lt.startGraphicsContainer(t), lt.addLineSegments(t, e), lt.addArcs(t, s), lt.endGraphicsContainer(t));
  }
}
class Kt {
  b = new T(1024);
  geometryDefinitions = [];
  geometryDefinitionsMap = new Map();
  instances = [];
  instancesMap = new Map();
  materials = [];
  textures = [];
  textStyles = [];
  stringIdentifiers = [];
  guidIdentifiers = [];
  propertySets = new V();
  constructor() {
    (Object.values(d).forEach((t) => {
      const e = t;
      isNaN(e) || this.geometryDefinitionsMap.set(e, []);
    }),
      Object.values(_).forEach((t) => {
        const e = t;
        isNaN(e) || this.instancesMap.set(e, []);
      }));
  }
  get definitionCount() {
    return this.geometryDefinitions.length;
  }
  addMaterial(t) {
    return (this.materials.push(Object.assign({ textureId: -1 }, t)), this.materials.length - 1);
  }
  addTexture(t) {
    return (this.textures.push(t), this.textures.length - 1);
  }
  addTextStyle(t) {
    return (this.textStyles.push(t), this.textStyles.length - 1);
  }
  addInstance(t, e, s, i) {
    if (t >= this.geometryDefinitions.length) throw new Error(`Definition ${t} does not exist.`);
    let r = _.None;
    if (i && 'string' == typeof i) {
      if (((r = _.String), this.stringIdentifiers.indexOf(i) >= 0))
        throw new Error(`String ID '${i}' has already been defined.`);
      this.stringIdentifiers.push(i);
    }
    if (i && 'UUID' === i.type) {
      if (((r = _.Guid), this.guidIdentifiers.find((t) => t.equals(i))))
        throw new Error(`GUID '${i.toString()}' has already been defined.`);
      this.guidIdentifiers.push(i);
    }
    return (
      this.instances.push({
        idIndex: this.instancesMap.get(r).length,
        idType: r,
        definitionId: t,
        materialId: e,
        globalPlacement: s,
      }),
      this.instancesMap.get(r).push(this.instances.length - 1),
      r === _.String || r === _.Guid ? i : this.instancesMap.get(r).length - 1
    );
  }
  addDefinition(t) {
    const e = this.geometryDefinitionsMap.get(t.type).length,
      s = this.geometryDefinitions.length;
    return ((t.index = e), this.geometryDefinitions.push(t), this.geometryDefinitionsMap.get(t.type).push(s), s);
  }
  addTriangleMeshDefinition(t, e, s, i) {
    const r = new Yt();
    return ((r.positions = t), (r.normals = e), (r.vertices = s), (r.indices = i), this.addDefinition(r));
  }
  addTriangleDefinition(t, e, s) {
    const i = new Yt();
    i.positions = [t, e, s];
    const r = e.clone().sub(t).cross(s.clone().sub(t)).normalize();
    return (
      (i.normals = [new I(r.x, r.y, r.z)]),
      (i.vertices = [
        { positionIndex: 0, normalIndex: 0 },
        { positionIndex: 1, normalIndex: 0 },
        { positionIndex: 2, normalIndex: 0 },
      ]),
      (i.indices = [0, 1, 2]),
      this.addDefinition(i)
    );
  }
  addBillboardDefinition(t = 64, e = 64, s = !1) {
    const i = new kt();
    return (
      (i.leftUpXY = new S(-t / 2, -e / 2)),
      (i.leftUpUV = new S(0, 1)),
      (i.rightDownXY = new S(t / 2, e / 2)),
      (i.rightDownUV = new S(1, 0)),
      (i.IsInWorldUnits = s),
      this.addDefinition(i)
    );
  }
  addBillboardTextDefinition(t, e) {
    const s = new Xt();
    return ((s.text = t), (s.textStyleId = e), this.addDefinition(s));
  }
  addGridLineContainerDefinition(t) {
    const e = new Zt();
    return ((e.gridLineSegments = t), this.addDefinition(e));
  }
  addAlignmentCurveDefinition(t, e, s) {
    const i = new Wt();
    return ((i.horizontalCurve = t), (i.verticalCurve = e), (i.name = s), this.addDefinition(i));
  }
  addGraphicsAlignmentDefinition(t) {
    const e = new $t();
    return ((e.positions = t), this.addDefinition(e));
  }
  addPropertySet(t) {
    this.propertySets.addPropertySet(t);
  }
  generate() {
    if (0 === this.instances.length) throw new Error('At least one valid instance needs to be defined.');
    const t = this.b;
    let e, s;
    {
      const s = {
        angleMeasures: jt.createAngleMeasuresVector(t, []),
        areaMeasures: jt.createAreaMeasuresVector(t, []),
        dateTimeValues: jt.createDateTimeValuesVector(t, []),
        definitions: jt.createDefinitionsVector(t, this.propertySets.generateDefinitions(t)),
        descriptions: jt.createDescriptionsVector(t, []),
        doubleValues: jt.createDoubleValuesVector(t, []),
        histories: null,
        lengthMeasures: jt.createLengthMeasuresVector(t, []),
        massMeasures: jt.createMassMeasuresVector(t, []),
        names: jt.createNamesVector(t, []),
        objectTypes: jt.createObjectTypesVector(t, []),
        owners: jt.createOwnersVector(t, []),
        productBindings: null,
        products: null,
        propertyNames: jt.createPropertyNamesVector(t, this.propertySets.generatePropertyNames(t)),
        propertySetBindings: jt.createPropertySetBindingsVector(t, this.propertySets.generatePropertySetBindings(t)),
        propertySetNames: jt.createPropertySetNamesVector(t, this.propertySets.generatePropertySetNames(t)),
        stringValues: jt.createStringValuesVector(t, this.propertySets.generateStringValues(t)),
        volumeMeasures: jt.createVolumeMeasuresVector(t, []),
      };
      (jt.startHistoriesVector(t, 0),
        (s.histories = t.endVector()),
        jt.startProductBindingsVector(t, 0),
        (s.productBindings = t.endVector()),
        jt.startProductsVector(t, 0),
        (s.products = t.endVector()),
        jt.startModelProperties(t),
        jt.addAngleMeasures(t, s.angleMeasures),
        jt.addAreaMeasures(t, s.areaMeasures),
        jt.addDateTimeValues(t, s.dateTimeValues),
        jt.addDefinitions(t, s.definitions),
        jt.addDescriptions(t, s.descriptions),
        jt.addDoubleValues(t, s.doubleValues),
        jt.addHistories(t, s.histories),
        jt.addLengthMeasures(t, s.lengthMeasures),
        jt.addMassMeasures(t, s.massMeasures),
        jt.addNames(t, s.names),
        jt.addObjectTypes(t, s.objectTypes),
        jt.addOwners(t, s.owners),
        jt.addProductBindings(t, s.productBindings),
        jt.addProducts(t, s.products),
        jt.addPropertyNames(t, s.propertyNames),
        jt.addPropertySetBindings(t, s.propertySetBindings),
        jt.addPropertySetNames(t, s.propertySetNames),
        jt.addStringValues(t, s.stringValues),
        jt.addVolumeMeasures(t, s.volumeMeasures),
        (e = jt.endModelProperties(t)));
    }
    {
      const e = {
        entities: null,
        hierarchies: null,
        guidIdentifiers: null,
        stringIdentifiers: Ot.createStringIdentifiersVector(
          t,
          this.stringIdentifiers.map((e) => t.createString(e))
        ),
        spatialHashIdentifiers: null,
        dwgHandleIdentifiers: Ot.createDwgHandleIdentifiersVector(t, []),
        entityClasses: Ot.createEntityClassesVector(t, [t.createString('Class')]),
      };
      (Ot.startHierarchiesVector(t, 0),
        (e.hierarchies = t.endVector()),
        Ot.startSpatialHashIdentifiersVector(t, 0),
        (e.spatialHashIdentifiers = t.endVector()),
        Ot.startEntitiesVector(t, this.instances.length),
        w(this.instances, (e, s) => {
          _t.createEntity(
            t,
            e.idType,
            e.idIndex,
            0,
            e.globalPlacement.x,
            e.globalPlacement.y,
            e.globalPlacement.z,
            1,
            0,
            0,
            0,
            1,
            0
          );
        }),
        (e.entities = t.endVector()),
        Ot.startGuidIdentifiersVector(t, this.guidIdentifiers.length),
        this.guidIdentifiers.forEach((t) => this.generateGuid(t)),
        (e.guidIdentifiers = t.endVector()),
        Ot.startModelEntities(t),
        Ot.addEntities(t, e.entities),
        Ot.addHierarchies(t, e.hierarchies),
        Ot.addGuidIdentifiers(t, e.guidIdentifiers),
        Ot.addStringIdentifiers(t, e.stringIdentifiers),
        Ot.addSpatialHashIdentifiers(t, e.spatialHashIdentifiers),
        Ot.addDwgHandleIdentifiers(t, e.dwgHandleIdentifiers),
        Ot.addEntityClasses(t, e.entityClasses),
        (s = Ot.endModelEntities(t)));
    }
    const i = this.generateModelGeometries(),
      r = Ht.createMapConversionsVector(t, []),
      n = Ht.createMetadataVector(t, []);
    (Ht.startModel(t),
      Ht.addEntities(t, s),
      Ht.addProperties(t, e),
      Ht.addMapConversions(t, r),
      Ht.addMetadata(t, n),
      Ht.addGeometry(t, i));
    const b = Ht.endModel(t);
    Ht.finishModelBuffer(t, b);
    return t.asUint8Array().slice().buffer;
  }
  generateModelGeometries() {
    const t = this.b,
      e = {
        alignmentCurves: Dt.createAlignmentCurvesVector(t, this.generateGeometries(d.AlignmentCurve)),
        billboards: Dt.createBillboardsVector(t, []),
        billboardTexts: Dt.createBillboardTextsVector(t, this.generateGeometries(d.BillboardText)),
        bolts: Dt.createBoltsVector(t, []),
        bReps: Dt.createBRepsVector(t, []),
        bRepWithNormals: Dt.createBRepWithNormalsVector(t, []),
        bRepWithUVs: Dt.createBRepWithUvsVector(t, []),
        coordinateGeometryPoints: Dt.createCoordinateGeometryPointsVector(t, []),
        definitions: null,
        graphicsContainers: Dt.createGraphicsContainersVector(t, this.generateGeometries(d.GraphicsContainer)),
        gridLineContainers: Dt.createGridLineContainersVector(t, this.generateGeometries(d.GridLineContainer)),
        instances: null,
        layers: null,
        localPlacements: null,
        surfaceMaterials: null,
        sweptDiskSolids: Dt.createSweptDiskSolidsVector(t, []),
        textStyles: null,
        texturedBillboards: this.generateTexturedBillboards(),
        texturedTriangleMeshes: Dt.createTexturedTriangleMeshesVector(t, []),
        texturedTriangleMeshes8: Dt.createTexturedTriangleMeshes8Vector(t, []),
        textures: null,
        triangleMeshes: Dt.createTriangleMeshesVector(t, this.generateGeometries(d.TriangleMesh)),
        triangleMeshes8: Dt.createTriangleMeshes8Vector(t, []),
      };
    (Dt.startLocalPlacementsVector(t, 1),
      dt.createPlacement3(t, 0, 0, 0, 1, 0, 0, 0, 1, 0),
      (e.localPlacements = t.endVector()),
      Dt.startSurfaceMaterialsVector(t, this.materials.length),
      w(this.materials, (e, s) => {
        const i = (t) => (void 0 !== t ? 255 * t : 255),
          r = (t, e) => (void 0 !== t ? i(t[e]) : 255);
        xt.createSurfaceMaterial(
          t,
          r(e.color, 'r'),
          r(e.color, 'g'),
          r(e.color, 'b'),
          i(e.opacity),
          e.textureId,
          h.Double,
          c.Normal,
          0,
          0
        );
      }),
      (e.surfaceMaterials = t.endVector()));
    {
      const s = t.createString('Layer');
      e.layers = Dt.createLayersVector(t, [s]);
    }
    (Dt.startInstancesVector(t, this.instances.length),
      w(this.instances, (e, s) => {
        ct.createGeometryInstance(t, 0, s, e.definitionId, e.materialId, 0);
      }),
      (e.instances = t.endVector()),
      Dt.startDefinitionsVector(t, this.definitionCount),
      w(this.geometryDefinitions, (e, s) => {
        const i = e.boundingBox;
        ht.createGeometryDefinition(t, e.type, e.index, i.min.x, i.min.y, i.min.z, i.max.x, i.max.y, i.max.z);
      }),
      (e.definitions = t.endVector()));
    {
      const s = this.textStyles.map((e) => t.createString(e.font || '')),
        i = this.textStyles.map(
          (e, i) => (
            Tt.startTextStyle(t),
            Tt.addFont(t, s[i]),
            Tt.addSize(t, e.size || 0),
            Tt.addOptions(t, e.attenuated ? 1 : 0),
            Tt.addVerticalAlign(t, e.verticalAlign || 0),
            Tt.addHorizontalAlign(t, e.horizontalAlign || 0),
            Tt.addRotationAngle(t, 0),
            Tt.addLayout(t, b.LeftToRight),
            Tt.addAlignment(t, e.alignment || o.LeftTop),
            Tt.addMaxAutoScale(t, 0),
            Tt.addVerticalDistanceToObject(t, 0),
            Tt.endTextStyle(t)
          )
        );
      e.textStyles = Dt.createTextStylesVector(t, i);
    }
    {
      const s = [];
      (this.textures.forEach((e, i) => {
        const r = Pt.createBytesVector(t, e.bytes);
        (Pt.startTexture(t), Pt.addType(t, e.type), Pt.addBytes(t, r), s.push(Pt.endTexture(t)));
      }),
        (e.textures = Dt.createTexturesVector(t, s)));
    }
    return (
      Dt.startModelGeometry(t),
      Dt.addAlignmentCurves(t, e.alignmentCurves),
      Dt.addBillboards(t, e.billboards),
      Dt.addBillboardTexts(t, e.billboardTexts),
      Dt.addBolts(t, e.bolts),
      Dt.addBReps(t, e.bReps),
      Dt.addBRepWithNormals(t, e.bRepWithNormals),
      Dt.addBRepWithUvs(t, e.bRepWithUVs),
      Dt.addCoordinateGeometryPoints(t, e.coordinateGeometryPoints),
      Dt.addDefinitions(t, e.definitions),
      Dt.addGraphicsContainers(t, e.graphicsContainers),
      Dt.addGridLineContainers(t, e.gridLineContainers),
      Dt.addInstances(t, e.instances),
      Dt.addLayers(t, e.layers),
      Dt.addLocalPlacements(t, e.localPlacements),
      Dt.addSurfaceMaterials(t, e.surfaceMaterials),
      Dt.addSweptDiskSolids(t, e.sweptDiskSolids),
      Dt.addTextStyles(t, e.textStyles),
      Dt.addTexturedBillboards(t, e.texturedBillboards),
      Dt.addTexturedTriangleMeshes(t, e.texturedTriangleMeshes),
      Dt.addTexturedTriangleMeshes8(t, e.texturedTriangleMeshes8),
      Dt.addTextures(t, e.textures),
      Dt.addTriangleMeshes(t, e.triangleMeshes),
      Dt.addTriangleMeshes8(t, e.triangleMeshes8),
      Dt.endModelGeometry(t)
    );
  }
  generateGeometries(t) {
    return this.geometryDefinitionsMap.get(t).map((t) => this.geometryDefinitions[t].generate(this.b));
  }
  generateTexturedBillboards() {
    const t = this.b,
      e = this.geometryDefinitionsMap.get(d.TexturedBillboard);
    return (
      Dt.startTexturedBillboardsVector(t, e.length),
      w(e, (e) => {
        this.geometryDefinitions[e].generate(t);
      }),
      t.endVector()
    );
  }
  generateGuid(t) {
    const e = this.b;
    return Ft.createGuid(
      e,
      (t.data[3] << 24) | (t.data[2] << 16) | (t.data[1] << 8) | t.data[0],
      (t.data[5] << 8) | t.data[4],
      (t.data[7] << 8) | t.data[6],
      t.data[8],
      t.data[9],
      t.data[10],
      t.data[11],
      t.data[12],
      t.data[13],
      t.data[14],
      t.data[15]
    );
  }
}
export { Kt as TrimbimGenerator };
//# sourceMappingURL=TrimbimGenerator.js.map
