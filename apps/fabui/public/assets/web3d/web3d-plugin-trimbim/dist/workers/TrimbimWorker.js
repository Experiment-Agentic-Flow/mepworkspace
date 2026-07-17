var Worker = (function (t) {
  'use strict';
  class e {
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
  class s {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    min(t) {
      return (t || new e()).__init(this.bb_pos, this.bb);
    }
    max(t) {
      return (t || new e()).__init(this.bb_pos + 12, this.bb);
    }
    static sizeOf() {
      return 24;
    }
    static createAABB3f(t, e, s, i, r, n, o) {
      return (
        t.prep(4, 24),
        t.prep(4, 12),
        t.writeFloat32(o),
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
  const i = new Int32Array(2),
    r = new Float32Array(i.buffer),
    n = new Float64Array(i.buffer),
    o = 1 === new Uint16Array(new Uint8Array([1, 0]).buffer)[0];
  var a, h, c, l, d, b, u, p, _, g, f, y, m, x, w, S, v, I;
  !(function (t) {
    ((t[(t.UTF8_BYTES = 1)] = 'UTF8_BYTES'), (t[(t.UTF16_STRING = 2)] = 'UTF16_STRING'));
  })(a || (a = {}));
  class M {
    constructor(t) {
      ((this.bytes_ = t), (this.position_ = 0), (this.text_decoder_ = new TextDecoder()));
    }
    static allocate(t) {
      return new M(new Uint8Array(t));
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
    readFloat32(t) {
      return ((i[0] = this.readInt32(t)), r[0]);
    }
    readFloat64(t) {
      return ((i[o ? 0 : 1] = this.readInt32(t)), (i[o ? 1 : 0] = this.readInt32(t + 4)), n[0]);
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
    writeFloat32(t, e) {
      ((r[0] = e), this.writeInt32(t, i[0]));
    }
    writeFloat64(t, e) {
      ((n[0] = e), this.writeInt32(t, i[o ? 0 : 1]), this.writeInt32(t + 4, i[o ? 1 : 0]));
    }
    getBufferIdentifier() {
      if (this.bytes_.length < this.position_ + 4 + 4)
        throw new Error('FlatBuffers: ByteBuffer is too short to contain an identifier.');
      let t = '';
      for (let e = 0; e < 4; e++) t += String.fromCharCode(this.readInt8(this.position_ + 4 + e));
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
      t += 4;
      const i = this.bytes_.subarray(t, t + s);
      return e === a.UTF8_BYTES ? i : this.text_decoder_.decode(i);
    }
    __union_with_string(t, e) {
      return 'string' == typeof t ? this.__string(e) : this.__union(t, e);
    }
    __indirect(t) {
      return t + this.readInt32(t);
    }
    __vector(t) {
      return t + this.readInt32(t) + 4;
    }
    __vector_len(t) {
      return this.readInt32(t + this.readInt32(t));
    }
    __has_identifier(t) {
      if (4 != t.length) throw new Error('FlatBuffers: file identifier must be length 4');
      for (let e = 0; e < 4; e++) if (t.charCodeAt(e) != this.readInt8(this.position() + 4 + e)) return !1;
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
  class F {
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
  class L {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsHorizontalCircularArcSegment(t, e) {
      return (e || new L()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsHorizontalCircularArcSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new L()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return e ? (t || new F()).__init(this.bb_pos + e, this.bb) : null;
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
  class z {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsHorizontalClothoidalArcSegment(t, e) {
      return (e || new z()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsHorizontalClothoidalArcSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new z()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return e ? (t || new F()).__init(this.bb_pos + e, this.bb) : null;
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
  class A {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsHorizontalLineSegment(t, e) {
      return (e || new A()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsHorizontalLineSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new A()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return e ? (t || new F()).__init(this.bb_pos + e, this.bb) : null;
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
  !(function (t) {
    ((t[(t.Invalid = 0)] = 'Invalid'),
      (t[(t.BiquadraticParabola = 1)] = 'BiquadraticParabola'),
      (t[(t.BlossCurve = 2)] = 'BlossCurve'),
      (t[(t.ClothoidCurve = 3)] = 'ClothoidCurve'),
      (t[(t.CosineCurve = 4)] = 'CosineCurve'),
      (t[(t.CubicParabola = 5)] = 'CubicParabola'),
      (t[(t.SineCurve = 6)] = 'SineCurve'));
  })(h || (h = {}));
  class T {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsHorizontalTransitionArcSegment(t, e) {
      return (e || new T()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsHorizontalTransitionArcSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new T()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return e ? (t || new F()).__init(this.bb_pos + e, this.bb) : null;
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
      return t ? this.bb.readInt8(this.bb_pos + t) : h.Invalid;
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
      t.addFieldInt8(9, e, h.Invalid);
    }
    static endHorizontalTransitionArcSegment(t) {
      const e = t.endObject();
      return (t.requiredField(e, 4), t.requiredField(e, 6), e);
    }
  }
  class V {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsHorizontalCurve(t, e) {
      return (e || new V()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsHorizontalCurve(t, e) {
      return (t.setPosition(t.position() + 4), (e || new V()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return s ? (e || new A()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    lineSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    circularArcSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new L()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    circularArcSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 10);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    clothoidalArcSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 12);
      return s ? (e || new z()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    clothoidalArcSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 12);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    transitionArcSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 14);
      return s ? (e || new T()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
    static createHorizontalCurve(t, e, s, i, r, n, o) {
      return (
        V.startHorizontalCurve(t),
        V.addStartAlongDistance(t, e),
        V.addSegmentTypes(t, s),
        V.addLineSegments(t, i),
        V.addCircularArcSegments(t, r),
        V.addClothoidalArcSegments(t, n),
        V.addTransitionArcSegments(t, o),
        V.endHorizontalCurve(t)
      );
    }
  }
  class B {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsVerticalCircularArcSegment(t, e) {
      return (e || new B()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsVerticalCircularArcSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new B()).__init(t.readInt32(t.position()) + t.position(), t));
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
    static createVerticalCircularArcSegment(t, e, s, i, r, n, o, a, h) {
      return (
        B.startVerticalCircularArcSegment(t),
        B.addStartTag(t, e),
        B.addEndTag(t, s),
        B.addStartDistAlong(t, i),
        B.addHorizontalLength(t, r),
        B.addStartHeight(t, n),
        B.addStartGradient(t, o),
        B.addRadius(t, a),
        B.addIsConvex(t, h),
        B.endVerticalCircularArcSegment(t)
      );
    }
  }
  class P {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsVerticalLineSegment(t, e) {
      return (e || new P()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsVerticalLineSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new P()).__init(t.readInt32(t.position()) + t.position(), t));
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
    static createVerticalLineSegment(t, e, s, i, r, n, o) {
      return (
        P.startVerticalLineSegment(t),
        P.addStartTag(t, e),
        P.addEndTag(t, s),
        P.addStartDistAlong(t, i),
        P.addHorizontalLength(t, r),
        P.addStartHeight(t, n),
        P.addStartGradient(t, o),
        P.endVerticalLineSegment(t)
      );
    }
  }
  class C {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsVerticalParabolicArcSegment(t, e) {
      return (e || new C()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsVerticalParabolicArcSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new C()).__init(t.readInt32(t.position()) + t.position(), t));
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
    static createVerticalParabolicArcSegment(t, e, s, i, r, n, o, a, h) {
      return (
        C.startVerticalParabolicArcSegment(t),
        C.addStartTag(t, e),
        C.addEndTag(t, s),
        C.addStartDistAlong(t, i),
        C.addHorizontalLength(t, r),
        C.addStartHeight(t, n),
        C.addStartGradient(t, o),
        C.addParabolaConstant(t, a),
        C.addIsConvex(t, h),
        C.endVerticalParabolicArcSegment(t)
      );
    }
  }
  class O {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsVerticalCurve(t, e) {
      return (e || new O()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsVerticalCurve(t, e) {
      return (t.setPosition(t.position() + 4), (e || new O()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return s ? (e || new P()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    lineSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    circularArcSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new B()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    circularArcSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    parabolicArcSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new C()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
        O.startVerticalCurve(t),
        O.addSegmentTypes(t, e),
        O.addLineSegments(t, s),
        O.addCircularArcSegments(t, i),
        O.addParabolicArcSegments(t, r),
        O.endVerticalCurve(t)
      );
    }
  }
  class k {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsAlignmentCurve(t, e) {
      return (e || new k()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsAlignmentCurve(t, e) {
      return (t.setPosition(t.position() + 4), (e || new k()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    horizontalCurve(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? (t || new V()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
    }
    verticalCurve(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? (t || new O()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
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
  }
  !(function (t) {
    ((t[(t.Invalid = 0)] = 'Invalid'),
      (t[(t.LeftTop = 1)] = 'LeftTop'),
      (t[(t.LeftCenter = 2)] = 'LeftCenter'),
      (t[(t.LeftBottom = 3)] = 'LeftBottom'),
      (t[(t.CenterTop = 4)] = 'CenterTop'),
      (t[(t.CenterCenter = 5)] = 'CenterCenter'),
      (t[(t.CenterBottom = 6)] = 'CenterBottom'),
      (t[(t.RightTop = 7)] = 'RightTop'),
      (t[(t.RightCenter = 8)] = 'RightCenter'),
      (t[(t.RightBottom = 9)] = 'RightBottom'),
      (t[(t.LeftBaseLine = 10)] = 'LeftBaseLine'),
      (t[(t.CenterBaseLine = 11)] = 'CenterBaseLine'),
      (t[(t.RightBaseLine = 12)] = 'RightBaseLine'),
      (t[(t.LeftBottomBaseLine = 13)] = 'LeftBottomBaseLine'),
      (t[(t.CenterBottomBaseLine = 14)] = 'CenterBottomBaseLine'),
      (t[(t.RightBottomBaseLine = 15)] = 'RightBottomBaseLine'));
  })(c || (c = {}));
  class D {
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
  class E {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    center(t) {
      return (t || new D()).__init(this.bb_pos, this.bb);
    }
    axis(t) {
      return (t || new D()).__init(this.bb_pos + 24, this.bb);
    }
    refDirection(t) {
      return (t || new D()).__init(this.bb_pos + 48, this.bb);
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
    static createArc3d(t, e, s, i, r, n, o, a, h, c, l, d) {
      return (
        t.prep(8, 88),
        t.writeFloat64(d),
        t.writeFloat64(l),
        t.prep(8, 24),
        t.writeFloat64(c),
        t.writeFloat64(h),
        t.writeFloat64(a),
        t.prep(8, 24),
        t.writeFloat64(o),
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
  class R {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    center(t) {
      return (t || new e()).__init(this.bb_pos, this.bb);
    }
    axis(t) {
      return (t || new e()).__init(this.bb_pos + 12, this.bb);
    }
    refDirection(t) {
      return (t || new e()).__init(this.bb_pos + 24, this.bb);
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
    static createArc3f(t, e, s, i, r, n, o, a, h, c, l, d) {
      return (
        t.prep(4, 44),
        t.writeFloat32(d),
        t.writeFloat32(l),
        t.prep(4, 12),
        t.writeFloat32(c),
        t.writeFloat32(h),
        t.writeFloat32(a),
        t.prep(4, 12),
        t.writeFloat32(o),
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
  class G {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsInnerWire(t, e) {
      return (e || new G()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsInnerWire(t, e) {
      return (t.setPosition(t.position() + 4), (e || new G()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return (G.startInnerWire(t), G.addOuterWire(t, e), G.addVertexIndices(t, s), G.endInnerWire(t));
    }
  }
  class U {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsOuterWire(t, e) {
      return (e || new U()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsOuterWire(t, e) {
      return (t.setPosition(t.position() + 4), (e || new U()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return (U.startOuterWire(t), U.addVertexIndices(t, e), U.endOuterWire(t));
    }
  }
  class q {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsBRep(t, e) {
      return (e || new q()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBRep(t, e) {
      return (t.setPosition(t.position() + 4), (e || new q()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    outerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new U()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    outerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    innerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new G()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    innerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, s) {
      const i = this.bb.__offset(this.bb_pos, 8);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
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
      return (q.startBRep(t), q.addOuterWires(t, e), q.addInnerWires(t, s), q.addVertices(t, i), q.endBRep(t));
    }
  }
  class N {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    position(t) {
      return (t || new e()).__init(this.bb_pos, this.bb);
    }
    normal(t) {
      return (t || new e()).__init(this.bb_pos + 12, this.bb);
    }
    static sizeOf() {
      return 24;
    }
    static createPositionNormal(t, e, s, i, r, n, o) {
      return (
        t.prep(4, 24),
        t.prep(4, 12),
        t.writeFloat32(o),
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
    static getRootAsBRepWithNormal(t, e) {
      return (e || new W()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBRepWithNormal(t, e) {
      return (t.setPosition(t.position() + 4), (e || new W()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    outerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new U()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    outerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    innerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new G()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    innerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new N()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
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
        W.startBRepWithNormal(t),
        W.addOuterWires(t, e),
        W.addInnerWires(t, s),
        W.addVertices(t, i),
        W.endBRepWithNormal(t)
      );
    }
  }
  class j {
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
  class H {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    position(t) {
      return (t || new e()).__init(this.bb_pos, this.bb);
    }
    uv(t) {
      return (t || new j()).__init(this.bb_pos + 12, this.bb);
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
  class Z {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsBRepWithUV(t, e) {
      return (e || new Z()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBRepWithUV(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Z()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    outerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new U()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    outerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    innerWires(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new G()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    innerWiresLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new H()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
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
        Z.startBRepWithUV(t),
        Z.addOuterWires(t, e),
        Z.addInnerWires(t, s),
        Z.addVertices(t, i),
        Z.endBRepWithUV(t)
      );
    }
  }
  class Q {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsBillboard(t, e) {
      return (e || new Q()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBillboard(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Q()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    static startBillboard(t) {
      t.startObject(0);
    }
    static endBillboard(t) {
      return t.endObject();
    }
    static createBillboard(t) {
      return (Q.startBillboard(t), Q.endBillboard(t));
    }
  }
  class X {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsBillboardText(t, e) {
      return (e || new X()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBillboardText(t, e) {
      return (t.setPosition(t.position() + 4), (e || new X()).__init(t.readInt32(t.position()) + t.position(), t));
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
    static createBillboardText(t, e, s) {
      return (X.startBillboardText(t), X.addTextStyleId(t, e), X.addText(t, s), X.endBillboardText(t));
    }
  }
  class Y {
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
  class $ {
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
  class J {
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
  class K {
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
  class tt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsBolt(t, e) {
      return (e || new tt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsBolt(t, e) {
      return (t.setPosition(t.position() + 4), (e || new tt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    top(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? (t || new Y()).__init(this.bb_pos + e, this.bb) : null;
    }
    washers(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new K()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
    }
    washersLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    nuts(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new J()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
    }
    nutsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    holes(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new $()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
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
      return (
        tt.startBolt(t),
        tt.addTop(t, e),
        tt.addWashers(t, s),
        tt.addNuts(t, i),
        tt.addHoles(t, r),
        tt.endBolt(t)
      );
    }
  }
  !(function (t) {
    ((t[(t.None = 0)] = 'None'),
      (t[(t.Normal = 1)] = 'Normal'),
      (t[(t.Round = 2)] = 'Round'),
      (t[(t.Countersunk = 3)] = 'Countersunk'),
      (t[(t.Stud = 4)] = 'Stud'));
  })(l || (l = {}));
  class et {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsCoordinateGeometryPoint(t, e) {
      return (e || new et()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsCoordinateGeometryPoint(t, e) {
      return (t.setPosition(t.position() + 4), (e || new et()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return (
        et.startCoordinateGeometryPoint(t),
        et.addName(t, e),
        et.addSymbol(t, s),
        et.endCoordinateGeometryPoint(t)
      );
    }
  }
  class st {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    start(t) {
      return (t || new e()).__init(this.bb_pos, this.bb);
    }
    end(t) {
      return (t || new e()).__init(this.bb_pos + 12, this.bb);
    }
    static sizeOf() {
      return 24;
    }
    static createLine3f(t, e, s, i, r, n, o) {
      return (
        t.prep(4, 24),
        t.prep(4, 12),
        t.writeFloat32(o),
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
  class it {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsPolyline3f(t, e) {
      return (e || new it()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsPolyline3f(t, e) {
      return (t.setPosition(t.position() + 4), (e || new it()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    points(t, s) {
      const i = this.bb.__offset(this.bb_pos, 4);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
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
      return (it.startPolyline3f(t), it.addPoints(t, e), it.endPolyline3f(t));
    }
  }
  class rt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsDirectrix(t, e) {
      return (e || new rt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsDirectrix(t, e) {
      return (t.setPosition(t.position() + 4), (e || new rt()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return s ? (e || new st()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
    }
    lineSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    polyLines(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new it()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    polyLinesLength() {
      const t = this.bb.__offset(this.bb_pos, 10);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    arcs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 12);
      return s ? (e || new R()).__init(this.bb.__vector(this.bb_pos + s) + 44 * t, this.bb) : null;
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
        rt.startDirectrix(t),
        rt.addTypes(t, e),
        rt.addIndexes(t, s),
        rt.addLineSegments(t, i),
        rt.addPolyLines(t, r),
        rt.addArcs(t, n),
        rt.endDirectrix(t)
      );
    }
  }
  class nt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    origin(t) {
      return (t || new D()).__init(this.bb_pos, this.bb);
    }
    xAxis(t) {
      return (t || new e()).__init(this.bb_pos + 24, this.bb);
    }
    yAxis(t) {
      return (t || new e()).__init(this.bb_pos + 36, this.bb);
    }
    static sizeOf() {
      return 48;
    }
    static createPlacement3(t, e, s, i, r, n, o, a, h, c) {
      return (
        t.prep(8, 48),
        t.prep(4, 12),
        t.writeFloat32(c),
        t.writeFloat32(h),
        t.writeFloat32(a),
        t.prep(4, 12),
        t.writeFloat32(o),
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
  class ot {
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
      return (t || new nt()).__init(this.bb_pos + 16, this.bb);
    }
    static sizeOf() {
      return 64;
    }
    static createEntity(t, e, s, i, r, n, o, a, h, c, l, d, b) {
      return (
        t.prep(8, 64),
        t.prep(8, 48),
        t.prep(4, 12),
        t.writeFloat32(b),
        t.writeFloat32(d),
        t.writeFloat32(l),
        t.prep(4, 12),
        t.writeFloat32(c),
        t.writeFloat32(h),
        t.writeFloat32(a),
        t.prep(8, 24),
        t.writeFloat64(o),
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
  class at {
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
      return (t || new s()).__init(this.bb_pos + 8, this.bb);
    }
    static sizeOf() {
      return 32;
    }
    static createGeometryDefinition(t, e, s, i, r, n, o, a, h) {
      return (
        t.prep(4, 32),
        t.prep(4, 24),
        t.prep(4, 12),
        t.writeFloat32(h),
        t.writeFloat32(a),
        t.writeFloat32(o),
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
  }
  class ht {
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
  !(function (t) {
    ((t[(t.None = 0)] = 'None'),
      (t[(t.BRep = 1)] = 'BRep'),
      (t[(t.TriangleMesh = 2)] = 'TriangleMesh'),
      (t[(t.TriangleMesh8 = 3)] = 'TriangleMesh8'),
      (t[(t.SweptDiskSolid = 4)] = 'SweptDiskSolid'),
      (t[(t.GraphicsContainer = 5)] = 'GraphicsContainer'),
      (t[(t.BRepWithUV = 6)] = 'BRepWithUV'),
      (t[(t.BRepWithNormals = 7)] = 'BRepWithNormals'),
      (t[(t.AlignmentCurve = 8)] = 'AlignmentCurve'),
      (t[(t.GridLineContainer = 9)] = 'GridLineContainer'),
      (t[(t.TexturedTriangleMesh = 10)] = 'TexturedTriangleMesh'),
      (t[(t.TexturedTriangleMesh8 = 11)] = 'TexturedTriangleMesh8'),
      (t[(t.CoordinateGeometryPoint = 12)] = 'CoordinateGeometryPoint'),
      (t[(t.BillboardText = 13)] = 'BillboardText'),
      (t[(t.Billboard = 14)] = 'Billboard'),
      (t[(t.TexturedBillboard = 15)] = 'TexturedBillboard'),
      (t[(t.Bolt = 16)] = 'Bolt'));
  })(d || (d = {}));
  class ct {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsGraphicsContainer(t, e) {
      return (e || new ct()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsGraphicsContainer(t, e) {
      return (t.setPosition(t.position() + 4), (e || new ct()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    lineSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new st()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
    }
    lineSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    arcs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new R()).__init(this.bb.__vector(this.bb_pos + s) + 44 * t, this.bb) : null;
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
      return (ct.startGraphicsContainer(t), ct.addLineSegments(t, e), ct.addArcs(t, s), ct.endGraphicsContainer(t));
    }
  }
  class lt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsGridArc(t, e) {
      return (e || new lt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsGridArc(t, e) {
      return (t.setPosition(t.position() + 4), (e || new lt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    axisTag(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? this.bb.__string(this.bb_pos + e, t) : null;
    }
    arc(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? (t || new E()).__init(this.bb_pos + e, this.bb) : null;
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
  class dt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    start(t) {
      return (t || new D()).__init(this.bb_pos, this.bb);
    }
    end(t) {
      return (t || new D()).__init(this.bb_pos + 24, this.bb);
    }
    static sizeOf() {
      return 48;
    }
    static createLine3d(t, e, s, i, r, n, o) {
      return (
        t.prep(8, 48),
        t.prep(8, 24),
        t.writeFloat64(o),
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
  class bt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsGridLineSegment(t, e) {
      return (e || new bt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsGridLineSegment(t, e) {
      return (t.setPosition(t.position() + 4), (e || new bt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    axisTag(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? this.bb.__string(this.bb_pos + e, t) : null;
    }
    lineSegment(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? (t || new dt()).__init(this.bb_pos + e, this.bb) : null;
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
  class ut {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsGridLineContainer(t, e) {
      return (e || new ut()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsGridLineContainer(t, e) {
      return (t.setPosition(t.position() + 4), (e || new ut()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    gridLineSegments(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new bt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    gridLineSegmentsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    gridArcs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new lt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
    static createGridLineContainer(t, e, s) {
      return (
        ut.startGridLineContainer(t),
        ut.addGridLineSegments(t, e),
        ut.addGridArcs(t, s),
        ut.endGridLineContainer(t)
      );
    }
  }
  class pt {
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
    static createGuid(t, e, s, i, r, n, o, a, h, c, l, d) {
      return (
        t.prep(4, 16),
        t.writeInt8(d),
        t.writeInt8(l),
        t.writeInt8(c),
        t.writeInt8(h),
        t.writeInt8(a),
        t.writeInt8(o),
        t.writeInt8(n),
        t.writeInt8(r),
        t.writeInt16(i),
        t.writeInt16(s),
        t.writeInt32(e),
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
  !(function (t) {
    ((t[(t.Unknown = 0)] = 'Unknown'),
      (t[(t.SpatialHierarchy = 1)] = 'SpatialHierarchy'),
      (t[(t.SpatialContainment = 2)] = 'SpatialContainment'),
      (t[(t.Containment = 3)] = 'Containment'),
      (t[(t.ElementAssembly = 4)] = 'ElementAssembly'),
      (t[(t.Group = 5)] = 'Group'),
      (t[(t.System = 6)] = 'System'),
      (t[(t.Zone = 7)] = 'Zone'),
      (t[(t.VoidsElement = 8)] = 'VoidsElement'),
      (t[(t.FillsElement = 9)] = 'FillsElement'),
      (t[(t.ConnectsPortToElement = 10)] = 'ConnectsPortToElement'),
      (t[(t.ConnectsPorts = 11)] = 'ConnectsPorts'),
      (t[(t.ServicesBuildings = 12)] = 'ServicesBuildings'),
      (t[(t.Positions = 13)] = 'Positions'));
  })(b || (b = {}));
  class gt {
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
  (!(function (t) {
    ((t[(t.Invalid = 0)] = 'Invalid'),
      (t[(t.LineSegment = 1)] = 'LineSegment'),
      (t[(t.CircularArcSegment = 2)] = 'CircularArcSegment'),
      (t[(t.ClothoidalArcSegment = 3)] = 'ClothoidalArcSegment'),
      (t[(t.TransientCurveSegment = 4)] = 'TransientCurveSegment'));
  })(u || (u = {})),
    (function (t) {
      ((t[(t.Guid = 0)] = 'Guid'),
        (t[(t.String = 1)] = 'String'),
        (t[(t.SpatialHash = 2)] = 'SpatialHash'),
        (t[(t.DwgHandle = 3)] = 'DwgHandle'),
        (t[(t.None = 4)] = 'None'));
    })(p || (p = {})));
  class ft {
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
  class yt {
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
  (!(function (t) {
    ((t[(t.Invalid = 0)] = 'Invalid'),
      (t[(t.LeftToRight = 1)] = 'LeftToRight'),
      (t[(t.RightToLeft = 2)] = 'RightToLeft'),
      (t[(t.Vertical = 3)] = 'Vertical'));
  })(_ || (_ = {})),
    (function (t) {
      ((t[(t.Normal = 0)] = 'Normal'),
        (t[(t.Border = 1)] = 'Border'),
        (t[(t.Center = 2)] = 'Center'),
        (t[(t.DashDot = 3)] = 'DashDot'),
        (t[(t.Dashed = 4)] = 'Dashed'),
        (t[(t.Divide = 5)] = 'Divide'),
        (t[(t.Dot = 6)] = 'Dot'),
        (t[(t.Hidden = 7)] = 'Hidden'),
        (t[(t.ISO02W100 = 8)] = 'ISO02W100'),
        (t[(t.ISO03W100 = 9)] = 'ISO03W100'),
        (t[(t.ISO04W100 = 10)] = 'ISO04W100'),
        (t[(t.ISO05W100 = 11)] = 'ISO05W100'),
        (t[(t.ISO06W100 = 12)] = 'ISO06W100'),
        (t[(t.ISO07W100 = 13)] = 'ISO07W100'),
        (t[(t.ISO08W100 = 14)] = 'ISO08W100'),
        (t[(t.ISO09W100 = 15)] = 'ISO09W100'),
        (t[(t.ISO10W100 = 16)] = 'ISO10W100'),
        (t[(t.ISO11W100 = 17)] = 'ISO11W100'),
        (t[(t.ISO12W100 = 18)] = 'ISO12W100'),
        (t[(t.ISO13W100 = 19)] = 'ISO13W100'),
        (t[(t.ISO14W100 = 20)] = 'ISO14W100'),
        (t[(t.ISO15W100 = 21)] = 'ISO15W100'));
    })(g || (g = {})),
    (function (t) {
      ((t[(t.False = 0)] = 'False'), (t[(t.True = 1)] = 'True'), (t[(t.Unknown = 2)] = 'Unknown'));
    })(f || (f = {})));
  class mt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsMapConversion(t, e) {
      return (e || new mt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsMapConversion(t, e) {
      return (t.setPosition(t.position() + 4), (e || new mt()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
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
  class xt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsMetadataEntry(t, e) {
      return (e || new xt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsMetadataEntry(t, e) {
      return (t.setPosition(t.position() + 4), (e || new xt()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return (xt.startMetadataEntry(t), xt.addKey(t, e), xt.addValue(t, s), xt.endMetadataEntry(t));
    }
  }
  class wt {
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
    static createSpatialHash(t, e, s, i, r, n, o, a, h, c, l, d) {
      return (
        t.prep(8, 88),
        t.writeFloat64(d),
        t.writeFloat64(l),
        t.writeFloat64(c),
        t.writeFloat64(h),
        t.writeFloat64(a),
        t.writeFloat64(o),
        t.writeFloat64(n),
        t.writeFloat64(r),
        t.writeFloat64(i),
        t.writeFloat64(s),
        t.writeFloat64(e),
        t.offset()
      );
    }
  }
  class St {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsModelEntities(t, e) {
      return (e || new St()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsModelEntities(t, e) {
      return (t.setPosition(t.position() + 4), (e || new St()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    entities(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new ot()).__init(this.bb.__vector(this.bb_pos + s) + 64 * t, this.bb) : null;
    }
    entitiesLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    hierarchies(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new _t()).__init(this.bb.__vector(this.bb_pos + s) + 12 * t, this.bb) : null;
    }
    hierarchiesLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    guidIdentifiers(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new pt()).__init(this.bb.__vector(this.bb_pos + s) + 16 * t, this.bb) : null;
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
      return s ? (e || new wt()).__init(this.bb.__vector(this.bb_pos + s) + 88 * t, this.bb) : null;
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
    static createModelEntities(t, e, s, i, r, n, o, a) {
      return (
        St.startModelEntities(t),
        St.addEntities(t, e),
        St.addHierarchies(t, s),
        St.addGuidIdentifiers(t, i),
        St.addStringIdentifiers(t, r),
        St.addSpatialHashIdentifiers(t, n),
        St.addDwgHandleIdentifiers(t, o),
        St.addEntityClasses(t, a),
        St.endModelEntities(t)
      );
    }
  }
  class vt {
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
    static createSurfaceMaterial(t, e, s, i, r, n, o, a, h, c) {
      return (
        t.prep(4, 20),
        t.writeFloat32(c),
        t.writeFloat32(h),
        t.pad(2),
        t.writeInt8(a),
        t.writeInt8(o),
        t.writeInt32(n),
        t.writeInt8(r),
        t.writeInt8(i),
        t.writeInt8(s),
        t.writeInt8(e),
        t.offset()
      );
    }
  }
  class It {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsSweptDiskSolidContainer(t, e) {
      return (e || new It()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsSweptDiskSolidContainer(t, e) {
      return (t.setPosition(t.position() + 4), (e || new It()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    directrices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new rt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
        It.startSweptDiskSolidContainer(t),
        It.addDirectrices(t, e),
        It.addRadius(t, s),
        It.endSweptDiskSolidContainer(t)
      );
    }
  }
  class Mt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTextStyle(t, e) {
      return (e || new Mt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTextStyle(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Mt()).__init(t.readInt32(t.position()) + t.position(), t));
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
      return t ? this.bb.readInt8(this.bb_pos + t) : _.Invalid;
    }
    mutate_layout(t) {
      const e = this.bb.__offset(this.bb_pos, 16);
      return 0 !== e && (this.bb.writeInt8(this.bb_pos + e, t), !0);
    }
    alignment() {
      const t = this.bb.__offset(this.bb_pos, 18);
      return t ? this.bb.readInt8(this.bb_pos + t) : c.Invalid;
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
      t.addFieldInt8(6, e, _.Invalid);
    }
    static addAlignment(t, e) {
      t.addFieldInt8(7, e, c.Invalid);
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
    static createTextStyle(t, e, s, i, r, n, o, a, h, c, l) {
      return (
        Mt.startTextStyle(t),
        Mt.addFont(t, e),
        Mt.addSize(t, s),
        Mt.addOptions(t, i),
        Mt.addVerticalAlign(t, r),
        Mt.addHorizontalAlign(t, n),
        Mt.addRotationAngle(t, o),
        Mt.addLayout(t, a),
        Mt.addAlignment(t, h),
        Mt.addMaxAutoScale(t, c),
        Mt.addVerticalDistanceToObject(t, l),
        Mt.endTextStyle(t)
      );
    }
  }
  !(function (t) {
    ((t[(t.None = 0)] = 'None'), (t[(t.Png = 1)] = 'Png'), (t[(t.JPeg = 2)] = 'JPeg'));
  })(y || (y = {}));
  class Ft {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTexture(t, e) {
      return (e || new Ft()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTexture(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Ft()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    type() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.readInt8(this.bb_pos + t) : y.None;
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
      t.addFieldInt8(0, e, y.None);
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
      return (Ft.startTexture(t), Ft.addType(t, e), Ft.addBytes(t, s), Ft.endTexture(t));
    }
  }
  class Lt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    leftUpXy(t) {
      return (t || new F()).__init(this.bb_pos, this.bb);
    }
    leftUpUv(t) {
      return (t || new F()).__init(this.bb_pos + 16, this.bb);
    }
    rightDownXy(t) {
      return (t || new F()).__init(this.bb_pos + 32, this.bb);
    }
    rightDownUv(t) {
      return (t || new F()).__init(this.bb_pos + 48, this.bb);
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
    static createTexturedBillboard(t, e, s, i, r, n, o, a, h, c) {
      return (
        t.prep(8, 72),
        t.pad(7),
        t.writeInt8(Number(Boolean(c))),
        t.prep(8, 16),
        t.writeFloat64(h),
        t.writeFloat64(a),
        t.prep(8, 16),
        t.writeFloat64(o),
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
  }
  class zt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTexturedTriangleMesh(t, e) {
      return (e || new zt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTexturedTriangleMesh(t, e) {
      return (t.setPosition(t.position() + 4), (e || new zt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    positions(t, s) {
      const i = this.bb.__offset(this.bb_pos, 4);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    positionsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    normals(t, s) {
      const i = this.bb.__offset(this.bb_pos, 6);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    normalsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    uvs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new j()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
    }
    uvsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new ft()).__init(this.bb.__vector(this.bb_pos + s) + 4 * t, this.bb) : null;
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
        zt.startTexturedTriangleMesh(t),
        zt.addPositions(t, e),
        zt.addNormals(t, s),
        zt.addUvs(t, i),
        zt.addVertices(t, r),
        zt.addIndices(t, n),
        zt.endTexturedTriangleMesh(t)
      );
    }
  }
  class At {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTexturedTriangleMesh8(t, e) {
      return (e || new At()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTexturedTriangleMesh8(t, e) {
      return (t.setPosition(t.position() + 4), (e || new At()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    positions(t, s) {
      const i = this.bb.__offset(this.bb_pos, 4);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    positionsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    normals(t, s) {
      const i = this.bb.__offset(this.bb_pos, 6);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    normalsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    uvs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new j()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
    }
    uvsLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new yt()).__init(this.bb.__vector(this.bb_pos + s) + 2 * t, this.bb) : null;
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
        At.startTexturedTriangleMesh8(t),
        At.addPositions(t, e),
        At.addNormals(t, s),
        At.addUvs(t, i),
        At.addVertices(t, r),
        At.addIndices(t, n),
        At.endTexturedTriangleMesh8(t)
      );
    }
  }
  class Tt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTriangleMesh(t, e) {
      return (e || new Tt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTriangleMesh(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Tt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    positions(t, s) {
      const i = this.bb.__offset(this.bb_pos, 4);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    positionsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    normals(t, s) {
      const i = this.bb.__offset(this.bb_pos, 6);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    normalsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new ft()).__init(this.bb.__vector(this.bb_pos + s) + 4 * t, this.bb) : null;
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
    static createTriangleMesh(t, e, s, i, r) {
      return (
        Tt.startTriangleMesh(t),
        Tt.addPositions(t, e),
        Tt.addNormals(t, s),
        Tt.addVertices(t, i),
        Tt.addIndices(t, r),
        Tt.endTriangleMesh(t)
      );
    }
  }
  class Vt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsTriangleMesh8(t, e) {
      return (e || new Vt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsTriangleMesh8(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Vt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    positions(t, s) {
      const i = this.bb.__offset(this.bb_pos, 4);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    positionsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    normals(t, s) {
      const i = this.bb.__offset(this.bb_pos, 6);
      return i ? (s || new e()).__init(this.bb.__vector(this.bb_pos + i) + 12 * t, this.bb) : null;
    }
    normalsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    vertices(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new yt()).__init(this.bb.__vector(this.bb_pos + s) + 2 * t, this.bb) : null;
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
        Vt.startTriangleMesh8(t),
        Vt.addPositions(t, e),
        Vt.addNormals(t, s),
        Vt.addVertices(t, i),
        Vt.addIndices(t, r),
        Vt.endTriangleMesh8(t)
      );
    }
  }
  class Bt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsModelGeometry(t, e) {
      return (e || new Bt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsModelGeometry(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Bt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    localPlacements(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new nt()).__init(this.bb.__vector(this.bb_pos + s) + 48 * t, this.bb) : null;
    }
    localPlacementsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    surfaceMaterials(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new vt()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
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
      return s ? (e || new at()).__init(this.bb.__vector(this.bb_pos + s) + 32 * t, this.bb) : null;
    }
    definitionsLength() {
      const t = this.bb.__offset(this.bb_pos, 10);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    instances(t, e) {
      const s = this.bb.__offset(this.bb_pos, 12);
      return s ? (e || new ht()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
    }
    instancesLength() {
      const t = this.bb.__offset(this.bb_pos, 12);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    textures(t, e) {
      const s = this.bb.__offset(this.bb_pos, 14);
      return s ? (e || new Ft()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    texturesLength() {
      const t = this.bb.__offset(this.bb_pos, 14);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    bReps(t, e) {
      const s = this.bb.__offset(this.bb_pos, 16);
      return s ? (e || new q()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    bRepsLength() {
      const t = this.bb.__offset(this.bb_pos, 16);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    triangleMeshes(t, e) {
      const s = this.bb.__offset(this.bb_pos, 18);
      return s ? (e || new Tt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    triangleMeshesLength() {
      const t = this.bb.__offset(this.bb_pos, 18);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    triangleMeshes8(t, e) {
      const s = this.bb.__offset(this.bb_pos, 20);
      return s ? (e || new Vt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    triangleMeshes8Length() {
      const t = this.bb.__offset(this.bb_pos, 20);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    texturedTriangleMeshes(t, e) {
      const s = this.bb.__offset(this.bb_pos, 22);
      return s ? (e || new zt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    texturedTriangleMeshesLength() {
      const t = this.bb.__offset(this.bb_pos, 22);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    texturedTriangleMeshes8(t, e) {
      const s = this.bb.__offset(this.bb_pos, 24);
      return s ? (e || new At()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    texturedTriangleMeshes8Length() {
      const t = this.bb.__offset(this.bb_pos, 24);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    sweptDiskSolids(t, e) {
      const s = this.bb.__offset(this.bb_pos, 26);
      return s ? (e || new It()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    sweptDiskSolidsLength() {
      const t = this.bb.__offset(this.bb_pos, 26);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    bRepWithUvs(t, e) {
      const s = this.bb.__offset(this.bb_pos, 28);
      return s ? (e || new Z()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    bRepWithUvsLength() {
      const t = this.bb.__offset(this.bb_pos, 28);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    bRepWithNormals(t, e) {
      const s = this.bb.__offset(this.bb_pos, 30);
      return s ? (e || new W()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    bRepWithNormalsLength() {
      const t = this.bb.__offset(this.bb_pos, 30);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    graphicsContainers(t, e) {
      const s = this.bb.__offset(this.bb_pos, 32);
      return s ? (e || new ct()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    graphicsContainersLength() {
      const t = this.bb.__offset(this.bb_pos, 32);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    alignmentCurves(t, e) {
      const s = this.bb.__offset(this.bb_pos, 34);
      return s ? (e || new k()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    alignmentCurvesLength() {
      const t = this.bb.__offset(this.bb_pos, 34);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    gridLineContainers(t, e) {
      const s = this.bb.__offset(this.bb_pos, 36);
      return s ? (e || new ut()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    gridLineContainersLength() {
      const t = this.bb.__offset(this.bb_pos, 36);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    coordinateGeometryPoints(t, e) {
      const s = this.bb.__offset(this.bb_pos, 38);
      return s ? (e || new et()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    coordinateGeometryPointsLength() {
      const t = this.bb.__offset(this.bb_pos, 38);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    billboardTexts(t, e) {
      const s = this.bb.__offset(this.bb_pos, 40);
      return s ? (e || new X()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    billboardTextsLength() {
      const t = this.bb.__offset(this.bb_pos, 40);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    textStyles(t, e) {
      const s = this.bb.__offset(this.bb_pos, 42);
      return s ? (e || new Mt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    textStylesLength() {
      const t = this.bb.__offset(this.bb_pos, 42);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    billboards(t, e) {
      const s = this.bb.__offset(this.bb_pos, 44);
      return s ? (e || new Q()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    billboardsLength() {
      const t = this.bb.__offset(this.bb_pos, 44);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    texturedBillboards(t, e) {
      const s = this.bb.__offset(this.bb_pos, 46);
      return s ? (e || new Lt()).__init(this.bb.__vector(this.bb_pos + s) + 72 * t, this.bb) : null;
    }
    texturedBillboardsLength() {
      const t = this.bb.__offset(this.bb_pos, 46);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    bolts(t, e) {
      const s = this.bb.__offset(this.bb_pos, 48);
      return s ? (e || new tt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
    static createModelGeometry(t, e, s, i, r, n, o, a, h, c, l, d, b, u, p, _, g, f, y, m, x, w, S, v, I) {
      return (
        Bt.startModelGeometry(t),
        Bt.addLocalPlacements(t, e),
        Bt.addSurfaceMaterials(t, s),
        Bt.addLayers(t, i),
        Bt.addDefinitions(t, r),
        Bt.addInstances(t, n),
        Bt.addTextures(t, o),
        Bt.addBReps(t, a),
        Bt.addTriangleMeshes(t, h),
        Bt.addTriangleMeshes8(t, c),
        Bt.addTexturedTriangleMeshes(t, l),
        Bt.addTexturedTriangleMeshes8(t, d),
        Bt.addSweptDiskSolids(t, b),
        Bt.addBRepWithUvs(t, u),
        Bt.addBRepWithNormals(t, p),
        Bt.addGraphicsContainers(t, _),
        Bt.addAlignmentCurves(t, g),
        Bt.addGridLineContainers(t, f),
        Bt.addCoordinateGeometryPoints(t, y),
        Bt.addBillboardTexts(t, m),
        Bt.addTextStyles(t, x),
        Bt.addBillboards(t, w),
        Bt.addTexturedBillboards(t, S),
        Bt.addBolts(t, v),
        Bt.addLayerDefaultVisibility(t, I),
        Bt.endModelGeometry(t)
      );
    }
  }
  class Pt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsOwner(t, e) {
      return (e || new Pt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsOwner(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Pt()).__init(t.readInt32(t.position()) + t.position(), t));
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
    static createOwner(t, e, s, i, r, n, o, a, h, c, l, d, b) {
      return (
        Pt.startOwner(t),
        Pt.addPersonId(t, e),
        Pt.addPersonFamilyName(t, s),
        Pt.addPersonGivenName(t, i),
        Pt.addPersonMiddleNames(t, r),
        Pt.addPersonRoles(t, n),
        Pt.addOrganizationId(t, o),
        Pt.addOrganizationName(t, a),
        Pt.addOrganizationDescription(t, h),
        Pt.addOrganizationRoles(t, c),
        Pt.addApplicationVersion(t, l),
        Pt.addApplicationFullName(t, d),
        Pt.addApplicationIdentifier(t, b),
        Pt.endOwner(t)
      );
    }
  }
  class Ct {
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
  class Ot {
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
  class kt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsPropertySet(t, e) {
      return (e || new kt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsPropertySet(t, e) {
      return (t.setPosition(t.position() + 4), (e || new kt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    definition() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.readUint32(this.bb_pos + t) : 0;
    }
    mutate_definition(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
    }
    values(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? this.bb.readUint32(this.bb.__vector(this.bb_pos + e) + 4 * t) : 0;
    }
    valuesLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    valuesArray() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t
        ? new Uint32Array(
            this.bb.bytes().buffer,
            this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
            this.bb.__vector_len(this.bb_pos + t)
          )
        : null;
    }
    entities(t) {
      const e = this.bb.__offset(this.bb_pos, 8);
      return e ? this.bb.readUint32(this.bb.__vector(this.bb_pos + e) + 4 * t) : 0;
    }
    entitiesLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    entitiesArray() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t
        ? new Uint32Array(
            this.bb.bytes().buffer,
            this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
            this.bb.__vector_len(this.bb_pos + t)
          )
        : null;
    }
    static startPropertySet(t) {
      t.startObject(3);
    }
    static addDefinition(t, e) {
      t.addFieldInt32(0, e, 0);
    }
    static addValues(t, e) {
      t.addFieldOffset(1, e, 0);
    }
    static createValuesVector(t, e) {
      t.startVector(4, e.length, 4);
      for (let s = e.length - 1; s >= 0; s--) t.addInt32(e[s]);
      return t.endVector();
    }
    static startValuesVector(t, e) {
      t.startVector(4, e, 4);
    }
    static addEntities(t, e) {
      t.addFieldOffset(2, e, 0);
    }
    static createEntitiesVector(t, e) {
      t.startVector(4, e.length, 4);
      for (let s = e.length - 1; s >= 0; s--) t.addInt32(e[s]);
      return t.endVector();
    }
    static startEntitiesVector(t, e) {
      t.startVector(4, e, 4);
    }
    static endPropertySet(t) {
      const e = t.endObject();
      return (t.requiredField(e, 6), t.requiredField(e, 8), e);
    }
    static createPropertySet(t, e, s, i) {
      return (
        kt.startPropertySet(t),
        kt.addDefinition(t, e),
        kt.addValues(t, s),
        kt.addEntities(t, i),
        kt.endPropertySet(t)
      );
    }
  }
  class Dt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    name() {
      return this.bb.readUint32(this.bb_pos);
    }
    mutate_name(t) {
      return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
    }
    type() {
      return this.bb.readInt8(this.bb_pos + 4);
    }
    mutate_type(t) {
      return (this.bb.writeInt8(this.bb_pos + 4, t), !0);
    }
    static sizeOf() {
      return 8;
    }
    static createSinglePropertyDefinition(t, e, s) {
      return (t.prep(4, 8), t.pad(3), t.writeInt8(s), t.writeInt32(e), t.offset());
    }
  }
  class Et {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsPropertySetDefinition(t, e) {
      return (e || new Et()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsPropertySetDefinition(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Et()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    name() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.readUint32(this.bb_pos + t) : 0;
    }
    mutate_name(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
    }
    properties(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new Dt()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
    }
    propertiesLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    static startPropertySetDefinition(t) {
      t.startObject(2);
    }
    static addName(t, e) {
      t.addFieldInt32(0, e, 0);
    }
    static addProperties(t, e) {
      t.addFieldOffset(1, e, 0);
    }
    static startPropertiesVector(t, e) {
      t.startVector(8, e, 4);
    }
    static endPropertySetDefinition(t) {
      const e = t.endObject();
      return (t.requiredField(e, 6), e);
    }
    static createPropertySetDefinition(t, e, s) {
      return (
        Et.startPropertySetDefinition(t),
        Et.addName(t, e),
        Et.addProperties(t, s),
        Et.endPropertySetDefinition(t)
      );
    }
  }
  class Rt {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsModelProperties(t, e) {
      return (e || new Rt()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsModelProperties(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Rt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    productBindings(t, e) {
      const s = this.bb.__offset(this.bb_pos, 4);
      return s ? (e || new Ot()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
    }
    productBindingsLength() {
      const t = this.bb.__offset(this.bb_pos, 4);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    products(t, e) {
      const s = this.bb.__offset(this.bb_pos, 6);
      return s ? (e || new Ct()).__init(this.bb.__vector(this.bb_pos + s) + 20 * t, this.bb) : null;
    }
    productsLength() {
      const t = this.bb.__offset(this.bb_pos, 6);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    owners(t, e) {
      const s = this.bb.__offset(this.bb_pos, 8);
      return s ? (e || new Pt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    ownersLength() {
      const t = this.bb.__offset(this.bb_pos, 8);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    histories(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new gt()).__init(this.bb.__vector(this.bb_pos + s) + 24 * t, this.bb) : null;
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
      return s ? (e || new kt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
      return s ? (e || new Et()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
    static createModelProperties(t, e, s, i, r, n, o, a, h, c, l, d, b, u, p, _, g, f, y, m) {
      return (
        Rt.startModelProperties(t),
        Rt.addProductBindings(t, e),
        Rt.addProducts(t, s),
        Rt.addOwners(t, i),
        Rt.addHistories(t, r),
        Rt.addNames(t, n),
        Rt.addDescriptions(t, o),
        Rt.addObjectTypes(t, a),
        Rt.addPropertySetBindings(t, h),
        Rt.addPropertySetNames(t, c),
        Rt.addPropertyNames(t, l),
        Rt.addDefinitions(t, d),
        Rt.addLengthMeasures(t, b),
        Rt.addAreaMeasures(t, u),
        Rt.addVolumeMeasures(t, p),
        Rt.addMassMeasures(t, _),
        Rt.addAngleMeasures(t, g),
        Rt.addStringValues(t, f),
        Rt.addDoubleValues(t, y),
        Rt.addDateTimeValues(t, m),
        Rt.endModelProperties(t)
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
      return (t.setPosition(t.position() + 4), (e || new Gt()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    filename(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? this.bb.__string(this.bb_pos + e, t) : null;
    }
    origin(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
    }
    axisX(t) {
      const e = this.bb.__offset(this.bb_pos, 8);
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
    }
    axisY(t) {
      const e = this.bb.__offset(this.bb_pos, 10);
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
    }
    axisZ(t) {
      const e = this.bb.__offset(this.bb_pos, 12);
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
    }
    scale(t) {
      const e = this.bb.__offset(this.bb_pos, 14);
      return e ? (t || new D()).__init(this.bb_pos + e, this.bb) : null;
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
  class Ut {
    bb = null;
    bb_pos = 0;
    __init(t, e) {
      return ((this.bb_pos = t), (this.bb = e), this);
    }
    static getRootAsModel(t, e) {
      return (e || new Ut()).__init(t.readInt32(t.position()) + t.position(), t);
    }
    static getSizePrefixedRootAsModel(t, e) {
      return (t.setPosition(t.position() + 4), (e || new Ut()).__init(t.readInt32(t.position()) + t.position(), t));
    }
    static bufferHasIdentifier(t) {
      return t.__has_identifier('TRB8');
    }
    entities(t) {
      const e = this.bb.__offset(this.bb_pos, 4);
      return e ? (t || new St()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
    }
    properties(t) {
      const e = this.bb.__offset(this.bb_pos, 6);
      return e ? (t || new Rt()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
    }
    geometry(t) {
      const e = this.bb.__offset(this.bb_pos, 8);
      return e ? (t || new Bt()).__init(this.bb.__indirect(this.bb_pos + e), this.bb) : null;
    }
    mapConversions(t, e) {
      const s = this.bb.__offset(this.bb_pos, 10);
      return s ? (e || new mt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
    }
    mapConversionsLength() {
      const t = this.bb.__offset(this.bb_pos, 10);
      return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
    }
    metadata(t, e) {
      const s = this.bb.__offset(this.bb_pos, 12);
      return s ? (e || new xt()).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos + s) + 4 * t), this.bb) : null;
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
  (!(function (t) {
    ((t[(t.NoChange = 0)] = 'NoChange'),
      (t[(t.Modified = 1)] = 'Modified'),
      (t[(t.Added = 2)] = 'Added'),
      (t[(t.Deleted = 3)] = 'Deleted'));
  })(m || (m = {})),
    (function (t) {
      ((t[(t.Undefined = 0)] = 'Undefined'),
        (t[(t.ReadWrite = 1)] = 'ReadWrite'),
        (t[(t.ReadOnly = 2)] = 'ReadOnly'),
        (t[(t.Locked = 3)] = 'Locked'),
        (t[(t.ReadWriteLocked = 4)] = 'ReadWriteLocked'),
        (t[(t.ReadOnlyLocked = 5)] = 'ReadOnlyLocked'));
    })(x || (x = {})),
    (function (t) {
      ((t[(t.LengthMeasure = 0)] = 'LengthMeasure'),
        (t[(t.AreaMeasure = 1)] = 'AreaMeasure'),
        (t[(t.VolumeMeasure = 2)] = 'VolumeMeasure'),
        (t[(t.MassMeasure = 3)] = 'MassMeasure'),
        (t[(t.AngleMeasure = 4)] = 'AngleMeasure'),
        (t[(t.StringValue = 5)] = 'StringValue'),
        (t[(t.IntValue = 6)] = 'IntValue'),
        (t[(t.DoubleValue = 7)] = 'DoubleValue'),
        (t[(t.DateTime = 8)] = 'DateTime'),
        (t[(t.Logical = 9)] = 'Logical'),
        (t[(t.Boolean = 10)] = 'Boolean'));
    })(w || (w = {})),
    (function (t) {
      ((t[(t.LineSegment = 0)] = 'LineSegment'), (t[(t.PolyLine = 1)] = 'PolyLine'), (t[(t.Arc = 2)] = 'Arc'));
    })(S || (S = {})),
    (function (t) {
      ((t[(t.Single = 0)] = 'Single'),
        (t[(t.Double = 1)] = 'Double'),
        (t[(t.FrontFace = 2)] = 'FrontFace'),
        (t[(t.BackFace = 3)] = 'BackFace'));
    })(v || (v = {})),
    (function (t) {
      ((t[(t.Invalid = 0)] = 'Invalid'),
        (t[(t.LineSegment = 1)] = 'LineSegment'),
        (t[(t.CircularArcSegment = 2)] = 'CircularArcSegment'),
        (t[(t.ParabolicArcSegment = 3)] = 'ParabolicArcSegment'));
    })(I || (I = {})));
  const qt = Math.PI / 180;
  function Nt(t, e, s) {
    return Math.max(e, Math.min(s, t));
  }
  function Wt(t, e, s) {
    return (1 - s) * t + s * e;
  }
  class jt {
    constructor(t = 0, e = 0, s = 0, i = 1) {
      ((this.isQuaternion = !0), (this._x = t), (this._y = e), (this._z = s), (this._w = i));
    }
    static slerpFlat(t, e, s, i, r, n, o) {
      let a = s[i + 0],
        h = s[i + 1],
        c = s[i + 2],
        l = s[i + 3];
      const d = r[n + 0],
        b = r[n + 1],
        u = r[n + 2],
        p = r[n + 3];
      if (0 === o) return ((t[e + 0] = a), (t[e + 1] = h), (t[e + 2] = c), void (t[e + 3] = l));
      if (1 === o) return ((t[e + 0] = d), (t[e + 1] = b), (t[e + 2] = u), void (t[e + 3] = p));
      if (l !== p || a !== d || h !== b || c !== u) {
        let t = 1 - o;
        const e = a * d + h * b + c * u + l * p,
          s = e >= 0 ? 1 : -1,
          i = 1 - e * e;
        if (i > Number.EPSILON) {
          const r = Math.sqrt(i),
            n = Math.atan2(r, e * s);
          ((t = Math.sin(t * n) / r), (o = Math.sin(o * n) / r));
        }
        const r = o * s;
        if (((a = a * t + d * r), (h = h * t + b * r), (c = c * t + u * r), (l = l * t + p * r), t === 1 - o)) {
          const t = 1 / Math.sqrt(a * a + h * h + c * c + l * l);
          ((a *= t), (h *= t), (c *= t), (l *= t));
        }
      }
      ((t[e] = a), (t[e + 1] = h), (t[e + 2] = c), (t[e + 3] = l));
    }
    static multiplyQuaternionsFlat(t, e, s, i, r, n) {
      const o = s[i],
        a = s[i + 1],
        h = s[i + 2],
        c = s[i + 3],
        l = r[n],
        d = r[n + 1],
        b = r[n + 2],
        u = r[n + 3];
      return (
        (t[e] = o * u + c * l + a * b - h * d),
        (t[e + 1] = a * u + c * d + h * l - o * b),
        (t[e + 2] = h * u + c * b + o * d - a * l),
        (t[e + 3] = c * u - o * l - a * d - h * b),
        t
      );
    }
    get x() {
      return this._x;
    }
    set x(t) {
      ((this._x = t), this._onChangeCallback());
    }
    get y() {
      return this._y;
    }
    set y(t) {
      ((this._y = t), this._onChangeCallback());
    }
    get z() {
      return this._z;
    }
    set z(t) {
      ((this._z = t), this._onChangeCallback());
    }
    get w() {
      return this._w;
    }
    set w(t) {
      ((this._w = t), this._onChangeCallback());
    }
    set(t, e, s, i) {
      return ((this._x = t), (this._y = e), (this._z = s), (this._w = i), this._onChangeCallback(), this);
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return ((this._x = t.x), (this._y = t.y), (this._z = t.z), (this._w = t.w), this._onChangeCallback(), this);
    }
    setFromEuler(t, e = !0) {
      const s = t._x,
        i = t._y,
        r = t._z,
        n = t._order,
        o = Math.cos,
        a = Math.sin,
        h = o(s / 2),
        c = o(i / 2),
        l = o(r / 2),
        d = a(s / 2),
        b = a(i / 2),
        u = a(r / 2);
      switch (n) {
        case 'XYZ':
          ((this._x = d * c * l + h * b * u),
            (this._y = h * b * l - d * c * u),
            (this._z = h * c * u + d * b * l),
            (this._w = h * c * l - d * b * u));
          break;
        case 'YXZ':
          ((this._x = d * c * l + h * b * u),
            (this._y = h * b * l - d * c * u),
            (this._z = h * c * u - d * b * l),
            (this._w = h * c * l + d * b * u));
          break;
        case 'ZXY':
          ((this._x = d * c * l - h * b * u),
            (this._y = h * b * l + d * c * u),
            (this._z = h * c * u + d * b * l),
            (this._w = h * c * l - d * b * u));
          break;
        case 'ZYX':
          ((this._x = d * c * l - h * b * u),
            (this._y = h * b * l + d * c * u),
            (this._z = h * c * u - d * b * l),
            (this._w = h * c * l + d * b * u));
          break;
        case 'YZX':
          ((this._x = d * c * l + h * b * u),
            (this._y = h * b * l + d * c * u),
            (this._z = h * c * u - d * b * l),
            (this._w = h * c * l - d * b * u));
          break;
        case 'XZY':
          ((this._x = d * c * l - h * b * u),
            (this._y = h * b * l - d * c * u),
            (this._z = h * c * u + d * b * l),
            (this._w = h * c * l + d * b * u));
          break;
        default:
          console.warn('THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + n);
      }
      return (!0 === e && this._onChangeCallback(), this);
    }
    setFromAxisAngle(t, e) {
      const s = e / 2,
        i = Math.sin(s);
      return (
        (this._x = t.x * i),
        (this._y = t.y * i),
        (this._z = t.z * i),
        (this._w = Math.cos(s)),
        this._onChangeCallback(),
        this
      );
    }
    setFromRotationMatrix(t) {
      const e = t.elements,
        s = e[0],
        i = e[4],
        r = e[8],
        n = e[1],
        o = e[5],
        a = e[9],
        h = e[2],
        c = e[6],
        l = e[10],
        d = s + o + l;
      if (d > 0) {
        const t = 0.5 / Math.sqrt(d + 1);
        ((this._w = 0.25 / t), (this._x = (c - a) * t), (this._y = (r - h) * t), (this._z = (n - i) * t));
      } else if (s > o && s > l) {
        const t = 2 * Math.sqrt(1 + s - o - l);
        ((this._w = (c - a) / t), (this._x = 0.25 * t), (this._y = (i + n) / t), (this._z = (r + h) / t));
      } else if (o > l) {
        const t = 2 * Math.sqrt(1 + o - s - l);
        ((this._w = (r - h) / t), (this._x = (i + n) / t), (this._y = 0.25 * t), (this._z = (a + c) / t));
      } else {
        const t = 2 * Math.sqrt(1 + l - s - o);
        ((this._w = (n - i) / t), (this._x = (r + h) / t), (this._y = (a + c) / t), (this._z = 0.25 * t));
      }
      return (this._onChangeCallback(), this);
    }
    setFromUnitVectors(t, e) {
      let s = t.dot(e) + 1;
      return (
        s < Number.EPSILON
          ? ((s = 0),
            Math.abs(t.x) > Math.abs(t.z)
              ? ((this._x = -t.y), (this._y = t.x), (this._z = 0), (this._w = s))
              : ((this._x = 0), (this._y = -t.z), (this._z = t.y), (this._w = s)))
          : ((this._x = t.y * e.z - t.z * e.y),
            (this._y = t.z * e.x - t.x * e.z),
            (this._z = t.x * e.y - t.y * e.x),
            (this._w = s)),
        this.normalize()
      );
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(Nt(this.dot(t), -1, 1)));
    }
    rotateTowards(t, e) {
      const s = this.angleTo(t);
      if (0 === s) return this;
      const i = Math.min(1, e / s);
      return (this.slerp(t, i), this);
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return ((this._x *= -1), (this._y *= -1), (this._z *= -1), this._onChangeCallback(), this);
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return (
        0 === t
          ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
          : ((t = 1 / t),
            (this._x = this._x * t),
            (this._y = this._y * t),
            (this._z = this._z * t),
            (this._w = this._w * t)),
        this._onChangeCallback(),
        this
      );
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, e) {
      const s = t._x,
        i = t._y,
        r = t._z,
        n = t._w,
        o = e._x,
        a = e._y,
        h = e._z,
        c = e._w;
      return (
        (this._x = s * c + n * o + i * h - r * a),
        (this._y = i * c + n * a + r * o - s * h),
        (this._z = r * c + n * h + s * a - i * o),
        (this._w = n * c - s * o - i * a - r * h),
        this._onChangeCallback(),
        this
      );
    }
    slerp(t, e) {
      if (0 === e) return this;
      if (1 === e) return this.copy(t);
      const s = this._x,
        i = this._y,
        r = this._z,
        n = this._w;
      let o = n * t._w + s * t._x + i * t._y + r * t._z;
      if (
        (o < 0 ? ((this._w = -t._w), (this._x = -t._x), (this._y = -t._y), (this._z = -t._z), (o = -o)) : this.copy(t),
        o >= 1)
      )
        return ((this._w = n), (this._x = s), (this._y = i), (this._z = r), this);
      const a = 1 - o * o;
      if (a <= Number.EPSILON) {
        const t = 1 - e;
        return (
          (this._w = t * n + e * this._w),
          (this._x = t * s + e * this._x),
          (this._y = t * i + e * this._y),
          (this._z = t * r + e * this._z),
          this.normalize(),
          this
        );
      }
      const h = Math.sqrt(a),
        c = Math.atan2(h, o),
        l = Math.sin((1 - e) * c) / h,
        d = Math.sin(e * c) / h;
      return (
        (this._w = n * l + this._w * d),
        (this._x = s * l + this._x * d),
        (this._y = i * l + this._y * d),
        (this._z = r * l + this._z * d),
        this._onChangeCallback(),
        this
      );
    }
    slerpQuaternions(t, e, s) {
      return this.copy(t).slerp(e, s);
    }
    random() {
      const t = 2 * Math.PI * Math.random(),
        e = 2 * Math.PI * Math.random(),
        s = Math.random(),
        i = Math.sqrt(1 - s),
        r = Math.sqrt(s);
      return this.set(i * Math.sin(t), i * Math.cos(t), r * Math.sin(e), r * Math.cos(e));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, e = 0) {
      return (
        (this._x = t[e]),
        (this._y = t[e + 1]),
        (this._z = t[e + 2]),
        (this._w = t[e + 3]),
        this._onChangeCallback(),
        this
      );
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._w), t);
    }
    fromBufferAttribute(t, e) {
      return (
        (this._x = t.getX(e)),
        (this._y = t.getY(e)),
        (this._z = t.getZ(e)),
        (this._w = t.getW(e)),
        this._onChangeCallback(),
        this
      );
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return ((this._onChangeCallback = t), this);
    }
    _onChangeCallback() {}
    *[Symbol.iterator]() {
      (yield this._x, yield this._y, yield this._z, yield this._w);
    }
  }
  class Ht {
    constructor(t = 0, e = 0, s = 0) {
      ((Ht.prototype.isVector3 = !0), (this.x = t), (this.y = e), (this.z = s));
    }
    set(t, e, s) {
      return (void 0 === s && (s = this.z), (this.x = t), (this.y = e), (this.z = s), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), (this.z = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setZ(t) {
      return ((this.z = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        default:
          throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), (this.z = t.z), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), (this.z += t.z), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), (this.z += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), (this.z -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), (this.z *= t), this);
    }
    multiplyVectors(t, e) {
      return ((this.x = t.x * e.x), (this.y = t.y * e.y), (this.z = t.z * e.z), this);
    }
    applyEuler(t) {
      return this.applyQuaternion(Qt.setFromEuler(t));
    }
    applyAxisAngle(t, e) {
      return this.applyQuaternion(Qt.setFromAxisAngle(t, e));
    }
    applyMatrix3(t) {
      const e = this.x,
        s = this.y,
        i = this.z,
        r = t.elements;
      return (
        (this.x = r[0] * e + r[3] * s + r[6] * i),
        (this.y = r[1] * e + r[4] * s + r[7] * i),
        (this.z = r[2] * e + r[5] * s + r[8] * i),
        this
      );
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      const e = this.x,
        s = this.y,
        i = this.z,
        r = t.elements,
        n = 1 / (r[3] * e + r[7] * s + r[11] * i + r[15]);
      return (
        (this.x = (r[0] * e + r[4] * s + r[8] * i + r[12]) * n),
        (this.y = (r[1] * e + r[5] * s + r[9] * i + r[13]) * n),
        (this.z = (r[2] * e + r[6] * s + r[10] * i + r[14]) * n),
        this
      );
    }
    applyQuaternion(t) {
      const e = this.x,
        s = this.y,
        i = this.z,
        r = t.x,
        n = t.y,
        o = t.z,
        a = t.w,
        h = 2 * (n * i - o * s),
        c = 2 * (o * e - r * i),
        l = 2 * (r * s - n * e);
      return (
        (this.x = e + a * h + n * l - o * c),
        (this.y = s + a * c + o * h - r * l),
        (this.z = i + a * l + r * c - n * h),
        this
      );
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      const e = this.x,
        s = this.y,
        i = this.z,
        r = t.elements;
      return (
        (this.x = r[0] * e + r[4] * s + r[8] * i),
        (this.y = r[1] * e + r[5] * s + r[9] * i),
        (this.z = r[2] * e + r[6] * s + r[10] * i),
        this.normalize()
      );
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return (
        (this.x = Math.min(this.x, t.x)),
        (this.y = Math.min(this.y, t.y)),
        (this.z = Math.min(this.z, t.z)),
        this
      );
    }
    max(t) {
      return (
        (this.x = Math.max(this.x, t.x)),
        (this.y = Math.max(this.y, t.y)),
        (this.z = Math.max(this.z, t.z)),
        this
      );
    }
    clamp(t, e) {
      return ((this.x = Nt(this.x, t.x, e.x)), (this.y = Nt(this.y, t.y, e.y)), (this.z = Nt(this.z, t.z, e.z)), this);
    }
    clampScalar(t, e) {
      return ((this.x = Nt(this.x, t, e)), (this.y = Nt(this.y, t, e)), (this.z = Nt(this.z, t, e)), this);
    }
    clampLength(t, e) {
      const s = this.length();
      return this.divideScalar(s || 1).multiplyScalar(Nt(s, t, e));
    }
    floor() {
      return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), (this.z = Math.floor(this.z)), this);
    }
    ceil() {
      return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), this);
    }
    round() {
      return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), (this.z = Math.round(this.z)), this);
    }
    roundToZero() {
      return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), (this.z = Math.trunc(this.z)), this);
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), (this.z += (t.z - this.z) * e), this);
    }
    lerpVectors(t, e, s) {
      return (
        (this.x = t.x + (e.x - t.x) * s),
        (this.y = t.y + (e.y - t.y) * s),
        (this.z = t.z + (e.z - t.z) * s),
        this
      );
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, e) {
      const s = t.x,
        i = t.y,
        r = t.z,
        n = e.x,
        o = e.y,
        a = e.z;
      return ((this.x = i * a - r * o), (this.y = r * n - s * a), (this.z = s * o - i * n), this);
    }
    projectOnVector(t) {
      const e = t.lengthSq();
      if (0 === e) return this.set(0, 0, 0);
      const s = t.dot(this) / e;
      return this.copy(t).multiplyScalar(s);
    }
    projectOnPlane(t) {
      return (Zt.copy(this).projectOnVector(t), this.sub(Zt));
    }
    reflect(t) {
      return this.sub(Zt.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      const e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (0 === e) return Math.PI / 2;
      const s = this.dot(t) / e;
      return Math.acos(Nt(s, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      const e = this.x - t.x,
        s = this.y - t.y,
        i = this.z - t.z;
      return e * e + s * s + i * i;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, e, s) {
      const i = Math.sin(e) * t;
      return ((this.x = i * Math.sin(s)), (this.y = Math.cos(e) * t), (this.z = i * Math.cos(s)), this);
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, e, s) {
      return ((this.x = t * Math.sin(e)), (this.y = s), (this.z = t * Math.cos(e)), this);
    }
    setFromMatrixPosition(t) {
      const e = t.elements;
      return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
    }
    setFromMatrixScale(t) {
      const e = this.setFromMatrixColumn(t, 0).length(),
        s = this.setFromMatrixColumn(t, 1).length(),
        i = this.setFromMatrixColumn(t, 2).length();
      return ((this.x = e), (this.y = s), (this.z = i), this);
    }
    setFromMatrixColumn(t, e) {
      return this.fromArray(t.elements, 4 * e);
    }
    setFromMatrix3Column(t, e) {
      return this.fromArray(t.elements, 3 * e);
    }
    setFromEuler(t) {
      return ((this.x = t._x), (this.y = t._y), (this.z = t._z), this);
    }
    setFromColor(t) {
      return ((this.x = t.r), (this.y = t.g), (this.z = t.b), this);
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), this);
    }
    random() {
      return ((this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), this);
    }
    randomDirection() {
      const t = Math.random() * Math.PI * 2,
        e = 2 * Math.random() - 1,
        s = Math.sqrt(1 - e * e);
      return ((this.x = s * Math.cos(t)), (this.y = e), (this.z = s * Math.sin(t)), this);
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y, yield this.z);
    }
  }
  const Zt = new Ht(),
    Qt = new jt();
  class Xt {
    constructor(t = 0, e = 0, s = 0, i = 1) {
      ((Xt.prototype.isVector4 = !0), (this.x = t), (this.y = e), (this.z = s), (this.w = i));
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, e, s, i) {
      return ((this.x = t), (this.y = e), (this.z = s), (this.w = i), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), (this.z = t), (this.w = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setZ(t) {
      return ((this.z = t), this);
    }
    setW(t) {
      return ((this.w = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        case 3:
          this.w = e;
          break;
        default:
          throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), (this.z = t.z), (this.w = void 0 !== t.w ? t.w : 1), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), (this.z += t.z), (this.w += t.w), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), (this.z += t), (this.w += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), (this.w = t.w + e.w), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), (this.w += t.w * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), (this.w -= t.w), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), (this.z -= t), (this.w -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), (this.w = t.w - e.w), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), (this.w *= t.w), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), (this.z *= t), (this.w *= t), this);
    }
    applyMatrix4(t) {
      const e = this.x,
        s = this.y,
        i = this.z,
        r = this.w,
        n = t.elements;
      return (
        (this.x = n[0] * e + n[4] * s + n[8] * i + n[12] * r),
        (this.y = n[1] * e + n[5] * s + n[9] * i + n[13] * r),
        (this.z = n[2] * e + n[6] * s + n[10] * i + n[14] * r),
        (this.w = n[3] * e + n[7] * s + n[11] * i + n[15] * r),
        this
      );
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), (this.w /= t.w), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      const e = Math.sqrt(1 - t.w * t.w);
      return (
        e < 1e-4
          ? ((this.x = 1), (this.y = 0), (this.z = 0))
          : ((this.x = t.x / e), (this.y = t.y / e), (this.z = t.z / e)),
        this
      );
    }
    setAxisAngleFromRotationMatrix(t) {
      let e, s, i, r;
      const n = 0.01,
        o = 0.1,
        a = t.elements,
        h = a[0],
        c = a[4],
        l = a[8],
        d = a[1],
        b = a[5],
        u = a[9],
        p = a[2],
        _ = a[6],
        g = a[10];
      if (Math.abs(c - d) < n && Math.abs(l - p) < n && Math.abs(u - _) < n) {
        if (Math.abs(c + d) < o && Math.abs(l + p) < o && Math.abs(u + _) < o && Math.abs(h + b + g - 3) < o)
          return (this.set(1, 0, 0, 0), this);
        e = Math.PI;
        const t = (h + 1) / 2,
          a = (b + 1) / 2,
          f = (g + 1) / 2,
          y = (c + d) / 4,
          m = (l + p) / 4,
          x = (u + _) / 4;
        return (
          t > a && t > f
            ? t < n
              ? ((s = 0), (i = 0.707106781), (r = 0.707106781))
              : ((s = Math.sqrt(t)), (i = y / s), (r = m / s))
            : a > f
              ? a < n
                ? ((s = 0.707106781), (i = 0), (r = 0.707106781))
                : ((i = Math.sqrt(a)), (s = y / i), (r = x / i))
              : f < n
                ? ((s = 0.707106781), (i = 0.707106781), (r = 0))
                : ((r = Math.sqrt(f)), (s = m / r), (i = x / r)),
          this.set(s, i, r, e),
          this
        );
      }
      let f = Math.sqrt((_ - u) * (_ - u) + (l - p) * (l - p) + (d - c) * (d - c));
      return (
        Math.abs(f) < 0.001 && (f = 1),
        (this.x = (_ - u) / f),
        (this.y = (l - p) / f),
        (this.z = (d - c) / f),
        (this.w = Math.acos((h + b + g - 1) / 2)),
        this
      );
    }
    setFromMatrixPosition(t) {
      const e = t.elements;
      return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), (this.w = e[15]), this);
    }
    min(t) {
      return (
        (this.x = Math.min(this.x, t.x)),
        (this.y = Math.min(this.y, t.y)),
        (this.z = Math.min(this.z, t.z)),
        (this.w = Math.min(this.w, t.w)),
        this
      );
    }
    max(t) {
      return (
        (this.x = Math.max(this.x, t.x)),
        (this.y = Math.max(this.y, t.y)),
        (this.z = Math.max(this.z, t.z)),
        (this.w = Math.max(this.w, t.w)),
        this
      );
    }
    clamp(t, e) {
      return (
        (this.x = Nt(this.x, t.x, e.x)),
        (this.y = Nt(this.y, t.y, e.y)),
        (this.z = Nt(this.z, t.z, e.z)),
        (this.w = Nt(this.w, t.w, e.w)),
        this
      );
    }
    clampScalar(t, e) {
      return (
        (this.x = Nt(this.x, t, e)),
        (this.y = Nt(this.y, t, e)),
        (this.z = Nt(this.z, t, e)),
        (this.w = Nt(this.w, t, e)),
        this
      );
    }
    clampLength(t, e) {
      const s = this.length();
      return this.divideScalar(s || 1).multiplyScalar(Nt(s, t, e));
    }
    floor() {
      return (
        (this.x = Math.floor(this.x)),
        (this.y = Math.floor(this.y)),
        (this.z = Math.floor(this.z)),
        (this.w = Math.floor(this.w)),
        this
      );
    }
    ceil() {
      return (
        (this.x = Math.ceil(this.x)),
        (this.y = Math.ceil(this.y)),
        (this.z = Math.ceil(this.z)),
        (this.w = Math.ceil(this.w)),
        this
      );
    }
    round() {
      return (
        (this.x = Math.round(this.x)),
        (this.y = Math.round(this.y)),
        (this.z = Math.round(this.z)),
        (this.w = Math.round(this.w)),
        this
      );
    }
    roundToZero() {
      return (
        (this.x = Math.trunc(this.x)),
        (this.y = Math.trunc(this.y)),
        (this.z = Math.trunc(this.z)),
        (this.w = Math.trunc(this.w)),
        this
      );
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), (this.w = -this.w), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return (
        (this.x += (t.x - this.x) * e),
        (this.y += (t.y - this.y) * e),
        (this.z += (t.z - this.z) * e),
        (this.w += (t.w - this.w) * e),
        this
      );
    }
    lerpVectors(t, e, s) {
      return (
        (this.x = t.x + (e.x - t.x) * s),
        (this.y = t.y + (e.y - t.y) * s),
        (this.z = t.z + (e.z - t.z) * s),
        (this.w = t.w + (e.w - t.w) * s),
        this
      );
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), (this.w = t[e + 3]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), (t[e + 3] = this.w), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), (this.w = t.getW(e)), this);
    }
    random() {
      return (
        (this.x = Math.random()),
        (this.y = Math.random()),
        (this.z = Math.random()),
        (this.w = Math.random()),
        this
      );
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y, yield this.z, yield this.w);
    }
  }
  const Yt = new Ht(),
    $t = new Ht(),
    Jt = new Ht(),
    Kt = new Ht(),
    te = new Ht(),
    ee = new Ht(),
    se = new Ht(),
    ie = new Ht(),
    re = new Ht(),
    ne = new Ht(),
    oe = new Xt(),
    ae = new Xt(),
    he = new Xt();
  class ce {
    constructor(t = new Ht(), e = new Ht(), s = new Ht()) {
      ((this.a = t), (this.b = e), (this.c = s));
    }
    static getNormal(t, e, s, i) {
      (i.subVectors(s, e), Yt.subVectors(t, e), i.cross(Yt));
      const r = i.lengthSq();
      return r > 0 ? i.multiplyScalar(1 / Math.sqrt(r)) : i.set(0, 0, 0);
    }
    static getBarycoord(t, e, s, i, r) {
      (Yt.subVectors(i, e), $t.subVectors(s, e), Jt.subVectors(t, e));
      const n = Yt.dot(Yt),
        o = Yt.dot($t),
        a = Yt.dot(Jt),
        h = $t.dot($t),
        c = $t.dot(Jt),
        l = n * h - o * o;
      if (0 === l) return (r.set(0, 0, 0), null);
      const d = 1 / l,
        b = (h * a - o * c) * d,
        u = (n * c - o * a) * d;
      return r.set(1 - b - u, u, b);
    }
    static containsPoint(t, e, s, i) {
      return null !== this.getBarycoord(t, e, s, i, Kt) && Kt.x >= 0 && Kt.y >= 0 && Kt.x + Kt.y <= 1;
    }
    static getInterpolation(t, e, s, i, r, n, o, a) {
      return null === this.getBarycoord(t, e, s, i, Kt)
        ? ((a.x = 0), (a.y = 0), 'z' in a && (a.z = 0), 'w' in a && (a.w = 0), null)
        : (a.setScalar(0), a.addScaledVector(r, Kt.x), a.addScaledVector(n, Kt.y), a.addScaledVector(o, Kt.z), a);
    }
    static getInterpolatedAttribute(t, e, s, i, r, n) {
      return (
        oe.setScalar(0),
        ae.setScalar(0),
        he.setScalar(0),
        oe.fromBufferAttribute(t, e),
        ae.fromBufferAttribute(t, s),
        he.fromBufferAttribute(t, i),
        n.setScalar(0),
        n.addScaledVector(oe, r.x),
        n.addScaledVector(ae, r.y),
        n.addScaledVector(he, r.z),
        n
      );
    }
    static isFrontFacing(t, e, s, i) {
      return (Yt.subVectors(s, e), $t.subVectors(t, e), Yt.cross($t).dot(i) < 0);
    }
    set(t, e, s) {
      return (this.a.copy(t), this.b.copy(e), this.c.copy(s), this);
    }
    setFromPointsAndIndices(t, e, s, i) {
      return (this.a.copy(t[e]), this.b.copy(t[s]), this.c.copy(t[i]), this);
    }
    setFromAttributeAndIndices(t, e, s, i) {
      return (
        this.a.fromBufferAttribute(t, e),
        this.b.fromBufferAttribute(t, s),
        this.c.fromBufferAttribute(t, i),
        this
      );
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return (this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this);
    }
    getArea() {
      return (Yt.subVectors(this.c, this.b), $t.subVectors(this.a, this.b), 0.5 * Yt.cross($t).length());
    }
    getMidpoint(t) {
      return t
        .addVectors(this.a, this.b)
        .add(this.c)
        .multiplyScalar(1 / 3);
    }
    getNormal(t) {
      return ce.getNormal(this.a, this.b, this.c, t);
    }
    getPlane(t) {
      return t.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t, e) {
      return ce.getBarycoord(t, this.a, this.b, this.c, e);
    }
    getInterpolation(t, e, s, i, r) {
      return ce.getInterpolation(t, this.a, this.b, this.c, e, s, i, r);
    }
    containsPoint(t) {
      return ce.containsPoint(t, this.a, this.b, this.c);
    }
    isFrontFacing(t) {
      return ce.isFrontFacing(this.a, this.b, this.c, t);
    }
    intersectsBox(t) {
      return t.intersectsTriangle(this);
    }
    closestPointToPoint(t, e) {
      const s = this.a,
        i = this.b,
        r = this.c;
      let n, o;
      (te.subVectors(i, s), ee.subVectors(r, s), ie.subVectors(t, s));
      const a = te.dot(ie),
        h = ee.dot(ie);
      if (a <= 0 && h <= 0) return e.copy(s);
      re.subVectors(t, i);
      const c = te.dot(re),
        l = ee.dot(re);
      if (c >= 0 && l <= c) return e.copy(i);
      const d = a * l - c * h;
      if (d <= 0 && a >= 0 && c <= 0) return ((n = a / (a - c)), e.copy(s).addScaledVector(te, n));
      ne.subVectors(t, r);
      const b = te.dot(ne),
        u = ee.dot(ne);
      if (u >= 0 && b <= u) return e.copy(r);
      const p = b * h - a * u;
      if (p <= 0 && h >= 0 && u <= 0) return ((o = h / (h - u)), e.copy(s).addScaledVector(ee, o));
      const _ = c * u - b * l;
      if (_ <= 0 && l - c >= 0 && b - u >= 0)
        return (se.subVectors(r, i), (o = (l - c) / (l - c + (b - u))), e.copy(i).addScaledVector(se, o));
      const g = 1 / (_ + p + d);
      return ((n = p * g), (o = d * g), e.copy(s).addScaledVector(te, n).addScaledVector(ee, o));
    }
    equals(t) {
      return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
    }
  }
  class le {
    constructor(t, e, s, i, r, n, o, a, h) {
      ((le.prototype.isMatrix3 = !0),
        (this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
        void 0 !== t && this.set(t, e, s, i, r, n, o, a, h));
    }
    set(t, e, s, i, r, n, o, a, h) {
      const c = this.elements;
      return (
        (c[0] = t),
        (c[1] = i),
        (c[2] = o),
        (c[3] = e),
        (c[4] = r),
        (c[5] = a),
        (c[6] = s),
        (c[7] = n),
        (c[8] = h),
        this
      );
    }
    identity() {
      return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
    }
    copy(t) {
      const e = this.elements,
        s = t.elements;
      return (
        (e[0] = s[0]),
        (e[1] = s[1]),
        (e[2] = s[2]),
        (e[3] = s[3]),
        (e[4] = s[4]),
        (e[5] = s[5]),
        (e[6] = s[6]),
        (e[7] = s[7]),
        (e[8] = s[8]),
        this
      );
    }
    extractBasis(t, e, s) {
      return (t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), s.setFromMatrix3Column(this, 2), this);
    }
    setFromMatrix4(t) {
      const e = t.elements;
      return (this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this);
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      const s = t.elements,
        i = e.elements,
        r = this.elements,
        n = s[0],
        o = s[3],
        a = s[6],
        h = s[1],
        c = s[4],
        l = s[7],
        d = s[2],
        b = s[5],
        u = s[8],
        p = i[0],
        _ = i[3],
        g = i[6],
        f = i[1],
        y = i[4],
        m = i[7],
        x = i[2],
        w = i[5],
        S = i[8];
      return (
        (r[0] = n * p + o * f + a * x),
        (r[3] = n * _ + o * y + a * w),
        (r[6] = n * g + o * m + a * S),
        (r[1] = h * p + c * f + l * x),
        (r[4] = h * _ + c * y + l * w),
        (r[7] = h * g + c * m + l * S),
        (r[2] = d * p + b * f + u * x),
        (r[5] = d * _ + b * y + u * w),
        (r[8] = d * g + b * m + u * S),
        this
      );
    }
    multiplyScalar(t) {
      const e = this.elements;
      return (
        (e[0] *= t),
        (e[3] *= t),
        (e[6] *= t),
        (e[1] *= t),
        (e[4] *= t),
        (e[7] *= t),
        (e[2] *= t),
        (e[5] *= t),
        (e[8] *= t),
        this
      );
    }
    determinant() {
      const t = this.elements,
        e = t[0],
        s = t[1],
        i = t[2],
        r = t[3],
        n = t[4],
        o = t[5],
        a = t[6],
        h = t[7],
        c = t[8];
      return e * n * c - e * o * h - s * r * c + s * o * a + i * r * h - i * n * a;
    }
    invert() {
      const t = this.elements,
        e = t[0],
        s = t[1],
        i = t[2],
        r = t[3],
        n = t[4],
        o = t[5],
        a = t[6],
        h = t[7],
        c = t[8],
        l = c * n - o * h,
        d = o * a - c * r,
        b = h * r - n * a,
        u = e * l + s * d + i * b;
      if (0 === u) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      const p = 1 / u;
      return (
        (t[0] = l * p),
        (t[1] = (i * h - c * s) * p),
        (t[2] = (o * s - i * n) * p),
        (t[3] = d * p),
        (t[4] = (c * e - i * a) * p),
        (t[5] = (i * r - o * e) * p),
        (t[6] = b * p),
        (t[7] = (s * a - h * e) * p),
        (t[8] = (n * e - s * r) * p),
        this
      );
    }
    transpose() {
      let t;
      const e = this.elements;
      return (
        (t = e[1]),
        (e[1] = e[3]),
        (e[3] = t),
        (t = e[2]),
        (e[2] = e[6]),
        (e[6] = t),
        (t = e[5]),
        (e[5] = e[7]),
        (e[7] = t),
        this
      );
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      const e = this.elements;
      return (
        (t[0] = e[0]),
        (t[1] = e[3]),
        (t[2] = e[6]),
        (t[3] = e[1]),
        (t[4] = e[4]),
        (t[5] = e[7]),
        (t[6] = e[2]),
        (t[7] = e[5]),
        (t[8] = e[8]),
        this
      );
    }
    setUvTransform(t, e, s, i, r, n, o) {
      const a = Math.cos(r),
        h = Math.sin(r);
      return (
        this.set(s * a, s * h, -s * (a * n + h * o) + n + t, -i * h, i * a, -i * (-h * n + a * o) + o + e, 0, 0, 1),
        this
      );
    }
    scale(t, e) {
      return (this.premultiply(de.makeScale(t, e)), this);
    }
    rotate(t) {
      return (this.premultiply(de.makeRotation(-t)), this);
    }
    translate(t, e) {
      return (this.premultiply(de.makeTranslation(t, e)), this);
    }
    makeTranslation(t, e) {
      return (t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this);
    }
    makeRotation(t) {
      const e = Math.cos(t),
        s = Math.sin(t);
      return (this.set(e, -s, 0, s, e, 0, 0, 0, 1), this);
    }
    makeScale(t, e) {
      return (this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this);
    }
    equals(t) {
      const e = this.elements,
        s = t.elements;
      for (let t = 0; t < 9; t++) if (e[t] !== s[t]) return !1;
      return !0;
    }
    fromArray(t, e = 0) {
      for (let s = 0; s < 9; s++) this.elements[s] = t[s + e];
      return this;
    }
    toArray(t = [], e = 0) {
      const s = this.elements;
      return (
        (t[e] = s[0]),
        (t[e + 1] = s[1]),
        (t[e + 2] = s[2]),
        (t[e + 3] = s[3]),
        (t[e + 4] = s[4]),
        (t[e + 5] = s[5]),
        (t[e + 6] = s[6]),
        (t[e + 7] = s[7]),
        (t[e + 8] = s[8]),
        t
      );
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  }
  const de = new le(),
    be = new Ht(),
    ue = new Ht(),
    pe = new le();
  class _e {
    constructor(t = new Ht(1, 0, 0), e = 0) {
      ((this.isPlane = !0), (this.normal = t), (this.constant = e));
    }
    set(t, e) {
      return (this.normal.copy(t), (this.constant = e), this);
    }
    setComponents(t, e, s, i) {
      return (this.normal.set(t, e, s), (this.constant = i), this);
    }
    setFromNormalAndCoplanarPoint(t, e) {
      return (this.normal.copy(t), (this.constant = -e.dot(this.normal)), this);
    }
    setFromCoplanarPoints(t, e, s) {
      const i = be.subVectors(s, e).cross(ue.subVectors(t, e)).normalize();
      return (this.setFromNormalAndCoplanarPoint(i, t), this);
    }
    copy(t) {
      return (this.normal.copy(t.normal), (this.constant = t.constant), this);
    }
    normalize() {
      const t = 1 / this.normal.length();
      return (this.normal.multiplyScalar(t), (this.constant *= t), this);
    }
    negate() {
      return ((this.constant *= -1), this.normal.negate(), this);
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, e) {
      return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, e) {
      const s = t.delta(be),
        i = this.normal.dot(s);
      if (0 === i) return 0 === this.distanceToPoint(t.start) ? e.copy(t.start) : null;
      const r = -(t.start.dot(this.normal) + this.constant) / i;
      return r < 0 || r > 1 ? null : e.copy(t.start).addScaledVector(s, r);
    }
    intersectsLine(t) {
      const e = this.distanceToPoint(t.start),
        s = this.distanceToPoint(t.end);
      return (e < 0 && s > 0) || (s < 0 && e > 0);
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, e) {
      const s = e || pe.getNormalMatrix(t),
        i = this.coplanarPoint(be).applyMatrix4(t),
        r = this.normal.applyMatrix3(s).normalize();
      return ((this.constant = -i.dot(r)), this);
    }
    translate(t) {
      return ((this.constant -= t.dot(this.normal)), this);
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }
  const ge = 'srgb',
    fe = 'srgb-linear',
    ye = 'linear',
    me = 'srgb',
    xe = 2e3,
    we = 2001;
  class Se {
    constructor(t = new Ht(1 / 0, 1 / 0, 1 / 0), e = new Ht(-1 / 0, -1 / 0, -1 / 0)) {
      ((this.isBox3 = !0), (this.min = t), (this.max = e));
    }
    set(t, e) {
      return (this.min.copy(t), this.max.copy(e), this);
    }
    setFromArray(t) {
      this.makeEmpty();
      for (let e = 0, s = t.length; e < s; e += 3) this.expandByPoint(Ie.fromArray(t, e));
      return this;
    }
    setFromBufferAttribute(t) {
      this.makeEmpty();
      for (let e = 0, s = t.count; e < s; e++) this.expandByPoint(Ie.fromBufferAttribute(t, e));
      return this;
    }
    setFromPoints(t) {
      this.makeEmpty();
      for (let e = 0, s = t.length; e < s; e++) this.expandByPoint(t[e]);
      return this;
    }
    setFromCenterAndSize(t, e) {
      const s = Ie.copy(e).multiplyScalar(0.5);
      return (this.min.copy(t).sub(s), this.max.copy(t).add(s), this);
    }
    setFromObject(t, e = !1) {
      return (this.makeEmpty(), this.expandByObject(t, e));
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return (this.min.copy(t.min), this.max.copy(t.max), this);
    }
    makeEmpty() {
      return ((this.min.x = this.min.y = this.min.z = 1 / 0), (this.max.x = this.max.y = this.max.z = -1 / 0), this);
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
    }
    expandByPoint(t) {
      return (this.min.min(t), this.max.max(t), this);
    }
    expandByVector(t) {
      return (this.min.sub(t), this.max.add(t), this);
    }
    expandByScalar(t) {
      return (this.min.addScalar(-t), this.max.addScalar(t), this);
    }
    expandByObject(t, e = !1) {
      t.updateWorldMatrix(!1, !1);
      const s = t.geometry;
      if (void 0 !== s) {
        const i = s.getAttribute('position');
        if (!0 === e && void 0 !== i && !0 !== t.isInstancedMesh)
          for (let e = 0, s = i.count; e < s; e++)
            (!0 === t.isMesh ? t.getVertexPosition(e, Ie) : Ie.fromBufferAttribute(i, e),
              Ie.applyMatrix4(t.matrixWorld),
              this.expandByPoint(Ie));
        else
          (void 0 !== t.boundingBox
            ? (null === t.boundingBox && t.computeBoundingBox(), Me.copy(t.boundingBox))
            : (null === s.boundingBox && s.computeBoundingBox(), Me.copy(s.boundingBox)),
            Me.applyMatrix4(t.matrixWorld),
            this.union(Me));
      }
      const i = t.children;
      for (let t = 0, s = i.length; t < s; t++) this.expandByObject(i[t], e);
      return this;
    }
    containsPoint(t) {
      return (
        t.x >= this.min.x &&
        t.x <= this.max.x &&
        t.y >= this.min.y &&
        t.y <= this.max.y &&
        t.z >= this.min.z &&
        t.z <= this.max.z
      );
    }
    containsBox(t) {
      return (
        this.min.x <= t.min.x &&
        t.max.x <= this.max.x &&
        this.min.y <= t.min.y &&
        t.max.y <= this.max.y &&
        this.min.z <= t.min.z &&
        t.max.z <= this.max.z
      );
    }
    getParameter(t, e) {
      return e.set(
        (t.x - this.min.x) / (this.max.x - this.min.x),
        (t.y - this.min.y) / (this.max.y - this.min.y),
        (t.z - this.min.z) / (this.max.z - this.min.z)
      );
    }
    intersectsBox(t) {
      return (
        t.max.x >= this.min.x &&
        t.min.x <= this.max.x &&
        t.max.y >= this.min.y &&
        t.min.y <= this.max.y &&
        t.max.z >= this.min.z &&
        t.min.z <= this.max.z
      );
    }
    intersectsSphere(t) {
      return (this.clampPoint(t.center, Ie), Ie.distanceToSquared(t.center) <= t.radius * t.radius);
    }
    intersectsPlane(t) {
      let e, s;
      return (
        t.normal.x > 0
          ? ((e = t.normal.x * this.min.x), (s = t.normal.x * this.max.x))
          : ((e = t.normal.x * this.max.x), (s = t.normal.x * this.min.x)),
        t.normal.y > 0
          ? ((e += t.normal.y * this.min.y), (s += t.normal.y * this.max.y))
          : ((e += t.normal.y * this.max.y), (s += t.normal.y * this.min.y)),
        t.normal.z > 0
          ? ((e += t.normal.z * this.min.z), (s += t.normal.z * this.max.z))
          : ((e += t.normal.z * this.max.z), (s += t.normal.z * this.min.z)),
        e <= -t.constant && s >= -t.constant
      );
    }
    intersectsTriangle(t) {
      if (this.isEmpty()) return !1;
      (this.getCenter(Be),
        Pe.subVectors(this.max, Be),
        Fe.subVectors(t.a, Be),
        Le.subVectors(t.b, Be),
        ze.subVectors(t.c, Be),
        Ae.subVectors(Le, Fe),
        Te.subVectors(ze, Le),
        Ve.subVectors(Fe, ze));
      let e = [
        0,
        -Ae.z,
        Ae.y,
        0,
        -Te.z,
        Te.y,
        0,
        -Ve.z,
        Ve.y,
        Ae.z,
        0,
        -Ae.x,
        Te.z,
        0,
        -Te.x,
        Ve.z,
        0,
        -Ve.x,
        -Ae.y,
        Ae.x,
        0,
        -Te.y,
        Te.x,
        0,
        -Ve.y,
        Ve.x,
        0,
      ];
      return (
        !!ke(e, Fe, Le, ze, Pe) &&
        ((e = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
        !!ke(e, Fe, Le, ze, Pe) && (Ce.crossVectors(Ae, Te), (e = [Ce.x, Ce.y, Ce.z]), ke(e, Fe, Le, ze, Pe)))
      );
    }
    clampPoint(t, e) {
      return e.copy(t).clamp(this.min, this.max);
    }
    distanceToPoint(t) {
      return this.clampPoint(t, Ie).distanceTo(t);
    }
    getBoundingSphere(t) {
      return (
        this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), (t.radius = 0.5 * this.getSize(Ie).length())),
        t
      );
    }
    intersect(t) {
      return (this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this);
    }
    union(t) {
      return (this.min.min(t.min), this.max.max(t.max), this);
    }
    applyMatrix4(t) {
      return (
        this.isEmpty() ||
          (ve[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t),
          ve[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t),
          ve[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t),
          ve[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t),
          ve[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t),
          ve[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t),
          ve[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t),
          ve[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t),
          this.setFromPoints(ve)),
        this
      );
    }
    translate(t) {
      return (this.min.add(t), this.max.add(t), this);
    }
    equals(t) {
      return t.min.equals(this.min) && t.max.equals(this.max);
    }
    toJSON() {
      return { min: this.min.toArray(), max: this.max.toArray() };
    }
    fromJSON(t) {
      return (this.min.fromArray(t.min), this.max.fromArray(t.max), this);
    }
  }
  const ve = [new Ht(), new Ht(), new Ht(), new Ht(), new Ht(), new Ht(), new Ht(), new Ht()],
    Ie = new Ht(),
    Me = new Se(),
    Fe = new Ht(),
    Le = new Ht(),
    ze = new Ht(),
    Ae = new Ht(),
    Te = new Ht(),
    Ve = new Ht(),
    Be = new Ht(),
    Pe = new Ht(),
    Ce = new Ht(),
    Oe = new Ht();
  function ke(t, e, s, i, r) {
    for (let n = 0, o = t.length - 3; n <= o; n += 3) {
      Oe.fromArray(t, n);
      const o = r.x * Math.abs(Oe.x) + r.y * Math.abs(Oe.y) + r.z * Math.abs(Oe.z),
        a = e.dot(Oe),
        h = s.dot(Oe),
        c = i.dot(Oe);
      if (Math.max(-Math.max(a, h, c), Math.min(a, h, c)) > o) return !1;
    }
    return !0;
  }
  const De = new Se(),
    Ee = new Ht(),
    Re = new Ht();
  class Ge {
    constructor(t = new Ht(), e = -1) {
      ((this.isSphere = !0), (this.center = t), (this.radius = e));
    }
    set(t, e) {
      return (this.center.copy(t), (this.radius = e), this);
    }
    setFromPoints(t, e) {
      const s = this.center;
      void 0 !== e ? s.copy(e) : De.setFromPoints(t).getCenter(s);
      let i = 0;
      for (let e = 0, r = t.length; e < r; e++) i = Math.max(i, s.distanceToSquared(t[e]));
      return ((this.radius = Math.sqrt(i)), this);
    }
    copy(t) {
      return (this.center.copy(t.center), (this.radius = t.radius), this);
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return (this.center.set(0, 0, 0), (this.radius = -1), this);
    }
    containsPoint(t) {
      return t.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t) {
      return t.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t) {
      const e = this.radius + t.radius;
      return t.center.distanceToSquared(this.center) <= e * e;
    }
    intersectsBox(t) {
      return t.intersectsSphere(this);
    }
    intersectsPlane(t) {
      return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t, e) {
      const s = this.center.distanceToSquared(t);
      return (
        e.copy(t),
        s > this.radius * this.radius &&
          (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)),
        e
      );
    }
    getBoundingBox(t) {
      return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
    }
    applyMatrix4(t) {
      return (this.center.applyMatrix4(t), (this.radius = this.radius * t.getMaxScaleOnAxis()), this);
    }
    translate(t) {
      return (this.center.add(t), this);
    }
    expandByPoint(t) {
      if (this.isEmpty()) return (this.center.copy(t), (this.radius = 0), this);
      Ee.subVectors(t, this.center);
      const e = Ee.lengthSq();
      if (e > this.radius * this.radius) {
        const t = Math.sqrt(e),
          s = 0.5 * (t - this.radius);
        (this.center.addScaledVector(Ee, s / t), (this.radius += s));
      }
      return this;
    }
    union(t) {
      return t.isEmpty()
        ? this
        : this.isEmpty()
          ? (this.copy(t), this)
          : (!0 === this.center.equals(t.center)
              ? (this.radius = Math.max(this.radius, t.radius))
              : (Re.subVectors(t.center, this.center).setLength(t.radius),
                this.expandByPoint(Ee.copy(t.center).add(Re)),
                this.expandByPoint(Ee.copy(t.center).sub(Re))),
            this);
    }
    equals(t) {
      return t.center.equals(this.center) && t.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { radius: this.radius, center: this.center.toArray() };
    }
    fromJSON(t) {
      return ((this.radius = t.radius), this.center.fromArray(t.center), this);
    }
  }
  const Ue = new Ge(),
    qe = new Ht();
  class Ne {
    constructor(t = new _e(), e = new _e(), s = new _e(), i = new _e(), r = new _e(), n = new _e()) {
      this.planes = [t, e, s, i, r, n];
    }
    set(t, e, s, i, r, n) {
      const o = this.planes;
      return (o[0].copy(t), o[1].copy(e), o[2].copy(s), o[3].copy(i), o[4].copy(r), o[5].copy(n), this);
    }
    copy(t) {
      const e = this.planes;
      for (let s = 0; s < 6; s++) e[s].copy(t.planes[s]);
      return this;
    }
    setFromProjectionMatrix(t, e = 2e3) {
      const s = this.planes,
        i = t.elements,
        r = i[0],
        n = i[1],
        o = i[2],
        a = i[3],
        h = i[4],
        c = i[5],
        l = i[6],
        d = i[7],
        b = i[8],
        u = i[9],
        p = i[10],
        _ = i[11],
        g = i[12],
        f = i[13],
        y = i[14],
        m = i[15];
      if (
        (s[0].setComponents(a - r, d - h, _ - b, m - g).normalize(),
        s[1].setComponents(a + r, d + h, _ + b, m + g).normalize(),
        s[2].setComponents(a + n, d + c, _ + u, m + f).normalize(),
        s[3].setComponents(a - n, d - c, _ - u, m - f).normalize(),
        s[4].setComponents(a - o, d - l, _ - p, m - y).normalize(),
        e === xe)
      )
        s[5].setComponents(a + o, d + l, _ + p, m + y).normalize();
      else {
        if (e !== we) throw new Error('THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: ' + e);
        s[5].setComponents(o, l, p, y).normalize();
      }
      return this;
    }
    intersectsObject(t) {
      if (void 0 !== t.boundingSphere)
        (null === t.boundingSphere && t.computeBoundingSphere(), Ue.copy(t.boundingSphere).applyMatrix4(t.matrixWorld));
      else {
        const e = t.geometry;
        (null === e.boundingSphere && e.computeBoundingSphere(), Ue.copy(e.boundingSphere).applyMatrix4(t.matrixWorld));
      }
      return this.intersectsSphere(Ue);
    }
    intersectsSprite(t) {
      return (
        Ue.center.set(0, 0, 0),
        (Ue.radius = 0.7071067811865476),
        Ue.applyMatrix4(t.matrixWorld),
        this.intersectsSphere(Ue)
      );
    }
    intersectsSphere(t) {
      const e = this.planes,
        s = t.center,
        i = -t.radius;
      for (let t = 0; t < 6; t++) {
        if (e[t].distanceToPoint(s) < i) return !1;
      }
      return !0;
    }
    intersectsBox(t) {
      const e = this.planes;
      for (let s = 0; s < 6; s++) {
        const i = e[s];
        if (
          ((qe.x = i.normal.x > 0 ? t.max.x : t.min.x),
          (qe.y = i.normal.y > 0 ? t.max.y : t.min.y),
          (qe.z = i.normal.z > 0 ? t.max.z : t.min.z),
          i.distanceToPoint(qe) < 0)
        )
          return !1;
      }
      return !0;
    }
    containsPoint(t) {
      const e = this.planes;
      for (let s = 0; s < 6; s++) if (e[s].distanceToPoint(t) < 0) return !1;
      return !0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }
  const We = new Ht(),
    je = new Ht(),
    He = new Ht(),
    Ze = new Ht(),
    Qe = new Ht(),
    Xe = new Ht(),
    Ye = new Ht();
  class $e {
    constructor(t = new Ht(), e = new Ht(0, 0, -1)) {
      ((this.origin = t), (this.direction = e));
    }
    set(t, e) {
      return (this.origin.copy(t), this.direction.copy(e), this);
    }
    copy(t) {
      return (this.origin.copy(t.origin), this.direction.copy(t.direction), this);
    }
    at(t, e) {
      return e.copy(this.origin).addScaledVector(this.direction, t);
    }
    lookAt(t) {
      return (this.direction.copy(t).sub(this.origin).normalize(), this);
    }
    recast(t) {
      return (this.origin.copy(this.at(t, We)), this);
    }
    closestPointToPoint(t, e) {
      e.subVectors(t, this.origin);
      const s = e.dot(this.direction);
      return s < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, s);
    }
    distanceToPoint(t) {
      return Math.sqrt(this.distanceSqToPoint(t));
    }
    distanceSqToPoint(t) {
      const e = We.subVectors(t, this.origin).dot(this.direction);
      return e < 0
        ? this.origin.distanceToSquared(t)
        : (We.copy(this.origin).addScaledVector(this.direction, e), We.distanceToSquared(t));
    }
    distanceSqToSegment(t, e, s, i) {
      (je.copy(t).add(e).multiplyScalar(0.5), He.copy(e).sub(t).normalize(), Ze.copy(this.origin).sub(je));
      const r = 0.5 * t.distanceTo(e),
        n = -this.direction.dot(He),
        o = Ze.dot(this.direction),
        a = -Ze.dot(He),
        h = Ze.lengthSq(),
        c = Math.abs(1 - n * n);
      let l, d, b, u;
      if (c > 0)
        if (((l = n * a - o), (d = n * o - a), (u = r * c), l >= 0))
          if (d >= -u)
            if (d <= u) {
              const t = 1 / c;
              ((l *= t), (d *= t), (b = l * (l + n * d + 2 * o) + d * (n * l + d + 2 * a) + h));
            } else ((d = r), (l = Math.max(0, -(n * d + o))), (b = -l * l + d * (d + 2 * a) + h));
          else ((d = -r), (l = Math.max(0, -(n * d + o))), (b = -l * l + d * (d + 2 * a) + h));
        else
          d <= -u
            ? ((l = Math.max(0, -(-n * r + o))),
              (d = l > 0 ? -r : Math.min(Math.max(-r, -a), r)),
              (b = -l * l + d * (d + 2 * a) + h))
            : d <= u
              ? ((l = 0), (d = Math.min(Math.max(-r, -a), r)), (b = d * (d + 2 * a) + h))
              : ((l = Math.max(0, -(n * r + o))),
                (d = l > 0 ? r : Math.min(Math.max(-r, -a), r)),
                (b = -l * l + d * (d + 2 * a) + h));
      else ((d = n > 0 ? -r : r), (l = Math.max(0, -(n * d + o))), (b = -l * l + d * (d + 2 * a) + h));
      return (s && s.copy(this.origin).addScaledVector(this.direction, l), i && i.copy(je).addScaledVector(He, d), b);
    }
    intersectSphere(t, e) {
      We.subVectors(t.center, this.origin);
      const s = We.dot(this.direction),
        i = We.dot(We) - s * s,
        r = t.radius * t.radius;
      if (i > r) return null;
      const n = Math.sqrt(r - i),
        o = s - n,
        a = s + n;
      return a < 0 ? null : o < 0 ? this.at(a, e) : this.at(o, e);
    }
    intersectsSphere(t) {
      return !(t.radius < 0) && this.distanceSqToPoint(t.center) <= t.radius * t.radius;
    }
    distanceToPlane(t) {
      const e = t.normal.dot(this.direction);
      if (0 === e) return 0 === t.distanceToPoint(this.origin) ? 0 : null;
      const s = -(this.origin.dot(t.normal) + t.constant) / e;
      return s >= 0 ? s : null;
    }
    intersectPlane(t, e) {
      const s = this.distanceToPlane(t);
      return null === s ? null : this.at(s, e);
    }
    intersectsPlane(t) {
      const e = t.distanceToPoint(this.origin);
      if (0 === e) return !0;
      return t.normal.dot(this.direction) * e < 0;
    }
    intersectBox(t, e) {
      let s, i, r, n, o, a;
      const h = 1 / this.direction.x,
        c = 1 / this.direction.y,
        l = 1 / this.direction.z,
        d = this.origin;
      return (
        h >= 0
          ? ((s = (t.min.x - d.x) * h), (i = (t.max.x - d.x) * h))
          : ((s = (t.max.x - d.x) * h), (i = (t.min.x - d.x) * h)),
        c >= 0
          ? ((r = (t.min.y - d.y) * c), (n = (t.max.y - d.y) * c))
          : ((r = (t.max.y - d.y) * c), (n = (t.min.y - d.y) * c)),
        s > n || r > i
          ? null
          : ((r > s || isNaN(s)) && (s = r),
            (n < i || isNaN(i)) && (i = n),
            l >= 0
              ? ((o = (t.min.z - d.z) * l), (a = (t.max.z - d.z) * l))
              : ((o = (t.max.z - d.z) * l), (a = (t.min.z - d.z) * l)),
            s > a || o > i
              ? null
              : ((o > s || s != s) && (s = o), (a < i || i != i) && (i = a), i < 0 ? null : this.at(s >= 0 ? s : i, e)))
      );
    }
    intersectsBox(t) {
      return null !== this.intersectBox(t, We);
    }
    intersectTriangle(t, e, s, i, r) {
      (Qe.subVectors(e, t), Xe.subVectors(s, t), Ye.crossVectors(Qe, Xe));
      let n,
        o = this.direction.dot(Ye);
      if (o > 0) {
        if (i) return null;
        n = 1;
      } else {
        if (!(o < 0)) return null;
        ((n = -1), (o = -o));
      }
      Ze.subVectors(this.origin, t);
      const a = n * this.direction.dot(Xe.crossVectors(Ze, Xe));
      if (a < 0) return null;
      const h = n * this.direction.dot(Qe.cross(Ze));
      if (h < 0) return null;
      if (a + h > o) return null;
      const c = -n * Ze.dot(Ye);
      return c < 0 ? null : this.at(c / o, r);
    }
    applyMatrix4(t) {
      return (this.origin.applyMatrix4(t), this.direction.transformDirection(t), this);
    }
    equals(t) {
      return t.origin.equals(this.origin) && t.direction.equals(this.direction);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }
  class Je {
    constructor(t, e, s, i, r, n, o, a, h, c, l, d, b, u, p, _) {
      ((Je.prototype.isMatrix4 = !0),
        (this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
        void 0 !== t && this.set(t, e, s, i, r, n, o, a, h, c, l, d, b, u, p, _));
    }
    set(t, e, s, i, r, n, o, a, h, c, l, d, b, u, p, _) {
      const g = this.elements;
      return (
        (g[0] = t),
        (g[4] = e),
        (g[8] = s),
        (g[12] = i),
        (g[1] = r),
        (g[5] = n),
        (g[9] = o),
        (g[13] = a),
        (g[2] = h),
        (g[6] = c),
        (g[10] = l),
        (g[14] = d),
        (g[3] = b),
        (g[7] = u),
        (g[11] = p),
        (g[15] = _),
        this
      );
    }
    identity() {
      return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    clone() {
      return new Je().fromArray(this.elements);
    }
    copy(t) {
      const e = this.elements,
        s = t.elements;
      return (
        (e[0] = s[0]),
        (e[1] = s[1]),
        (e[2] = s[2]),
        (e[3] = s[3]),
        (e[4] = s[4]),
        (e[5] = s[5]),
        (e[6] = s[6]),
        (e[7] = s[7]),
        (e[8] = s[8]),
        (e[9] = s[9]),
        (e[10] = s[10]),
        (e[11] = s[11]),
        (e[12] = s[12]),
        (e[13] = s[13]),
        (e[14] = s[14]),
        (e[15] = s[15]),
        this
      );
    }
    copyPosition(t) {
      const e = this.elements,
        s = t.elements;
      return ((e[12] = s[12]), (e[13] = s[13]), (e[14] = s[14]), this);
    }
    setFromMatrix3(t) {
      const e = t.elements;
      return (this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this);
    }
    extractBasis(t, e, s) {
      return (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), s.setFromMatrixColumn(this, 2), this);
    }
    makeBasis(t, e, s) {
      return (this.set(t.x, e.x, s.x, 0, t.y, e.y, s.y, 0, t.z, e.z, s.z, 0, 0, 0, 0, 1), this);
    }
    extractRotation(t) {
      const e = this.elements,
        s = t.elements,
        i = 1 / Ke.setFromMatrixColumn(t, 0).length(),
        r = 1 / Ke.setFromMatrixColumn(t, 1).length(),
        n = 1 / Ke.setFromMatrixColumn(t, 2).length();
      return (
        (e[0] = s[0] * i),
        (e[1] = s[1] * i),
        (e[2] = s[2] * i),
        (e[3] = 0),
        (e[4] = s[4] * r),
        (e[5] = s[5] * r),
        (e[6] = s[6] * r),
        (e[7] = 0),
        (e[8] = s[8] * n),
        (e[9] = s[9] * n),
        (e[10] = s[10] * n),
        (e[11] = 0),
        (e[12] = 0),
        (e[13] = 0),
        (e[14] = 0),
        (e[15] = 1),
        this
      );
    }
    makeRotationFromEuler(t) {
      const e = this.elements,
        s = t.x,
        i = t.y,
        r = t.z,
        n = Math.cos(s),
        o = Math.sin(s),
        a = Math.cos(i),
        h = Math.sin(i),
        c = Math.cos(r),
        l = Math.sin(r);
      if ('XYZ' === t.order) {
        const t = n * c,
          s = n * l,
          i = o * c,
          r = o * l;
        ((e[0] = a * c),
          (e[4] = -a * l),
          (e[8] = h),
          (e[1] = s + i * h),
          (e[5] = t - r * h),
          (e[9] = -o * a),
          (e[2] = r - t * h),
          (e[6] = i + s * h),
          (e[10] = n * a));
      } else if ('YXZ' === t.order) {
        const t = a * c,
          s = a * l,
          i = h * c,
          r = h * l;
        ((e[0] = t + r * o),
          (e[4] = i * o - s),
          (e[8] = n * h),
          (e[1] = n * l),
          (e[5] = n * c),
          (e[9] = -o),
          (e[2] = s * o - i),
          (e[6] = r + t * o),
          (e[10] = n * a));
      } else if ('ZXY' === t.order) {
        const t = a * c,
          s = a * l,
          i = h * c,
          r = h * l;
        ((e[0] = t - r * o),
          (e[4] = -n * l),
          (e[8] = i + s * o),
          (e[1] = s + i * o),
          (e[5] = n * c),
          (e[9] = r - t * o),
          (e[2] = -n * h),
          (e[6] = o),
          (e[10] = n * a));
      } else if ('ZYX' === t.order) {
        const t = n * c,
          s = n * l,
          i = o * c,
          r = o * l;
        ((e[0] = a * c),
          (e[4] = i * h - s),
          (e[8] = t * h + r),
          (e[1] = a * l),
          (e[5] = r * h + t),
          (e[9] = s * h - i),
          (e[2] = -h),
          (e[6] = o * a),
          (e[10] = n * a));
      } else if ('YZX' === t.order) {
        const t = n * a,
          s = n * h,
          i = o * a,
          r = o * h;
        ((e[0] = a * c),
          (e[4] = r - t * l),
          (e[8] = i * l + s),
          (e[1] = l),
          (e[5] = n * c),
          (e[9] = -o * c),
          (e[2] = -h * c),
          (e[6] = s * l + i),
          (e[10] = t - r * l));
      } else if ('XZY' === t.order) {
        const t = n * a,
          s = n * h,
          i = o * a,
          r = o * h;
        ((e[0] = a * c),
          (e[4] = -l),
          (e[8] = h * c),
          (e[1] = t * l + r),
          (e[5] = n * c),
          (e[9] = s * l - i),
          (e[2] = i * l - s),
          (e[6] = o * c),
          (e[10] = r * l + t));
      }
      return ((e[3] = 0), (e[7] = 0), (e[11] = 0), (e[12] = 0), (e[13] = 0), (e[14] = 0), (e[15] = 1), this);
    }
    makeRotationFromQuaternion(t) {
      return this.compose(es, t, ss);
    }
    lookAt(t, e, s) {
      const i = this.elements;
      return (
        ns.subVectors(t, e),
        0 === ns.lengthSq() && (ns.z = 1),
        ns.normalize(),
        is.crossVectors(s, ns),
        0 === is.lengthSq() &&
          (1 === Math.abs(s.z) ? (ns.x += 1e-4) : (ns.z += 1e-4), ns.normalize(), is.crossVectors(s, ns)),
        is.normalize(),
        rs.crossVectors(ns, is),
        (i[0] = is.x),
        (i[4] = rs.x),
        (i[8] = ns.x),
        (i[1] = is.y),
        (i[5] = rs.y),
        (i[9] = ns.y),
        (i[2] = is.z),
        (i[6] = rs.z),
        (i[10] = ns.z),
        this
      );
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      const s = t.elements,
        i = e.elements,
        r = this.elements,
        n = s[0],
        o = s[4],
        a = s[8],
        h = s[12],
        c = s[1],
        l = s[5],
        d = s[9],
        b = s[13],
        u = s[2],
        p = s[6],
        _ = s[10],
        g = s[14],
        f = s[3],
        y = s[7],
        m = s[11],
        x = s[15],
        w = i[0],
        S = i[4],
        v = i[8],
        I = i[12],
        M = i[1],
        F = i[5],
        L = i[9],
        z = i[13],
        A = i[2],
        T = i[6],
        V = i[10],
        B = i[14],
        P = i[3],
        C = i[7],
        O = i[11],
        k = i[15];
      return (
        (r[0] = n * w + o * M + a * A + h * P),
        (r[4] = n * S + o * F + a * T + h * C),
        (r[8] = n * v + o * L + a * V + h * O),
        (r[12] = n * I + o * z + a * B + h * k),
        (r[1] = c * w + l * M + d * A + b * P),
        (r[5] = c * S + l * F + d * T + b * C),
        (r[9] = c * v + l * L + d * V + b * O),
        (r[13] = c * I + l * z + d * B + b * k),
        (r[2] = u * w + p * M + _ * A + g * P),
        (r[6] = u * S + p * F + _ * T + g * C),
        (r[10] = u * v + p * L + _ * V + g * O),
        (r[14] = u * I + p * z + _ * B + g * k),
        (r[3] = f * w + y * M + m * A + x * P),
        (r[7] = f * S + y * F + m * T + x * C),
        (r[11] = f * v + y * L + m * V + x * O),
        (r[15] = f * I + y * z + m * B + x * k),
        this
      );
    }
    multiplyScalar(t) {
      const e = this.elements;
      return (
        (e[0] *= t),
        (e[4] *= t),
        (e[8] *= t),
        (e[12] *= t),
        (e[1] *= t),
        (e[5] *= t),
        (e[9] *= t),
        (e[13] *= t),
        (e[2] *= t),
        (e[6] *= t),
        (e[10] *= t),
        (e[14] *= t),
        (e[3] *= t),
        (e[7] *= t),
        (e[11] *= t),
        (e[15] *= t),
        this
      );
    }
    determinant() {
      const t = this.elements,
        e = t[0],
        s = t[4],
        i = t[8],
        r = t[12],
        n = t[1],
        o = t[5],
        a = t[9],
        h = t[13],
        c = t[2],
        l = t[6],
        d = t[10],
        b = t[14];
      return (
        t[3] * (+r * a * l - i * h * l - r * o * d + s * h * d + i * o * b - s * a * b) +
        t[7] * (+e * a * b - e * h * d + r * n * d - i * n * b + i * h * c - r * a * c) +
        t[11] * (+e * h * l - e * o * b - r * n * l + s * n * b + r * o * c - s * h * c) +
        t[15] * (-i * o * c - e * a * l + e * o * d + i * n * l - s * n * d + s * a * c)
      );
    }
    transpose() {
      const t = this.elements;
      let e;
      return (
        (e = t[1]),
        (t[1] = t[4]),
        (t[4] = e),
        (e = t[2]),
        (t[2] = t[8]),
        (t[8] = e),
        (e = t[6]),
        (t[6] = t[9]),
        (t[9] = e),
        (e = t[3]),
        (t[3] = t[12]),
        (t[12] = e),
        (e = t[7]),
        (t[7] = t[13]),
        (t[13] = e),
        (e = t[11]),
        (t[11] = t[14]),
        (t[14] = e),
        this
      );
    }
    setPosition(t, e, s) {
      const i = this.elements;
      return (
        t.isVector3 ? ((i[12] = t.x), (i[13] = t.y), (i[14] = t.z)) : ((i[12] = t), (i[13] = e), (i[14] = s)),
        this
      );
    }
    invert() {
      const t = this.elements,
        e = t[0],
        s = t[1],
        i = t[2],
        r = t[3],
        n = t[4],
        o = t[5],
        a = t[6],
        h = t[7],
        c = t[8],
        l = t[9],
        d = t[10],
        b = t[11],
        u = t[12],
        p = t[13],
        _ = t[14],
        g = t[15],
        f = l * _ * h - p * d * h + p * a * b - o * _ * b - l * a * g + o * d * g,
        y = u * d * h - c * _ * h - u * a * b + n * _ * b + c * a * g - n * d * g,
        m = c * p * h - u * l * h + u * o * b - n * p * b - c * o * g + n * l * g,
        x = u * l * a - c * p * a - u * o * d + n * p * d + c * o * _ - n * l * _,
        w = e * f + s * y + i * m + r * x;
      if (0 === w) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      const S = 1 / w;
      return (
        (t[0] = f * S),
        (t[1] = (p * d * r - l * _ * r - p * i * b + s * _ * b + l * i * g - s * d * g) * S),
        (t[2] = (o * _ * r - p * a * r + p * i * h - s * _ * h - o * i * g + s * a * g) * S),
        (t[3] = (l * a * r - o * d * r - l * i * h + s * d * h + o * i * b - s * a * b) * S),
        (t[4] = y * S),
        (t[5] = (c * _ * r - u * d * r + u * i * b - e * _ * b - c * i * g + e * d * g) * S),
        (t[6] = (u * a * r - n * _ * r - u * i * h + e * _ * h + n * i * g - e * a * g) * S),
        (t[7] = (n * d * r - c * a * r + c * i * h - e * d * h - n * i * b + e * a * b) * S),
        (t[8] = m * S),
        (t[9] = (u * l * r - c * p * r - u * s * b + e * p * b + c * s * g - e * l * g) * S),
        (t[10] = (n * p * r - u * o * r + u * s * h - e * p * h - n * s * g + e * o * g) * S),
        (t[11] = (c * o * r - n * l * r - c * s * h + e * l * h + n * s * b - e * o * b) * S),
        (t[12] = x * S),
        (t[13] = (c * p * i - u * l * i + u * s * d - e * p * d - c * s * _ + e * l * _) * S),
        (t[14] = (u * o * i - n * p * i - u * s * a + e * p * a + n * s * _ - e * o * _) * S),
        (t[15] = (n * l * i - c * o * i + c * s * a - e * l * a - n * s * d + e * o * d) * S),
        this
      );
    }
    scale(t) {
      const e = this.elements,
        s = t.x,
        i = t.y,
        r = t.z;
      return (
        (e[0] *= s),
        (e[4] *= i),
        (e[8] *= r),
        (e[1] *= s),
        (e[5] *= i),
        (e[9] *= r),
        (e[2] *= s),
        (e[6] *= i),
        (e[10] *= r),
        (e[3] *= s),
        (e[7] *= i),
        (e[11] *= r),
        this
      );
    }
    getMaxScaleOnAxis() {
      const t = this.elements,
        e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
        s = t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
        i = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, s, i));
    }
    makeTranslation(t, e, s) {
      return (
        t.isVector3
          ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1)
          : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, s, 0, 0, 0, 1),
        this
      );
    }
    makeRotationX(t) {
      const e = Math.cos(t),
        s = Math.sin(t);
      return (this.set(1, 0, 0, 0, 0, e, -s, 0, 0, s, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationY(t) {
      const e = Math.cos(t),
        s = Math.sin(t);
      return (this.set(e, 0, s, 0, 0, 1, 0, 0, -s, 0, e, 0, 0, 0, 0, 1), this);
    }
    makeRotationZ(t) {
      const e = Math.cos(t),
        s = Math.sin(t);
      return (this.set(e, -s, 0, 0, s, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
    }
    makeRotationAxis(t, e) {
      const s = Math.cos(e),
        i = Math.sin(e),
        r = 1 - s,
        n = t.x,
        o = t.y,
        a = t.z,
        h = r * n,
        c = r * o;
      return (
        this.set(
          h * n + s,
          h * o - i * a,
          h * a + i * o,
          0,
          h * o + i * a,
          c * o + s,
          c * a - i * n,
          0,
          h * a - i * o,
          c * a + i * n,
          r * a * a + s,
          0,
          0,
          0,
          0,
          1
        ),
        this
      );
    }
    makeScale(t, e, s) {
      return (this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, s, 0, 0, 0, 0, 1), this);
    }
    makeShear(t, e, s, i, r, n) {
      return (this.set(1, s, r, 0, t, 1, n, 0, e, i, 1, 0, 0, 0, 0, 1), this);
    }
    compose(t, e, s) {
      const i = this.elements,
        r = e._x,
        n = e._y,
        o = e._z,
        a = e._w,
        h = r + r,
        c = n + n,
        l = o + o,
        d = r * h,
        b = r * c,
        u = r * l,
        p = n * c,
        _ = n * l,
        g = o * l,
        f = a * h,
        y = a * c,
        m = a * l,
        x = s.x,
        w = s.y,
        S = s.z;
      return (
        (i[0] = (1 - (p + g)) * x),
        (i[1] = (b + m) * x),
        (i[2] = (u - y) * x),
        (i[3] = 0),
        (i[4] = (b - m) * w),
        (i[5] = (1 - (d + g)) * w),
        (i[6] = (_ + f) * w),
        (i[7] = 0),
        (i[8] = (u + y) * S),
        (i[9] = (_ - f) * S),
        (i[10] = (1 - (d + p)) * S),
        (i[11] = 0),
        (i[12] = t.x),
        (i[13] = t.y),
        (i[14] = t.z),
        (i[15] = 1),
        this
      );
    }
    decompose(t, e, s) {
      const i = this.elements;
      let r = Ke.set(i[0], i[1], i[2]).length();
      const n = Ke.set(i[4], i[5], i[6]).length(),
        o = Ke.set(i[8], i[9], i[10]).length();
      (this.determinant() < 0 && (r = -r), (t.x = i[12]), (t.y = i[13]), (t.z = i[14]), ts.copy(this));
      const a = 1 / r,
        h = 1 / n,
        c = 1 / o;
      return (
        (ts.elements[0] *= a),
        (ts.elements[1] *= a),
        (ts.elements[2] *= a),
        (ts.elements[4] *= h),
        (ts.elements[5] *= h),
        (ts.elements[6] *= h),
        (ts.elements[8] *= c),
        (ts.elements[9] *= c),
        (ts.elements[10] *= c),
        e.setFromRotationMatrix(ts),
        (s.x = r),
        (s.y = n),
        (s.z = o),
        this
      );
    }
    makePerspective(t, e, s, i, r, n, o = 2e3) {
      const a = this.elements,
        h = (2 * r) / (e - t),
        c = (2 * r) / (s - i),
        l = (e + t) / (e - t),
        d = (s + i) / (s - i);
      let b, u;
      if (o === xe) ((b = -(n + r) / (n - r)), (u = (-2 * n * r) / (n - r)));
      else {
        if (o !== we) throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + o);
        ((b = -n / (n - r)), (u = (-n * r) / (n - r)));
      }
      return (
        (a[0] = h),
        (a[4] = 0),
        (a[8] = l),
        (a[12] = 0),
        (a[1] = 0),
        (a[5] = c),
        (a[9] = d),
        (a[13] = 0),
        (a[2] = 0),
        (a[6] = 0),
        (a[10] = b),
        (a[14] = u),
        (a[3] = 0),
        (a[7] = 0),
        (a[11] = -1),
        (a[15] = 0),
        this
      );
    }
    makeOrthographic(t, e, s, i, r, n, o = 2e3) {
      const a = this.elements,
        h = 1 / (e - t),
        c = 1 / (s - i),
        l = 1 / (n - r),
        d = (e + t) * h,
        b = (s + i) * c;
      let u, p;
      if (o === xe) ((u = (n + r) * l), (p = -2 * l));
      else {
        if (o !== we) throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + o);
        ((u = r * l), (p = -1 * l));
      }
      return (
        (a[0] = 2 * h),
        (a[4] = 0),
        (a[8] = 0),
        (a[12] = -d),
        (a[1] = 0),
        (a[5] = 2 * c),
        (a[9] = 0),
        (a[13] = -b),
        (a[2] = 0),
        (a[6] = 0),
        (a[10] = p),
        (a[14] = -u),
        (a[3] = 0),
        (a[7] = 0),
        (a[11] = 0),
        (a[15] = 1),
        this
      );
    }
    equals(t) {
      const e = this.elements,
        s = t.elements;
      for (let t = 0; t < 16; t++) if (e[t] !== s[t]) return !1;
      return !0;
    }
    fromArray(t, e = 0) {
      for (let s = 0; s < 16; s++) this.elements[s] = t[s + e];
      return this;
    }
    toArray(t = [], e = 0) {
      const s = this.elements;
      return (
        (t[e] = s[0]),
        (t[e + 1] = s[1]),
        (t[e + 2] = s[2]),
        (t[e + 3] = s[3]),
        (t[e + 4] = s[4]),
        (t[e + 5] = s[5]),
        (t[e + 6] = s[6]),
        (t[e + 7] = s[7]),
        (t[e + 8] = s[8]),
        (t[e + 9] = s[9]),
        (t[e + 10] = s[10]),
        (t[e + 11] = s[11]),
        (t[e + 12] = s[12]),
        (t[e + 13] = s[13]),
        (t[e + 14] = s[14]),
        (t[e + 15] = s[15]),
        t
      );
    }
  }
  const Ke = new Ht(),
    ts = new Je(),
    es = new Ht(0, 0, 0),
    ss = new Ht(1, 1, 1),
    is = new Ht(),
    rs = new Ht(),
    ns = new Ht();
  class os {
    constructor(t = 0, e = 0) {
      ((os.prototype.isVector2 = !0), (this.x = t), (this.y = e));
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, e) {
      return ((this.x = t), (this.y = e), this);
    }
    setScalar(t) {
      return ((this.x = t), (this.y = t), this);
    }
    setX(t) {
      return ((this.x = t), this);
    }
    setY(t) {
      return ((this.y = t), this);
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        default:
          throw new Error('index is out of range: ' + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error('index is out of range: ' + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return ((this.x = t.x), (this.y = t.y), this);
    }
    add(t) {
      return ((this.x += t.x), (this.y += t.y), this);
    }
    addScalar(t) {
      return ((this.x += t), (this.y += t), this);
    }
    addVectors(t, e) {
      return ((this.x = t.x + e.x), (this.y = t.y + e.y), this);
    }
    addScaledVector(t, e) {
      return ((this.x += t.x * e), (this.y += t.y * e), this);
    }
    sub(t) {
      return ((this.x -= t.x), (this.y -= t.y), this);
    }
    subScalar(t) {
      return ((this.x -= t), (this.y -= t), this);
    }
    subVectors(t, e) {
      return ((this.x = t.x - e.x), (this.y = t.y - e.y), this);
    }
    multiply(t) {
      return ((this.x *= t.x), (this.y *= t.y), this);
    }
    multiplyScalar(t) {
      return ((this.x *= t), (this.y *= t), this);
    }
    divide(t) {
      return ((this.x /= t.x), (this.y /= t.y), this);
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      const e = this.x,
        s = this.y,
        i = t.elements;
      return ((this.x = i[0] * e + i[3] * s + i[6]), (this.y = i[1] * e + i[4] * s + i[7]), this);
    }
    min(t) {
      return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), this);
    }
    max(t) {
      return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), this);
    }
    clamp(t, e) {
      return ((this.x = Nt(this.x, t.x, e.x)), (this.y = Nt(this.y, t.y, e.y)), this);
    }
    clampScalar(t, e) {
      return ((this.x = Nt(this.x, t, e)), (this.y = Nt(this.y, t, e)), this);
    }
    clampLength(t, e) {
      const s = this.length();
      return this.divideScalar(s || 1).multiplyScalar(Nt(s, t, e));
    }
    floor() {
      return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this);
    }
    ceil() {
      return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this);
    }
    round() {
      return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this);
    }
    roundToZero() {
      return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), this);
    }
    negate() {
      return ((this.x = -this.x), (this.y = -this.y), this);
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      const e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (0 === e) return Math.PI / 2;
      const s = this.dot(t) / e;
      return Math.acos(Nt(s, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      const e = this.x - t.x,
        s = this.y - t.y;
      return e * e + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), this);
    }
    lerpVectors(t, e, s) {
      return ((this.x = t.x + (e.x - t.x) * s), (this.y = t.y + (e.y - t.y) * s), this);
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, e = 0) {
      return ((this.x = t[e]), (this.y = t[e + 1]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.x), (t[e + 1] = this.y), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.x = t.getX(e)), (this.y = t.getY(e)), this);
    }
    rotateAround(t, e) {
      const s = Math.cos(e),
        i = Math.sin(e),
        r = this.x - t.x,
        n = this.y - t.y;
      return ((this.x = r * s - n * i + t.x), (this.y = r * i + n * s + t.y), this);
    }
    random() {
      return ((this.x = Math.random()), (this.y = Math.random()), this);
    }
    *[Symbol.iterator]() {
      (yield this.x, yield this.y);
    }
  }
  const as = new Ht(),
    hs = new Ht();
  class cs {
    constructor(t = new Ht(), e = new Ht()) {
      ((this.start = t), (this.end = e));
    }
    set(t, e) {
      return (this.start.copy(t), this.end.copy(e), this);
    }
    copy(t) {
      return (this.start.copy(t.start), this.end.copy(t.end), this);
    }
    getCenter(t) {
      return t.addVectors(this.start, this.end).multiplyScalar(0.5);
    }
    delta(t) {
      return t.subVectors(this.end, this.start);
    }
    distanceSq() {
      return this.start.distanceToSquared(this.end);
    }
    distance() {
      return this.start.distanceTo(this.end);
    }
    at(t, e) {
      return this.delta(e).multiplyScalar(t).add(this.start);
    }
    closestPointToPointParameter(t, e) {
      (as.subVectors(t, this.start), hs.subVectors(this.end, this.start));
      const s = hs.dot(hs);
      let i = hs.dot(as) / s;
      return (e && (i = Nt(i, 0, 1)), i);
    }
    closestPointToPoint(t, e, s) {
      const i = this.closestPointToPointParameter(t, e);
      return this.delta(s).multiplyScalar(i).add(this.start);
    }
    applyMatrix4(t) {
      return (this.start.applyMatrix4(t), this.end.applyMatrix4(t), this);
    }
    equals(t) {
      return t.start.equals(this.start) && t.end.equals(this.end);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }
  const ls = {};
  function ds(t) {
    t in ls || ((ls[t] = !0), console.warn(t));
  }
  const bs = new le().set(
      0.4123908,
      0.3575843,
      0.1804808,
      0.212639,
      0.7151687,
      0.0721923,
      0.0193308,
      0.1191948,
      0.9505322
    ),
    us = new le().set(
      3.2409699,
      -1.5373832,
      -0.4986108,
      -0.9692436,
      1.8759675,
      0.0415551,
      0.0556301,
      -0.203977,
      1.0569715
    );
  function ps() {
    const t = {
        enabled: !0,
        workingColorSpace: fe,
        spaces: {},
        convert: function (t, e, s) {
          return !1 !== this.enabled && e !== s && e && s
            ? (this.spaces[e].transfer === me && ((t.r = gs(t.r)), (t.g = gs(t.g)), (t.b = gs(t.b))),
              this.spaces[e].primaries !== this.spaces[s].primaries &&
                (t.applyMatrix3(this.spaces[e].toXYZ), t.applyMatrix3(this.spaces[s].fromXYZ)),
              this.spaces[s].transfer === me && ((t.r = fs(t.r)), (t.g = fs(t.g)), (t.b = fs(t.b))),
              t)
            : t;
        },
        workingToColorSpace: function (t, e) {
          return this.convert(t, this.workingColorSpace, e);
        },
        colorSpaceToWorking: function (t, e) {
          return this.convert(t, e, this.workingColorSpace);
        },
        getPrimaries: function (t) {
          return this.spaces[t].primaries;
        },
        getTransfer: function (t) {
          return '' === t ? ye : this.spaces[t].transfer;
        },
        getLuminanceCoefficients: function (t, e = this.workingColorSpace) {
          return t.fromArray(this.spaces[e].luminanceCoefficients);
        },
        define: function (t) {
          Object.assign(this.spaces, t);
        },
        _getMatrix: function (t, e, s) {
          return t.copy(this.spaces[e].toXYZ).multiply(this.spaces[s].fromXYZ);
        },
        _getDrawingBufferColorSpace: function (t) {
          return this.spaces[t].outputColorSpaceConfig.drawingBufferColorSpace;
        },
        _getUnpackColorSpace: function (t = this.workingColorSpace) {
          return this.spaces[t].workingColorSpaceConfig.unpackColorSpace;
        },
        fromWorkingColorSpace: function (e, s) {
          return (
            ds('THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().'),
            t.workingToColorSpace(e, s)
          );
        },
        toWorkingColorSpace: function (e, s) {
          return (
            ds('THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().'),
            t.colorSpaceToWorking(e, s)
          );
        },
      },
      e = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
      s = [0.2126, 0.7152, 0.0722],
      i = [0.3127, 0.329];
    return (
      t.define({
        [fe]: {
          primaries: e,
          whitePoint: i,
          transfer: ye,
          toXYZ: bs,
          fromXYZ: us,
          luminanceCoefficients: s,
          workingColorSpaceConfig: { unpackColorSpace: ge },
          outputColorSpaceConfig: { drawingBufferColorSpace: ge },
        },
        [ge]: {
          primaries: e,
          whitePoint: i,
          transfer: me,
          toXYZ: bs,
          fromXYZ: us,
          luminanceCoefficients: s,
          outputColorSpaceConfig: { drawingBufferColorSpace: ge },
        },
      }),
      t
    );
  }
  const _s = ps();
  function gs(t) {
    return t < 0.04045 ? 0.0773993808 * t : Math.pow(0.9478672986 * t + 0.0521327014, 2.4);
  }
  function fs(t) {
    return t < 0.0031308 ? 12.92 * t : 1.055 * Math.pow(t, 0.41666) - 0.055;
  }
  const ys = {
      aliceblue: 15792383,
      antiquewhite: 16444375,
      aqua: 65535,
      aquamarine: 8388564,
      azure: 15794175,
      beige: 16119260,
      bisque: 16770244,
      black: 0,
      blanchedalmond: 16772045,
      blue: 255,
      blueviolet: 9055202,
      brown: 10824234,
      burlywood: 14596231,
      cadetblue: 6266528,
      chartreuse: 8388352,
      chocolate: 13789470,
      coral: 16744272,
      cornflowerblue: 6591981,
      cornsilk: 16775388,
      crimson: 14423100,
      cyan: 65535,
      darkblue: 139,
      darkcyan: 35723,
      darkgoldenrod: 12092939,
      darkgray: 11119017,
      darkgreen: 25600,
      darkgrey: 11119017,
      darkkhaki: 12433259,
      darkmagenta: 9109643,
      darkolivegreen: 5597999,
      darkorange: 16747520,
      darkorchid: 10040012,
      darkred: 9109504,
      darksalmon: 15308410,
      darkseagreen: 9419919,
      darkslateblue: 4734347,
      darkslategray: 3100495,
      darkslategrey: 3100495,
      darkturquoise: 52945,
      darkviolet: 9699539,
      deeppink: 16716947,
      deepskyblue: 49151,
      dimgray: 6908265,
      dimgrey: 6908265,
      dodgerblue: 2003199,
      firebrick: 11674146,
      floralwhite: 16775920,
      forestgreen: 2263842,
      fuchsia: 16711935,
      gainsboro: 14474460,
      ghostwhite: 16316671,
      gold: 16766720,
      goldenrod: 14329120,
      gray: 8421504,
      green: 32768,
      greenyellow: 11403055,
      grey: 8421504,
      honeydew: 15794160,
      hotpink: 16738740,
      indianred: 13458524,
      indigo: 4915330,
      ivory: 16777200,
      khaki: 15787660,
      lavender: 15132410,
      lavenderblush: 16773365,
      lawngreen: 8190976,
      lemonchiffon: 16775885,
      lightblue: 11393254,
      lightcoral: 15761536,
      lightcyan: 14745599,
      lightgoldenrodyellow: 16448210,
      lightgray: 13882323,
      lightgreen: 9498256,
      lightgrey: 13882323,
      lightpink: 16758465,
      lightsalmon: 16752762,
      lightseagreen: 2142890,
      lightskyblue: 8900346,
      lightslategray: 7833753,
      lightslategrey: 7833753,
      lightsteelblue: 11584734,
      lightyellow: 16777184,
      lime: 65280,
      limegreen: 3329330,
      linen: 16445670,
      magenta: 16711935,
      maroon: 8388608,
      mediumaquamarine: 6737322,
      mediumblue: 205,
      mediumorchid: 12211667,
      mediumpurple: 9662683,
      mediumseagreen: 3978097,
      mediumslateblue: 8087790,
      mediumspringgreen: 64154,
      mediumturquoise: 4772300,
      mediumvioletred: 13047173,
      midnightblue: 1644912,
      mintcream: 16121850,
      mistyrose: 16770273,
      moccasin: 16770229,
      navajowhite: 16768685,
      navy: 128,
      oldlace: 16643558,
      olive: 8421376,
      olivedrab: 7048739,
      orange: 16753920,
      orangered: 16729344,
      orchid: 14315734,
      palegoldenrod: 15657130,
      palegreen: 10025880,
      paleturquoise: 11529966,
      palevioletred: 14381203,
      papayawhip: 16773077,
      peachpuff: 16767673,
      peru: 13468991,
      pink: 16761035,
      plum: 14524637,
      powderblue: 11591910,
      purple: 8388736,
      rebeccapurple: 6697881,
      red: 16711680,
      rosybrown: 12357519,
      royalblue: 4286945,
      saddlebrown: 9127187,
      salmon: 16416882,
      sandybrown: 16032864,
      seagreen: 3050327,
      seashell: 16774638,
      sienna: 10506797,
      silver: 12632256,
      skyblue: 8900331,
      slateblue: 6970061,
      slategray: 7372944,
      slategrey: 7372944,
      snow: 16775930,
      springgreen: 65407,
      steelblue: 4620980,
      tan: 13808780,
      teal: 32896,
      thistle: 14204888,
      tomato: 16737095,
      turquoise: 4251856,
      violet: 15631086,
      wheat: 16113331,
      white: 16777215,
      whitesmoke: 16119285,
      yellow: 16776960,
      yellowgreen: 10145074,
    },
    ms = { h: 0, s: 0, l: 0 },
    xs = { h: 0, s: 0, l: 0 };
  function ws(t, e, s) {
    return (
      s < 0 && (s += 1),
      s > 1 && (s -= 1),
      s < 1 / 6 ? t + 6 * (e - t) * s : s < 0.5 ? e : s < 2 / 3 ? t + 6 * (e - t) * (2 / 3 - s) : t
    );
  }
  class Ss {
    constructor(t, e, s) {
      return ((this.isColor = !0), (this.r = 1), (this.g = 1), (this.b = 1), this.set(t, e, s));
    }
    set(t, e, s) {
      if (void 0 === e && void 0 === s) {
        const e = t;
        e && e.isColor
          ? this.copy(e)
          : 'number' == typeof e
            ? this.setHex(e)
            : 'string' == typeof e && this.setStyle(e);
      } else this.setRGB(t, e, s);
      return this;
    }
    setScalar(t) {
      return ((this.r = t), (this.g = t), (this.b = t), this);
    }
    setHex(t, e = ge) {
      return (
        (t = Math.floor(t)),
        (this.r = ((t >> 16) & 255) / 255),
        (this.g = ((t >> 8) & 255) / 255),
        (this.b = (255 & t) / 255),
        _s.colorSpaceToWorking(this, e),
        this
      );
    }
    setRGB(t, e, s, i = _s.workingColorSpace) {
      return ((this.r = t), (this.g = e), (this.b = s), _s.colorSpaceToWorking(this, i), this);
    }
    setHSL(t, e, s, i = _s.workingColorSpace) {
      var r;
      if (((t = ((t % (r = 1)) + r) % r), (e = Nt(e, 0, 1)), (s = Nt(s, 0, 1)), 0 === e)) this.r = this.g = this.b = s;
      else {
        const i = s <= 0.5 ? s * (1 + e) : s + e - s * e,
          r = 2 * s - i;
        ((this.r = ws(r, i, t + 1 / 3)), (this.g = ws(r, i, t)), (this.b = ws(r, i, t - 1 / 3)));
      }
      return (_s.colorSpaceToWorking(this, i), this);
    }
    setStyle(t, e = ge) {
      function s(e) {
        void 0 !== e && parseFloat(e) < 1 && console.warn('THREE.Color: Alpha component of ' + t + ' will be ignored.');
      }
      let i;
      if ((i = /^(\w+)\(([^\)]*)\)/.exec(t))) {
        let r;
        const n = i[1],
          o = i[2];
        switch (n) {
          case 'rgb':
          case 'rgba':
            if ((r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
              return (
                s(r[4]),
                this.setRGB(
                  Math.min(255, parseInt(r[1], 10)) / 255,
                  Math.min(255, parseInt(r[2], 10)) / 255,
                  Math.min(255, parseInt(r[3], 10)) / 255,
                  e
                )
              );
            if ((r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
              return (
                s(r[4]),
                this.setRGB(
                  Math.min(100, parseInt(r[1], 10)) / 100,
                  Math.min(100, parseInt(r[2], 10)) / 100,
                  Math.min(100, parseInt(r[3], 10)) / 100,
                  e
                )
              );
            break;
          case 'hsl':
          case 'hsla':
            if ((r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o)))
              return (s(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e));
            break;
          default:
            console.warn('THREE.Color: Unknown color model ' + t);
        }
      } else if ((i = /^\#([A-Fa-f\d]+)$/.exec(t))) {
        const s = i[1],
          r = s.length;
        if (3 === r)
          return this.setRGB(
            parseInt(s.charAt(0), 16) / 15,
            parseInt(s.charAt(1), 16) / 15,
            parseInt(s.charAt(2), 16) / 15,
            e
          );
        if (6 === r) return this.setHex(parseInt(s, 16), e);
        console.warn('THREE.Color: Invalid hex color ' + t);
      } else if (t && t.length > 0) return this.setColorName(t, e);
      return this;
    }
    setColorName(t, e = ge) {
      const s = ys[t.toLowerCase()];
      return (void 0 !== s ? this.setHex(s, e) : console.warn('THREE.Color: Unknown color ' + t), this);
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t) {
      return ((this.r = t.r), (this.g = t.g), (this.b = t.b), this);
    }
    copySRGBToLinear(t) {
      return ((this.r = gs(t.r)), (this.g = gs(t.g)), (this.b = gs(t.b)), this);
    }
    copyLinearToSRGB(t) {
      return ((this.r = fs(t.r)), (this.g = fs(t.g)), (this.b = fs(t.b)), this);
    }
    convertSRGBToLinear() {
      return (this.copySRGBToLinear(this), this);
    }
    convertLinearToSRGB() {
      return (this.copyLinearToSRGB(this), this);
    }
    getHex(t = ge) {
      return (
        _s.workingToColorSpace(vs.copy(this), t),
        65536 * Math.round(Nt(255 * vs.r, 0, 255)) +
          256 * Math.round(Nt(255 * vs.g, 0, 255)) +
          Math.round(Nt(255 * vs.b, 0, 255))
      );
    }
    getHexString(t = ge) {
      return ('000000' + this.getHex(t).toString(16)).slice(-6);
    }
    getHSL(t, e = _s.workingColorSpace) {
      _s.workingToColorSpace(vs.copy(this), e);
      const s = vs.r,
        i = vs.g,
        r = vs.b,
        n = Math.max(s, i, r),
        o = Math.min(s, i, r);
      let a, h;
      const c = (o + n) / 2;
      if (o === n) ((a = 0), (h = 0));
      else {
        const t = n - o;
        switch (((h = c <= 0.5 ? t / (n + o) : t / (2 - n - o)), n)) {
          case s:
            a = (i - r) / t + (i < r ? 6 : 0);
            break;
          case i:
            a = (r - s) / t + 2;
            break;
          case r:
            a = (s - i) / t + 4;
        }
        a /= 6;
      }
      return ((t.h = a), (t.s = h), (t.l = c), t);
    }
    getRGB(t, e = _s.workingColorSpace) {
      return (_s.workingToColorSpace(vs.copy(this), e), (t.r = vs.r), (t.g = vs.g), (t.b = vs.b), t);
    }
    getStyle(t = ge) {
      _s.workingToColorSpace(vs.copy(this), t);
      const e = vs.r,
        s = vs.g,
        i = vs.b;
      return t !== ge
        ? `color(${t} ${e.toFixed(3)} ${s.toFixed(3)} ${i.toFixed(3)})`
        : `rgb(${Math.round(255 * e)},${Math.round(255 * s)},${Math.round(255 * i)})`;
    }
    offsetHSL(t, e, s) {
      return (this.getHSL(ms), this.setHSL(ms.h + t, ms.s + e, ms.l + s));
    }
    add(t) {
      return ((this.r += t.r), (this.g += t.g), (this.b += t.b), this);
    }
    addColors(t, e) {
      return ((this.r = t.r + e.r), (this.g = t.g + e.g), (this.b = t.b + e.b), this);
    }
    addScalar(t) {
      return ((this.r += t), (this.g += t), (this.b += t), this);
    }
    sub(t) {
      return (
        (this.r = Math.max(0, this.r - t.r)),
        (this.g = Math.max(0, this.g - t.g)),
        (this.b = Math.max(0, this.b - t.b)),
        this
      );
    }
    multiply(t) {
      return ((this.r *= t.r), (this.g *= t.g), (this.b *= t.b), this);
    }
    multiplyScalar(t) {
      return ((this.r *= t), (this.g *= t), (this.b *= t), this);
    }
    lerp(t, e) {
      return ((this.r += (t.r - this.r) * e), (this.g += (t.g - this.g) * e), (this.b += (t.b - this.b) * e), this);
    }
    lerpColors(t, e, s) {
      return (
        (this.r = t.r + (e.r - t.r) * s),
        (this.g = t.g + (e.g - t.g) * s),
        (this.b = t.b + (e.b - t.b) * s),
        this
      );
    }
    lerpHSL(t, e) {
      (this.getHSL(ms), t.getHSL(xs));
      const s = Wt(ms.h, xs.h, e),
        i = Wt(ms.s, xs.s, e),
        r = Wt(ms.l, xs.l, e);
      return (this.setHSL(s, i, r), this);
    }
    setFromVector3(t) {
      return ((this.r = t.x), (this.g = t.y), (this.b = t.z), this);
    }
    applyMatrix3(t) {
      const e = this.r,
        s = this.g,
        i = this.b,
        r = t.elements;
      return (
        (this.r = r[0] * e + r[3] * s + r[6] * i),
        (this.g = r[1] * e + r[4] * s + r[7] * i),
        (this.b = r[2] * e + r[5] * s + r[8] * i),
        this
      );
    }
    equals(t) {
      return t.r === this.r && t.g === this.g && t.b === this.b;
    }
    fromArray(t, e = 0) {
      return ((this.r = t[e]), (this.g = t[e + 1]), (this.b = t[e + 2]), this);
    }
    toArray(t = [], e = 0) {
      return ((t[e] = this.r), (t[e + 1] = this.g), (t[e + 2] = this.b), t);
    }
    fromBufferAttribute(t, e) {
      return ((this.r = t.getX(e)), (this.g = t.getY(e)), (this.b = t.getZ(e)), this);
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      (yield this.r, yield this.g, yield this.b);
    }
  }
  const vs = new Ss();
  Ss.NAMES = ys;
  class Is {
    modelId;
    textureManager;
    postMessage;
    materials;
    constructor(t, e, s) {
      ((this.modelId = t), (this.textureManager = e), (this.postMessage = s), (this.materials = []));
    }
    sendModelMaterials(t) {
      const e = [],
        s = t.geometry(),
        i = s.surfaceMaterialsLength();
      for (let t = 0; t < i; t++) {
        const i = s.surfaceMaterials(t);
        let r = !1,
          n = i.textureId();
        (4294967295 === n && (n = void 0), void 0 !== n && (r = this.textureManager.isTransparent(n)));
        const o = {
          color: new Ss(i.r() / 255, i.g() / 255, i.b() / 255),
          side: i.sidedness(),
          lineStyle: i.lineStyle(),
          textureId: n,
          opacity: i.a() / 255,
          transparent: r || i.a() < 255,
          metalness: i.metallic(),
          roughness: i.roughness(),
        };
        e.push(o);
      }
      return this.sendMaterials(e);
    }
    sendMaterials(t) {
      const e = [],
        s = [];
      t: for (const i of t) {
        for (let t = 0, s = this.materials.length; t < s; t++)
          if (this.equal(i, this.materials[t])) {
            e.push(t);
            continue t;
          }
        (this.materials.push(i), s.push(i), e.push(this.materials.length - 1));
      }
      return (this.postMessage({ type: 5, modelId: this.modelId, materials: s }), e);
    }
    equal(t, e) {
      return (
        (t.color === e.color ||
          (t.color && e.color && t.color.r === e.color.r && t.color.g === e.color.g && t.color.b === e.color.b)) &&
        this.eq(t.opacity, e.opacity, 1) &&
        this.eq(t.side, e.side, v.Single) &&
        this.eq(t.lineStyle, e.lineStyle, g.Normal) &&
        t.lineWidth === e.lineWidth &&
        t.textureId === e.textureId &&
        t.metalness === e.metalness &&
        t.roughness === e.roughness
      );
    }
    eq(t, e, s) {
      return t === e || (void 0 === t && e === s) || (t === s && void 0 === e);
    }
    getMaterial(t) {
      return this.materials[t];
    }
  }
  const Ms = new Set([
      'Uint1Array',
      'Int8Array',
      'Uint8Array',
      'Uint8ClampedArray',
      'Int16Array',
      'Uint16Array',
      'Int32Array',
      'UInt32Array',
      'Float32Array',
      'Float64Array',
    ]),
    Fs = Uint8Array,
    Ls = Symbol('[[Uint1ArrayInternal]]');
  class zs {
    constructor(t, { length: e = null, buffer: s = null, byteOffset: i = 0, byteLength: r = null } = {}) {
      let n;
      s ? (e = 8 * (r || s.byteLength)) : e || (e = 0);
      const o = Fs.BYTES_PER_ELEMENT,
        a = 8 * o,
        h = a - 1,
        c = (function (t) {
          let e = 0;
          for (; (t >>= 1); ) e++;
          return e;
        })(a),
        l = Math.max(1, (e + h) >> c);
      (s ? (n = new Fs(s, i, l)) : ((s = new ArrayBuffer(o * l)), (n = new Fs(s))),
        Object.assign(this, {
          buffer: s,
          byteOffset: i,
          length: e,
          wordSize: a,
          wordCount: l,
          wordSizeMask: h,
          wordSizeShift: c,
          internal: n,
        }));
    }
    toArray() {
      const t = new Uint8Array(this.length);
      for (let e = 0; e < this.wordCount; e++) {
        const s = this.internal[e];
        for (let i = e * this.wordSize; i < (e + 1) * this.wordSize; i++) t[i] = this.getBit(i, s);
      }
      return t;
    }
    getBit(t, e) {
      if (t >= this.length) return;
      const s = t & this.wordSizeMask;
      if (null == e) {
        const s = t >> this.wordSizeShift;
        e = this.internal[s];
      }
      return (e >> s) & 1;
    }
    setBit(t, e) {
      if (t >= this.length) return;
      const s = t >> this.wordSizeShift,
        i = t & this.wordSizeMask,
        r = this.internal[s];
      let n = r;
      return ((n |= e << i), (n &= ~((1 & ~e) << i)), r !== n && (this.internal[s] = n), e);
    }
  }
  class As {
    constructor(t, e = 0, s = null) {
      let i, r, n;
      switch (Cs(t)) {
        case 'Number':
          ((i = t = ~~t), (r = new zs(this, { length: i })));
          break;
        case 'ArrayBuffer':
          r = new zs(this, { buffer: t, byteOffset: e, byteLength: s });
          break;
        case 'Undefined':
        case 'Null':
        case 'RegExp':
        case 'Infinity':
          ((i = 0), (r = new zs(this, { length: i })));
          break;
        default:
          ((n = Bs(t)), (r = new zs(this, { length: n.length })), n.forEach((t, e) => r.setBit(e, Ps(t))));
      }
      this[Ls] = r;
      return new Ts(this);
    }
    static get BYTES_PER_ELEMENT() {
      return 0.125;
    }
    static get name() {
      return 'Uint1Array';
    }
    static get length() {
      return 0;
    }
    static get [Symbol.species]() {
      return this;
    }
    static [Symbol.hasInstance](t) {
      return (t.__proto__ = this);
    }
    static from(t) {
      const e = Bs(t);
      return new As(e);
    }
    static of(...t) {
      return As.from(t);
    }
    get buffer() {
      return this[Ls].buffer;
    }
    get byteLength() {
      return (this.length + 7) >> 3;
    }
    get byteOffset() {
      return this[Ls].byteOffset;
    }
    get length() {
      return this[Ls].length;
    }
    get [Symbol.toStringTag]() {
      return 'Uint1Array';
    }
    copyWithin(t, e = 0, s = this.length) {
      if (!Number.isInteger(t)) return this;
      const i = new Uint8Array(s - e);
      for (let t = e; t < s; t++) i[t - e] = this[t];
      return (this.set(i, t), this);
    }
    entries() {
      return this[Ls].toArray().entries();
    }
    every(...t) {
      return this[Ls].toArray().every(...t);
    }
    fill(t, e = 0, s = this.length) {
      for (let i = e; i < s; i++) this[i] = t;
      return this;
    }
    filter(...t) {
      return new As(this[Ls].toArray().filter(...t));
    }
    find(...t) {
      return this[Ls].toArray().find(...t);
    }
    findIndex(...t) {
      return this[Ls].toArray().findIndex(...t);
    }
    forEach(...t) {
      this[Ls].toArray().forEach(...t);
    }
    includes(...t) {
      return this[Ls].toArray().includes(...t);
    }
    indexOf(...t) {
      return this[Ls].toArray().indexOf(...t);
    }
    join(...t) {
      return this[Ls].toArray().join(...t);
    }
    keys(...t) {
      return this[Ls].toArray().keys(...t);
    }
    lastIndexOf(...t) {
      return this[Ls].toArray().lastIndexOf(...t);
    }
    map(...t) {
      return new As(this[Ls].toArray().map(...t));
    }
    reduce(...t) {
      return this[Ls].toArray().reduce(...t);
    }
    reduceRight(...t) {
      return this[Ls].toArray().reduceRight(...t);
    }
    reverse() {
      const t = this[Ls].toArray().reverse();
      return (this.set(t), this);
    }
    set(t, e = 0) {
      if (!Number.isInteger(e)) return;
      const s = Cs(t);
      if ('Array' !== s && !Ms.has(s)) return;
      const i = Math.min(t.length + e, this.length);
      t = t.map((t) => Ps(t));
      for (let s = e; s < i; s++) this[s] = t[s - e];
    }
    slice(...t) {
      return new As(this[Ls].toArray().slice(...t));
    }
    sort(...t) {
      const e = this[Ls].toArray().sort(...t);
      return (this.set(e), this);
    }
    subarray(...t) {
      return new As(this[Ls].toArray().subarray(...t));
    }
    values(...t) {
      return this[Ls].toArray().values(...t);
    }
    toLocaleString(...t) {
      return Array.from(this).toLocaleString();
    }
    toString() {
      return Array.from(this).toString();
    }
    [Symbol.iterator]() {
      return this[Ls].toArray()[Symbol.iterator]();
    }
    valueOf() {
      return this;
    }
    toJSON() {
      return Array.from(this);
    }
  }
  function Ts(t) {
    const e = t[Ls];
    return new Proxy(t, {
      get(s, i, r) {
        const n = 'string' == typeof i ? parseInt(i) : i;
        return Number.isInteger(n) ? e.getBit(n) : Reflect.get(t, i);
      },
      set(s, i, r, n) {
        const o = 'string' == typeof i ? parseInt(i) : i;
        return Number.isInteger(o) ? (e.setBit(o, Ps(r)), !0) : Reflect.set(t, i, r);
      },
    });
  }
  const Vs = /\[object (\w+)]/;
  function Bs(t) {
    const e = [];
    for (let s of t) {
      const t = Ps(s);
      e.push(t);
    }
    return e;
  }
  function Ps(t) {
    return 'number' != typeof t || Number.isNaN(t) ? new Boolean(t).valueOf() : t % 2;
  }
  function Cs(t) {
    const e = t && t.constructor ? t.constructor.name : null,
      s = Vs.exec(Object.prototype.toString.call(t))[1];
    return s !== e && e ? e : s;
  }
  class Os {
    layers;
    layerVisibilities;
    instance = new ht();
    geometry;
    constructor(t) {
      ((this.geometry = t.geometry()),
        (this.layerVisibilities = new As(this.geometry.layersLength())),
        this.layerVisibilities.fill(1));
    }
    getLayers() {
      if (!this.layers) {
        this.layers = new Array(this.geometry.layersLength());
        for (let t = 0; t < this.geometry.layersLength(); t++) this.layers[t] = this.geometry.layers(t);
      }
      return this.layers;
    }
    findEntityLayers(t) {
      const e = new Set();
      for (let s = 0; s < this.geometry.instancesLength(); s++)
        (this.geometry.instances(s, this.instance),
          t.includes(this.instance.entityId()) && e.add(this.instance.layerId()));
      return Array.from(e);
    }
    getLayerIndex(t) {
      for (let e = 0; e < this.getLayers().length; e++) if (this.getLayers()[e] === t) return e;
    }
    getLayerVisibilities(t) {
      return t.map((t) => 1 === this.layerVisibilities[t]);
    }
    setLayerVisibilities(t, e) {
      for (const s of t) this.layerVisibilities[s] = e ? 1 : 0;
    }
    isVisible(t) {
      return 1 === this.layerVisibilities[t];
    }
  }
  const ks = 'object' == typeof performance && performance && 'function' == typeof performance.now ? performance : Date,
    Ds = new Set(),
    Es = 'object' == typeof process && process ? process : {},
    Rs = (t, e, s, i) => {
      'function' == typeof Es.emitWarning ? Es.emitWarning(t, e, s, i) : console.error(`[${s}] ${e}: ${t}`);
    };
  let Gs = globalThis.AbortController,
    Us = globalThis.AbortSignal;
  if (void 0 === Gs) {
    ((Us = class {
      onabort;
      _onabort = [];
      reason;
      aborted = !1;
      addEventListener(t, e) {
        this._onabort.push(e);
      }
    }),
      (Gs = class {
        constructor() {
          e();
        }
        signal = new Us();
        abort(t) {
          if (!this.signal.aborted) {
            ((this.signal.reason = t), (this.signal.aborted = !0));
            for (const e of this.signal._onabort) e(t);
            this.signal.onabort?.(t);
          }
        }
      }));
    let t = '1' !== Es.env?.LRU_CACHE_IGNORE_AC_WARNING;
    const e = () => {
      t &&
        ((t = !1),
        Rs(
          'AbortController is not defined. If using lru-cache in node 14, load an AbortController polyfill from the `node-abort-controller` package. A minimal polyfill is provided for use by LRUCache.fetch(), but it should not be relied upon in other contexts (eg, passing it to other APIs that use AbortController/AbortSignal might have undesirable effects). You may disable this with LRU_CACHE_IGNORE_AC_WARNING=1 in the env.',
          'NO_ABORT_CONTROLLER',
          'ENOTSUP',
          e
        ));
    };
  }
  const qs = (t) => t && t === Math.floor(t) && t > 0 && isFinite(t),
    Ns = (t) =>
      qs(t)
        ? t <= Math.pow(2, 8)
          ? Uint8Array
          : t <= Math.pow(2, 16)
            ? Uint16Array
            : t <= Math.pow(2, 32)
              ? Uint32Array
              : t <= Number.MAX_SAFE_INTEGER
                ? Ws
                : null
        : null;
  class Ws extends Array {
    constructor(t) {
      (super(t), this.fill(0));
    }
  }
  class js {
    heap;
    length;
    static #t = !1;
    static create(t) {
      const e = Ns(t);
      if (!e) return [];
      js.#t = !0;
      const s = new js(t, e);
      return ((js.#t = !1), s);
    }
    constructor(t, e) {
      if (!js.#t) throw new TypeError('instantiate Stack using Stack.create(n)');
      ((this.heap = new e(t)), (this.length = 0));
    }
    push(t) {
      this.heap[this.length++] = t;
    }
    pop() {
      return this.heap[--this.length];
    }
  }
  class Hs {
    #e;
    #s;
    #i;
    #r;
    #n;
    #o;
    #a;
    ttl;
    ttlResolution;
    ttlAutopurge;
    updateAgeOnGet;
    updateAgeOnHas;
    allowStale;
    noDisposeOnSet;
    noUpdateTTL;
    maxEntrySize;
    sizeCalculation;
    noDeleteOnFetchRejection;
    noDeleteOnStaleGet;
    allowStaleOnFetchAbort;
    allowStaleOnFetchRejection;
    ignoreFetchAbort;
    #h;
    #c;
    #l;
    #d;
    #b;
    #u;
    #p;
    #_;
    #g;
    #f;
    #y;
    #m;
    #x;
    #w;
    #S;
    #v;
    #I;
    #M;
    static unsafeExposeInternals(t) {
      return {
        starts: t.#x,
        ttls: t.#w,
        sizes: t.#m,
        keyMap: t.#l,
        keyList: t.#d,
        valList: t.#b,
        next: t.#u,
        prev: t.#p,
        get head() {
          return t.#_;
        },
        get tail() {
          return t.#g;
        },
        free: t.#f,
        isBackgroundFetch: (e) => t.#F(e),
        backgroundFetch: (e, s, i, r) => t.#L(e, s, i, r),
        moveToTail: (e) => t.#z(e),
        indexes: (e) => t.#A(e),
        rindexes: (e) => t.#T(e),
        isStale: (e) => t.#V(e),
      };
    }
    get max() {
      return this.#e;
    }
    get maxSize() {
      return this.#s;
    }
    get calculatedSize() {
      return this.#c;
    }
    get size() {
      return this.#h;
    }
    get fetchMethod() {
      return this.#o;
    }
    get memoMethod() {
      return this.#a;
    }
    get dispose() {
      return this.#i;
    }
    get onInsert() {
      return this.#r;
    }
    get disposeAfter() {
      return this.#n;
    }
    constructor(t) {
      const {
        max: e = 0,
        ttl: s,
        ttlResolution: i = 1,
        ttlAutopurge: r,
        updateAgeOnGet: n,
        updateAgeOnHas: o,
        allowStale: a,
        dispose: h,
        onInsert: c,
        disposeAfter: l,
        noDisposeOnSet: d,
        noUpdateTTL: b,
        maxSize: u = 0,
        maxEntrySize: p = 0,
        sizeCalculation: _,
        fetchMethod: g,
        memoMethod: f,
        noDeleteOnFetchRejection: y,
        noDeleteOnStaleGet: m,
        allowStaleOnFetchRejection: x,
        allowStaleOnFetchAbort: w,
        ignoreFetchAbort: S,
      } = t;
      if (0 !== e && !qs(e)) throw new TypeError('max option must be a nonnegative integer');
      const v = e ? Ns(e) : Array;
      if (!v) throw new Error('invalid max value: ' + e);
      if (
        ((this.#e = e),
        (this.#s = u),
        (this.maxEntrySize = p || this.#s),
        (this.sizeCalculation = _),
        this.sizeCalculation)
      ) {
        if (!this.#s && !this.maxEntrySize)
          throw new TypeError('cannot set sizeCalculation without setting maxSize or maxEntrySize');
        if ('function' != typeof this.sizeCalculation) throw new TypeError('sizeCalculation set to non-function');
      }
      if (void 0 !== f && 'function' != typeof f) throw new TypeError('memoMethod must be a function if defined');
      if (((this.#a = f), void 0 !== g && 'function' != typeof g))
        throw new TypeError('fetchMethod must be a function if specified');
      if (
        ((this.#o = g),
        (this.#v = !!g),
        (this.#l = new Map()),
        (this.#d = new Array(e).fill(void 0)),
        (this.#b = new Array(e).fill(void 0)),
        (this.#u = new v(e)),
        (this.#p = new v(e)),
        (this.#_ = 0),
        (this.#g = 0),
        (this.#f = js.create(e)),
        (this.#h = 0),
        (this.#c = 0),
        'function' == typeof h && (this.#i = h),
        'function' == typeof c && (this.#r = c),
        'function' == typeof l ? ((this.#n = l), (this.#y = [])) : ((this.#n = void 0), (this.#y = void 0)),
        (this.#S = !!this.#i),
        (this.#M = !!this.#r),
        (this.#I = !!this.#n),
        (this.noDisposeOnSet = !!d),
        (this.noUpdateTTL = !!b),
        (this.noDeleteOnFetchRejection = !!y),
        (this.allowStaleOnFetchRejection = !!x),
        (this.allowStaleOnFetchAbort = !!w),
        (this.ignoreFetchAbort = !!S),
        0 !== this.maxEntrySize)
      ) {
        if (0 !== this.#s && !qs(this.#s)) throw new TypeError('maxSize must be a positive integer if specified');
        if (!qs(this.maxEntrySize)) throw new TypeError('maxEntrySize must be a positive integer if specified');
        this.#B();
      }
      if (
        ((this.allowStale = !!a),
        (this.noDeleteOnStaleGet = !!m),
        (this.updateAgeOnGet = !!n),
        (this.updateAgeOnHas = !!o),
        (this.ttlResolution = qs(i) || 0 === i ? i : 1),
        (this.ttlAutopurge = !!r),
        (this.ttl = s || 0),
        this.ttl)
      ) {
        if (!qs(this.ttl)) throw new TypeError('ttl must be a positive integer if specified');
        this.#P();
      }
      if (0 === this.#e && 0 === this.ttl && 0 === this.#s)
        throw new TypeError('At least one of max, maxSize, or ttl is required');
      if (!this.ttlAutopurge && !this.#e && !this.#s) {
        const t = 'LRU_CACHE_UNBOUNDED';
        if (((t) => !Ds.has(t))(t)) {
          Ds.add(t);
          Rs(
            'TTL caching without ttlAutopurge, max, or maxSize can result in unbounded memory consumption.',
            'UnboundedCacheWarning',
            t,
            Hs
          );
        }
      }
    }
    getRemainingTTL(t) {
      return this.#l.has(t) ? 1 / 0 : 0;
    }
    #P() {
      const t = new Ws(this.#e),
        e = new Ws(this.#e);
      ((this.#w = t),
        (this.#x = e),
        (this.#C = (s, i, r = ks.now()) => {
          if (((e[s] = 0 !== i ? r : 0), (t[s] = i), 0 !== i && this.ttlAutopurge)) {
            const t = setTimeout(() => {
              this.#V(s) && this.#O(this.#d[s], 'expire');
            }, i + 1);
            t.unref && t.unref();
          }
        }),
        (this.#k = (s) => {
          e[s] = 0 !== t[s] ? ks.now() : 0;
        }),
        (this.#D = (r, n) => {
          if (t[n]) {
            const o = t[n],
              a = e[n];
            if (!o || !a) return;
            ((r.ttl = o), (r.start = a), (r.now = s || i()));
            const h = r.now - a;
            r.remainingTTL = o - h;
          }
        }));
      let s = 0;
      const i = () => {
        const t = ks.now();
        if (this.ttlResolution > 0) {
          s = t;
          const e = setTimeout(() => (s = 0), this.ttlResolution);
          e.unref && e.unref();
        }
        return t;
      };
      ((this.getRemainingTTL = (r) => {
        const n = this.#l.get(r);
        if (void 0 === n) return 0;
        const o = t[n],
          a = e[n];
        if (!o || !a) return 1 / 0;
        return o - ((s || i()) - a);
      }),
        (this.#V = (r) => {
          const n = e[r],
            o = t[r];
          return !!o && !!n && (s || i()) - n > o;
        }));
    }
    #k = () => {};
    #D = () => {};
    #C = () => {};
    #V = () => !1;
    #B() {
      const t = new Ws(this.#e);
      ((this.#c = 0),
        (this.#m = t),
        (this.#E = (e) => {
          ((this.#c -= t[e]), (t[e] = 0));
        }),
        (this.#R = (t, e, s, i) => {
          if (this.#F(e)) return 0;
          if (!qs(s)) {
            if (!i)
              throw new TypeError(
                'invalid size value (must be positive integer). When maxSize or maxEntrySize is used, sizeCalculation or size must be set.'
              );
            if ('function' != typeof i) throw new TypeError('sizeCalculation must be a function');
            if (((s = i(e, t)), !qs(s)))
              throw new TypeError('sizeCalculation return invalid (expect positive integer)');
          }
          return s;
        }),
        (this.#G = (e, s, i) => {
          if (((t[e] = s), this.#s)) {
            const s = this.#s - t[e];
            for (; this.#c > s; ) this.#U(!0);
          }
          ((this.#c += t[e]), i && ((i.entrySize = s), (i.totalCalculatedSize = this.#c)));
        }));
    }
    #E = (t) => {};
    #G = (t, e, s) => {};
    #R = (t, e, s, i) => {
      if (s || i) throw new TypeError('cannot set size without setting maxSize or maxEntrySize on cache');
      return 0;
    };
    *#A({ allowStale: t = this.allowStale } = {}) {
      if (this.#h)
        for (let e = this.#g; this.#q(e) && ((!t && this.#V(e)) || (yield e), e !== this.#_); ) e = this.#p[e];
    }
    *#T({ allowStale: t = this.allowStale } = {}) {
      if (this.#h)
        for (let e = this.#_; this.#q(e) && ((!t && this.#V(e)) || (yield e), e !== this.#g); ) e = this.#u[e];
    }
    #q(t) {
      return void 0 !== t && this.#l.get(this.#d[t]) === t;
    }
    *entries() {
      for (const t of this.#A())
        void 0 === this.#b[t] || void 0 === this.#d[t] || this.#F(this.#b[t]) || (yield [this.#d[t], this.#b[t]]);
    }
    *rentries() {
      for (const t of this.#T())
        void 0 === this.#b[t] || void 0 === this.#d[t] || this.#F(this.#b[t]) || (yield [this.#d[t], this.#b[t]]);
    }
    *keys() {
      for (const t of this.#A()) {
        const e = this.#d[t];
        void 0 === e || this.#F(this.#b[t]) || (yield e);
      }
    }
    *rkeys() {
      for (const t of this.#T()) {
        const e = this.#d[t];
        void 0 === e || this.#F(this.#b[t]) || (yield e);
      }
    }
    *values() {
      for (const t of this.#A()) {
        void 0 === this.#b[t] || this.#F(this.#b[t]) || (yield this.#b[t]);
      }
    }
    *rvalues() {
      for (const t of this.#T()) {
        void 0 === this.#b[t] || this.#F(this.#b[t]) || (yield this.#b[t]);
      }
    }
    [Symbol.iterator]() {
      return this.entries();
    }
    [Symbol.toStringTag] = 'LRUCache';
    find(t, e = {}) {
      for (const s of this.#A()) {
        const i = this.#b[s],
          r = this.#F(i) ? i.__staleWhileFetching : i;
        if (void 0 !== r && t(r, this.#d[s], this)) return this.get(this.#d[s], e);
      }
    }
    forEach(t, e = this) {
      for (const s of this.#A()) {
        const i = this.#b[s],
          r = this.#F(i) ? i.__staleWhileFetching : i;
        void 0 !== r && t.call(e, r, this.#d[s], this);
      }
    }
    rforEach(t, e = this) {
      for (const s of this.#T()) {
        const i = this.#b[s],
          r = this.#F(i) ? i.__staleWhileFetching : i;
        void 0 !== r && t.call(e, r, this.#d[s], this);
      }
    }
    purgeStale() {
      let t = !1;
      for (const e of this.#T({ allowStale: !0 })) this.#V(e) && (this.#O(this.#d[e], 'expire'), (t = !0));
      return t;
    }
    info(t) {
      const e = this.#l.get(t);
      if (void 0 === e) return;
      const s = this.#b[e],
        i = this.#F(s) ? s.__staleWhileFetching : s;
      if (void 0 === i) return;
      const r = { value: i };
      if (this.#w && this.#x) {
        const t = this.#w[e],
          s = this.#x[e];
        if (t && s) {
          const e = t - (ks.now() - s);
          ((r.ttl = e), (r.start = Date.now()));
        }
      }
      return (this.#m && (r.size = this.#m[e]), r);
    }
    dump() {
      const t = [];
      for (const e of this.#A({ allowStale: !0 })) {
        const s = this.#d[e],
          i = this.#b[e],
          r = this.#F(i) ? i.__staleWhileFetching : i;
        if (void 0 === r || void 0 === s) continue;
        const n = { value: r };
        if (this.#w && this.#x) {
          n.ttl = this.#w[e];
          const t = ks.now() - this.#x[e];
          n.start = Math.floor(Date.now() - t);
        }
        (this.#m && (n.size = this.#m[e]), t.unshift([s, n]));
      }
      return t;
    }
    load(t) {
      this.clear();
      for (const [e, s] of t) {
        if (s.start) {
          const t = Date.now() - s.start;
          s.start = ks.now() - t;
        }
        this.set(e, s.value, s);
      }
    }
    set(t, e, s = {}) {
      if (void 0 === e) return (this.delete(t), this);
      const {
        ttl: i = this.ttl,
        start: r,
        noDisposeOnSet: n = this.noDisposeOnSet,
        sizeCalculation: o = this.sizeCalculation,
        status: a,
      } = s;
      let { noUpdateTTL: h = this.noUpdateTTL } = s;
      const c = this.#R(t, e, s.size || 0, o);
      if (this.maxEntrySize && c > this.maxEntrySize)
        return (a && ((a.set = 'miss'), (a.maxEntrySizeExceeded = !0)), this.#O(t, 'set'), this);
      let l = 0 === this.#h ? void 0 : this.#l.get(t);
      if (void 0 === l)
        ((l =
          0 === this.#h ? this.#g : 0 !== this.#f.length ? this.#f.pop() : this.#h === this.#e ? this.#U(!1) : this.#h),
          (this.#d[l] = t),
          (this.#b[l] = e),
          this.#l.set(t, l),
          (this.#u[this.#g] = l),
          (this.#p[l] = this.#g),
          (this.#g = l),
          this.#h++,
          this.#G(l, c, a),
          a && (a.set = 'add'),
          (h = !1),
          this.#M && this.#r?.(e, t, 'add'));
      else {
        this.#z(l);
        const s = this.#b[l];
        if (e !== s) {
          if (this.#v && this.#F(s)) {
            s.__abortController.abort(new Error('replaced'));
            const { __staleWhileFetching: e } = s;
            void 0 === e || n || (this.#S && this.#i?.(e, t, 'set'), this.#I && this.#y?.push([e, t, 'set']));
          } else n || (this.#S && this.#i?.(s, t, 'set'), this.#I && this.#y?.push([s, t, 'set']));
          if ((this.#E(l), this.#G(l, c, a), (this.#b[l] = e), a)) {
            a.set = 'replace';
            const t = s && this.#F(s) ? s.__staleWhileFetching : s;
            void 0 !== t && (a.oldValue = t);
          }
        } else a && (a.set = 'update');
        this.#M && this.onInsert?.(e, t, e === s ? 'update' : 'replace');
      }
      if (
        (0 === i || this.#w || this.#P(),
        this.#w && (h || this.#C(l, i, r), a && this.#D(a, l)),
        !n && this.#I && this.#y)
      ) {
        const t = this.#y;
        let e;
        for (; (e = t?.shift()); ) this.#n?.(...e);
      }
      return this;
    }
    pop() {
      try {
        for (; this.#h; ) {
          const t = this.#b[this.#_];
          if ((this.#U(!0), this.#F(t))) {
            if (t.__staleWhileFetching) return t.__staleWhileFetching;
          } else if (void 0 !== t) return t;
        }
      } finally {
        if (this.#I && this.#y) {
          const t = this.#y;
          let e;
          for (; (e = t?.shift()); ) this.#n?.(...e);
        }
      }
    }
    #U(t) {
      const e = this.#_,
        s = this.#d[e],
        i = this.#b[e];
      return (
        this.#v && this.#F(i)
          ? i.__abortController.abort(new Error('evicted'))
          : (this.#S || this.#I) && (this.#S && this.#i?.(i, s, 'evict'), this.#I && this.#y?.push([i, s, 'evict'])),
        this.#E(e),
        t && ((this.#d[e] = void 0), (this.#b[e] = void 0), this.#f.push(e)),
        1 === this.#h ? ((this.#_ = this.#g = 0), (this.#f.length = 0)) : (this.#_ = this.#u[e]),
        this.#l.delete(s),
        this.#h--,
        e
      );
    }
    has(t, e = {}) {
      const { updateAgeOnHas: s = this.updateAgeOnHas, status: i } = e,
        r = this.#l.get(t);
      if (void 0 !== r) {
        const t = this.#b[r];
        if (this.#F(t) && void 0 === t.__staleWhileFetching) return !1;
        if (!this.#V(r)) return (s && this.#k(r), i && ((i.has = 'hit'), this.#D(i, r)), !0);
        i && ((i.has = 'stale'), this.#D(i, r));
      } else i && (i.has = 'miss');
      return !1;
    }
    peek(t, e = {}) {
      const { allowStale: s = this.allowStale } = e,
        i = this.#l.get(t);
      if (void 0 === i || (!s && this.#V(i))) return;
      const r = this.#b[i];
      return this.#F(r) ? r.__staleWhileFetching : r;
    }
    #L(t, e, s, i) {
      const r = void 0 === e ? void 0 : this.#b[e];
      if (this.#F(r)) return r;
      const n = new Gs(),
        { signal: o } = s;
      o?.addEventListener('abort', () => n.abort(o.reason), { signal: n.signal });
      const a = { signal: n.signal, options: s, context: i },
        h = (i, r = !1) => {
          const { aborted: o } = n.signal,
            h = s.ignoreFetchAbort && void 0 !== i;
          if (
            (s.status &&
              (o && !r
                ? ((s.status.fetchAborted = !0),
                  (s.status.fetchError = n.signal.reason),
                  h && (s.status.fetchAbortIgnored = !0))
                : (s.status.fetchResolved = !0)),
            o && !h && !r)
          )
            return c(n.signal.reason);
          const d = l;
          return (
            this.#b[e] === l &&
              (void 0 === i
                ? d.__staleWhileFetching
                  ? (this.#b[e] = d.__staleWhileFetching)
                  : this.#O(t, 'fetch')
                : (s.status && (s.status.fetchUpdated = !0), this.set(t, i, a.options))),
            i
          );
        },
        c = (i) => {
          const { aborted: r } = n.signal,
            o = r && s.allowStaleOnFetchAbort,
            a = o || s.allowStaleOnFetchRejection,
            h = a || s.noDeleteOnFetchRejection,
            c = l;
          if (this.#b[e] === l) {
            !h || void 0 === c.__staleWhileFetching ? this.#O(t, 'fetch') : o || (this.#b[e] = c.__staleWhileFetching);
          }
          if (a)
            return (
              s.status && void 0 !== c.__staleWhileFetching && (s.status.returnedStale = !0),
              c.__staleWhileFetching
            );
          if (c.__returned === c) throw i;
        };
      s.status && (s.status.fetchDispatched = !0);
      const l = new Promise((e, i) => {
          const o = this.#o?.(t, r, a);
          (o && o instanceof Promise && o.then((t) => e(void 0 === t ? void 0 : t), i),
            n.signal.addEventListener('abort', () => {
              (s.ignoreFetchAbort && !s.allowStaleOnFetchAbort) ||
                (e(void 0), s.allowStaleOnFetchAbort && (e = (t) => h(t, !0)));
            }));
        }).then(h, (t) => (s.status && ((s.status.fetchRejected = !0), (s.status.fetchError = t)), c(t))),
        d = Object.assign(l, { __abortController: n, __staleWhileFetching: r, __returned: void 0 });
      return (
        void 0 === e ? (this.set(t, d, { ...a.options, status: void 0 }), (e = this.#l.get(t))) : (this.#b[e] = d),
        d
      );
    }
    #F(t) {
      if (!this.#v) return !1;
      const e = t;
      return (
        !!e && e instanceof Promise && e.hasOwnProperty('__staleWhileFetching') && e.__abortController instanceof Gs
      );
    }
    async fetch(t, e = {}) {
      const {
        allowStale: s = this.allowStale,
        updateAgeOnGet: i = this.updateAgeOnGet,
        noDeleteOnStaleGet: r = this.noDeleteOnStaleGet,
        ttl: n = this.ttl,
        noDisposeOnSet: o = this.noDisposeOnSet,
        size: a = 0,
        sizeCalculation: h = this.sizeCalculation,
        noUpdateTTL: c = this.noUpdateTTL,
        noDeleteOnFetchRejection: l = this.noDeleteOnFetchRejection,
        allowStaleOnFetchRejection: d = this.allowStaleOnFetchRejection,
        ignoreFetchAbort: b = this.ignoreFetchAbort,
        allowStaleOnFetchAbort: u = this.allowStaleOnFetchAbort,
        context: p,
        forceRefresh: _ = !1,
        status: g,
        signal: f,
      } = e;
      if (!this.#v)
        return (
          g && (g.fetch = 'get'),
          this.get(t, { allowStale: s, updateAgeOnGet: i, noDeleteOnStaleGet: r, status: g })
        );
      const y = {
        allowStale: s,
        updateAgeOnGet: i,
        noDeleteOnStaleGet: r,
        ttl: n,
        noDisposeOnSet: o,
        size: a,
        sizeCalculation: h,
        noUpdateTTL: c,
        noDeleteOnFetchRejection: l,
        allowStaleOnFetchRejection: d,
        allowStaleOnFetchAbort: u,
        ignoreFetchAbort: b,
        status: g,
        signal: f,
      };
      let m = this.#l.get(t);
      if (void 0 === m) {
        g && (g.fetch = 'miss');
        const e = this.#L(t, m, y, p);
        return (e.__returned = e);
      }
      {
        const e = this.#b[m];
        if (this.#F(e)) {
          const t = s && void 0 !== e.__staleWhileFetching;
          return (
            g && ((g.fetch = 'inflight'), t && (g.returnedStale = !0)),
            t ? e.__staleWhileFetching : (e.__returned = e)
          );
        }
        const r = this.#V(m);
        if (!_ && !r) return (g && (g.fetch = 'hit'), this.#z(m), i && this.#k(m), g && this.#D(g, m), e);
        const n = this.#L(t, m, y, p),
          o = void 0 !== n.__staleWhileFetching && s;
        return (
          g && ((g.fetch = r ? 'stale' : 'refresh'), o && r && (g.returnedStale = !0)),
          o ? n.__staleWhileFetching : (n.__returned = n)
        );
      }
    }
    async forceFetch(t, e = {}) {
      const s = await this.fetch(t, e);
      if (void 0 === s) throw new Error('fetch() returned undefined');
      return s;
    }
    memo(t, e = {}) {
      const s = this.#a;
      if (!s) throw new Error('no memoMethod provided to constructor');
      const { context: i, forceRefresh: r, ...n } = e,
        o = this.get(t, n);
      if (!r && void 0 !== o) return o;
      const a = s(t, o, { options: n, context: i });
      return (this.set(t, a, n), a);
    }
    get(t, e = {}) {
      const {
          allowStale: s = this.allowStale,
          updateAgeOnGet: i = this.updateAgeOnGet,
          noDeleteOnStaleGet: r = this.noDeleteOnStaleGet,
          status: n,
        } = e,
        o = this.#l.get(t);
      if (void 0 !== o) {
        const e = this.#b[o],
          a = this.#F(e);
        return (
          n && this.#D(n, o),
          this.#V(o)
            ? (n && (n.get = 'stale'),
              a
                ? (n && s && void 0 !== e.__staleWhileFetching && (n.returnedStale = !0),
                  s ? e.__staleWhileFetching : void 0)
                : (r || this.#O(t, 'expire'), n && s && (n.returnedStale = !0), s ? e : void 0))
            : (n && (n.get = 'hit'), a ? e.__staleWhileFetching : (this.#z(o), i && this.#k(o), e))
        );
      }
      n && (n.get = 'miss');
    }
    #N(t, e) {
      ((this.#p[e] = t), (this.#u[t] = e));
    }
    #z(t) {
      t !== this.#g &&
        (t === this.#_ ? (this.#_ = this.#u[t]) : this.#N(this.#p[t], this.#u[t]), this.#N(this.#g, t), (this.#g = t));
    }
    delete(t) {
      return this.#O(t, 'delete');
    }
    #O(t, e) {
      let s = !1;
      if (0 !== this.#h) {
        const i = this.#l.get(t);
        if (void 0 !== i)
          if (((s = !0), 1 === this.#h)) this.#W(e);
          else {
            this.#E(i);
            const s = this.#b[i];
            if (
              (this.#F(s)
                ? s.__abortController.abort(new Error('deleted'))
                : (this.#S || this.#I) && (this.#S && this.#i?.(s, t, e), this.#I && this.#y?.push([s, t, e])),
              this.#l.delete(t),
              (this.#d[i] = void 0),
              (this.#b[i] = void 0),
              i === this.#g)
            )
              this.#g = this.#p[i];
            else if (i === this.#_) this.#_ = this.#u[i];
            else {
              const t = this.#p[i];
              this.#u[t] = this.#u[i];
              const e = this.#u[i];
              this.#p[e] = this.#p[i];
            }
            (this.#h--, this.#f.push(i));
          }
      }
      if (this.#I && this.#y?.length) {
        const t = this.#y;
        let e;
        for (; (e = t?.shift()); ) this.#n?.(...e);
      }
      return s;
    }
    clear() {
      return this.#W('delete');
    }
    #W(t) {
      for (const e of this.#T({ allowStale: !0 })) {
        const s = this.#b[e];
        if (this.#F(s)) s.__abortController.abort(new Error('deleted'));
        else {
          const i = this.#d[e];
          (this.#S && this.#i?.(s, i, t), this.#I && this.#y?.push([s, i, t]));
        }
      }
      if (
        (this.#l.clear(),
        this.#b.fill(void 0),
        this.#d.fill(void 0),
        this.#w && this.#x && (this.#w.fill(0), this.#x.fill(0)),
        this.#m && this.#m.fill(0),
        (this.#_ = 0),
        (this.#g = 0),
        (this.#f.length = 0),
        (this.#c = 0),
        (this.#h = 0),
        this.#I && this.#y)
      ) {
        const t = this.#y;
        let e;
        for (; (e = t?.shift()); ) this.#n?.(...e);
      }
    }
  }
  class Zs {
    static POLY = 2197175160;
    static MAX_INT32 = 2147483647;
    static MIN_INT32 = -2147483648;
    intPlaceholder = new Int32Array(1);
    floatPlaceholder = new Float32Array(this.intPlaceholder.buffer);
    bytes = new Uint8Array(this.intPlaceholder.buffer);
    crc = -1;
    add(t) {
      switch (typeof t) {
        case 'number':
          (Number.isInteger(t) && t < Zs.MAX_INT32 && t > Zs.MIN_INT32
            ? (this.intPlaceholder[0] = t)
            : (this.floatPlaceholder[0] = t),
            this.compute());
          break;
        case 'boolean':
          ((this.intPlaceholder[0] = t ? 1 : 0), this.compute());
          break;
        case 'string':
          for (let e = 0; e < t.length; ++e) ((this.intPlaceholder[0] = t.codePointAt(e)), this.compute());
          break;
        case 'object':
          for (const e in t) t.hasOwnProperty(e) && this.add(t[e]);
      }
      return this;
    }
    get() {
      return ~this.crc;
    }
    clear() {
      return ((this.crc = -1), this);
    }
    compute() {
      for (let t = 0; t < 4; ++t) {
        this.crc ^= this.bytes[t];
        for (let t = 0; t < 8; ++t) this.crc = 1 & this.crc ? (this.crc >> 1) ^ Zs.POLY : this.crc >> 1;
      }
    }
  }
  const Qs = 65536;
  function Xs(t, e) {
    if (Array.isArray(t)) for (let s = 0; s < t.length; s++) e(t[s], s);
    else e(t, 0);
  }
  class Ys {
    static zero = Object.freeze(new Ht(0, 0, 0));
    static one = Object.freeze(new Ht(1, 1, 1));
    static up = Object.freeze(new Ht(0, 0, 1));
    static down = Object.freeze(new Ht(0, 0, -1));
    static forward = Object.freeze(new Ht(0, 1, 0));
    static back = Object.freeze(new Ht(0, -1, 0));
    static right = Object.freeze(new Ht(1, 0, 0));
    static left = Object.freeze(new Ht(-1, 0, 0));
    static threejsUp = Object.freeze(new Ht(0, 1, 0));
    static threejsDown = Object.freeze(new Ht(0, -1, 0));
    static threejsForward = Object.freeze(new Ht(0, 0, 1));
    static threejsBack = Object.freeze(new Ht(0, 0, -1));
    static threejsCameraForward = Object.freeze(new Ht(0, 0, -1));
    static threejsCameraBack = Object.freeze(new Ht(0, 0, 1));
  }
  (() => {
    const t = new Ht(),
      e = new Ht();
  })();
  const $s = 32767;
  class Js {
    geometry;
    geometryType;
    snapGeometryType;
    lineLODType = 0;
    geometryPrototypes = new Map();
    static geometries = Js.createCache();
    static _maxCacheSize;
    static createCache(t) {
      return new Hs({
        maxSize: Math.max(t ?? Math.trunc(104857600 * (navigator.deviceMemory ?? 2)), 1),
        sizeCalculation: (t) => {
          const e = Array.isArray(t) ? t.reduce((t, e) => t + e.memSize, 0) : t.memSize;
          return Math.max(e, 1);
        },
      });
    }
    modelGeometryKeys = new Set();
    checksum = new Zs();
    modelIdHash;
    static set maxCacheSize(t) {
      Js._maxCacheSize !== t && (Js.geometries.clear(), (Js.geometries = Js.createCache(t)), (Js._maxCacheSize = t));
    }
    setGeometryPrototype(t, e, s = 0) {
      this.geometryPrototypes.set(this.getCacheKey(t, s), Object.seal(e));
    }
    getCachedGeometryData(t, e = 0) {
      return this.getCachedGeometry(t, e);
    }
    getCachedGeometryDatas(t, e = 0) {
      return this.getCachedGeometry(t, e);
    }
    getCachedGeometry(t, e = 0) {
      const s = this.getCacheKey(t, e);
      let i = Js.geometries.get(s);
      if (!i) {
        const t = this.geometryPrototypes.get(s);
        i = Array.isArray(t) ? t.map((t) => Object.assign({}, t)) : Object.assign({}, t);
      }
      return i;
    }
    getCacheKey(t, e) {
      return this.checksum.clear().add(this.modelIdHash).add(this.geometryType).add(e).add(t).get();
    }
    calculateMemSizeAndCache(t, e, s = 0) {
      Xs(e, (t) => {
        ((t.memSize = t.positions.byteLength),
          t.indices && (t.memSize += t.indices.byteLength),
          t.normals && (t.memSize += t.normals.byteLength),
          t.uvs && (t.memSize += t.uvs.byteLength),
          t.pointUvs && (t.memSize += t.pointUvs.byteLength),
          t.pointSizes && (t.memSize += t.pointSizes.byteLength),
          Object.seal(t));
      });
      const i = this.getCacheKey(t, s);
      (Js.geometries.set(i, e), this.modelGeometryKeys.add(i));
    }
    constructor(t, e) {
      ((this.geometry = e), (this.modelIdHash = this.checksum.clear().add(t).get()));
    }
    dispose() {
      for (const t of this.modelGeometryKeys) Js.geometries.delete(t);
    }
    intersectCapsule(t, e, s) {
      return !1;
    }
  }
  const Ks = new Ht(),
    ti = new Ht(),
    ei = new Ht(),
    si = new _e(),
    ii = new cs(),
    ri = new cs();
  class ni {
    start;
    end;
    radius;
    constructor(t = new Ht(0, 0, 0), e = new Ht(0, 1, 0), s = 1) {
      ((this.start = t), (this.end = e), (this.radius = s));
    }
    clone() {
      return new ni(this.start.clone(), this.end.clone(), this.radius);
    }
    set(t, e, s) {
      return (this.start.copy(t), this.end.copy(e), (this.radius = s), this);
    }
    copy(t) {
      return (this.set(t.start, t.end, t.radius), this);
    }
    getCenter(t) {
      return t.copy(this.end).add(this.start).multiplyScalar(0.5);
    }
    translate(t) {
      return (this.start.add(t), this.end.add(t), this);
    }
    applyMatrix4(t) {
      return (this.start.applyMatrix4(t), this.end.applyMatrix4(t), this);
    }
    checkAABBAxis(t, e, s, i, r, n, o, a, h) {
      return (
        (r - t < h || r - s < h) && (t - n < h || s - n < h) && (o - e < h || o - i < h) && (e - a < h || i - a < h)
      );
    }
    intersectsBox(t) {
      return (
        this.checkAABBAxis(
          this.start.x,
          this.start.y,
          this.end.x,
          this.end.y,
          t.min.x,
          t.max.x,
          t.min.y,
          t.max.y,
          this.radius
        ) &&
        this.checkAABBAxis(
          this.start.x,
          this.start.z,
          this.end.x,
          this.end.z,
          t.min.x,
          t.max.x,
          t.min.z,
          t.max.z,
          this.radius
        ) &&
        this.checkAABBAxis(
          this.start.y,
          this.start.z,
          this.end.y,
          this.end.z,
          t.min.y,
          t.max.y,
          t.min.z,
          t.max.z,
          this.radius
        )
      );
    }
    intersectsTriangle(t, e) {
      ((e.depth = 0), t.getPlane(si));
      const s = si.distanceToPoint(this.start) - this.radius,
        i = si.distanceToPoint(this.end) - this.radius;
      if ((s > 0 && i > 0) || (s < -this.radius && i < -this.radius)) return !1;
      const r = Math.abs(s / (Math.abs(s) + Math.abs(i)));
      if ((Ks.copy(this.start).lerp(this.end, r), t.containsPoint(Ks)))
        return (e.point.copy(Ks), e.normal.copy(si.normal), (e.depth = Math.abs(Math.min(s, i))), !0);
      const n = this.radius * this.radius;
      ii.set(this.start, this.end);
      for (let s = 0; s < 3; s++)
        if (
          (0 === s ? ri.set(t.a, t.b) : 1 === s ? ri.set(t.b, t.c) : ri.set(t.c, t.a),
          oi(ii, ri, ti, ei),
          ti.distanceToSquared(ei) < n)
        )
          return (
            e.point.copy(ei),
            e.normal.copy(ti).sub(ei).normalize(),
            (e.depth = this.radius - ti.distanceTo(ei)),
            !0
          );
      return !1;
    }
  }
  const oi = (() => {
    const t = new Ht(),
      e = new Ht(),
      s = new Ht();
    return (i, r, n, o) => {
      (t.copy(i.end).sub(i.start), e.copy(r.end).sub(r.start), s.copy(r.start).sub(i.start));
      const a = t.dot(e),
        h = t.dot(t),
        c = e.dot(e),
        l = e.dot(s),
        d = t.dot(s);
      let b, u;
      const p = h * c - a * a;
      if (Math.abs(p) < 1e-10) {
        const t = -l / c,
          e = (a - l) / c;
        Math.abs(t - 0.5) < Math.abs(e - 0.5) ? ((b = 0), (u = t)) : ((b = 1), (u = e));
      } else ((b = (l * a + d * c) / p), (u = (b * a - l) / c));
      ((u = Math.max(0, Math.min(1, u))),
        (b = Math.max(0, Math.min(1, b))),
        n && n.copy(t).multiplyScalar(b).add(i.start),
        o && o.copy(e).multiplyScalar(u).add(r.start));
    };
  })();
  class ai {
    static getTransform = (() => {
      const t = new ot(),
        e = new nt(),
        s = new Je(),
        i = new Je();
      return (r, n, o, a) => {
        (n.entities(r.entityId(), t),
          ai.placementToMatrix4(o.localPlacements(r.localPlacementId(), e), s),
          ai.placementToMatrix4(t.globalPlacement(e), i),
          a.multiplyMatrices(i, s));
      };
    })();
    static setTransform(t, e, s) {
      const i = e.entities(t);
      ai.matrix4ToPlacement(s, i.globalPlacement());
    }
    static getBoundingBox = (() => {
      const t = new s();
      return (e, s) => {
        (e.boundingBox(t), ai.aabbToBox(t, s));
      };
    })();
    static aabbToBox = (() => {
      const t = new e();
      return (e, s) => {
        (e.min(t), s.min.set(hi(t.x()), hi(t.y()), hi(t.z())), e.max(t), s.max.set(hi(t.x()), hi(t.y()), hi(t.z())));
      };
    })();
    static xrefToMatrix4 = (() => {
      const t = new D(),
        e = new D(),
        s = new D(),
        i = new D(),
        r = new D(),
        n = new Ht();
      return (o, a) => (
        o.scale(r),
        o.origin(t),
        o.axisX(e),
        o.axisY(s),
        o.axisZ(i),
        a.set(e.x(), s.x(), i.x(), t.x(), e.y(), s.y(), i.y(), t.y(), e.z(), s.z(), i.z(), t.z(), 0, 0, 0, 1),
        a.scale(n.set(r.x(), r.y(), r.z())),
        a
      );
    })();
    static placementToMatrix4 = (() => {
      const t = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new D(),
        o = new e();
      return (e, a) => (
        e.origin(n),
        t.set(hi(n.x()), hi(n.y()), hi(n.z())),
        e.xAxis(o),
        s.set(hi(o.x()), hi(o.y()), hi(o.z())),
        e.yAxis(o),
        i.set(hi(o.x()), hi(o.y()), hi(o.z())),
        r.crossVectors(s, i),
        a.set(s.x, i.x, r.x, t.x, s.y, i.y, r.y, t.y, s.z, i.z, r.z, t.z, 0, 0, 0, 1),
        a
      );
    })();
    static matrix4ToPlacement = (() => {
      const t = new D(),
        s = new e();
      return (e, i) => {
        const r = i.origin(t);
        (r.mutate_x(e.elements[12]), r.mutate_y(e.elements[13]), r.mutate_z(e.elements[14]));
        const n = i.xAxis(s);
        (n.mutate_x(e.elements[0]), n.mutate_y(e.elements[1]), n.mutate_z(e.elements[2]));
        const o = i.yAxis(s);
        (o.mutate_x(e.elements[4]), o.mutate_y(e.elements[5]), o.mutate_z(e.elements[6]));
      };
    })();
    static getBoundingBoxLongestAxis = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs();
      return (n) => (
        t.copy(n.min),
        e.copy(n.max),
        s.addVectors(t, e).multiplyScalar(0.5),
        n.getSize(i),
        i.x >= i.y && i.x >= i.z
          ? (t.set(t.x, s.y, s.z), e.set(e.x, s.y, s.z))
          : i.y >= i.z
            ? (t.set(s.x, t.y, s.z), e.set(s.x, e.y, s.z))
            : (t.set(s.x, s.y, t.z), e.set(s.x, s.y, e.z)),
        (r.start = t.clone()),
        (r.end = e.clone()),
        r
      );
    })();
    static meshCapsuleIntersect = (() => {
      const t = new ce(),
        e = new Ht(),
        s = new ni(),
        i = { point: new Ht(), normal: new Ht(), depth: 0 };
      return (r, n, o) => {
        s.copy(n);
        let a = !1;
        return (
          Xs(r, (e) => {
            if (e.positions)
              for (let r = 0; r < e.indicesLength / 3; ++r)
                (t.a.fromArray(e.positions, 3 * e.indices[3 * r]),
                  t.b.fromArray(e.positions, 3 * e.indices[3 * r + 1]),
                  t.c.fromArray(e.positions, 3 * e.indices[3 * r + 2]),
                  t.getArea() < 0.05 ||
                    (s.intersectsTriangle(t, i) && ((a = !0), s.translate(i.normal.multiplyScalar(i.depth)))));
          }),
          a && (s.getCenter(o.normal).sub(n.getCenter(e)), (o.depth = o.normal.length()), o.normal.normalize()),
          a
        );
      };
    })();
  }
  function hi(t) {
    return Number.isNaN(t) || !Number.isFinite(t) ? 0 : t;
  }
  class ci extends Js {
    trimbimSettings;
    surfaceSmoothAngle = Math.cos(Math.PI / 10);
  }
  class li extends ci {
    faceCenterPickableMap = new Map();
    get checkSum() {
      return this.checksum;
    }
    get modelIDHash() {
      return this.modelIdHash;
    }
    isFaceCenterPickable(t, e, s, i, r) {
      const n = this.checksum.clear().add(this.modelIdHash).add(e).add(s.x).add(s.y).add(s.z).get();
      let o = this.faceCenterPickableMap.get(n);
      return (void 0 !== o || ((o = this.isCircularFace(t, s, i, r)), this.faceCenterPickableMap.set(n, o)), o);
    }
    isCircularFace = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht();
      let o;
      return (a, h, c, l) => {
        let d;
        const b = l ? l.vertexIndicesLength() : c.length;
        for (let e = 0; e < b; e++) {
          const s = l ? l.vertexIndices(e) : c[e];
          if ((this.getVertex(a, s, t), !d || d < 0.001)) d = t.sub(h).length();
          else if ((n.copy(t.sub(h)), Math.abs(1 - d / n.length()) > 0.01 && n.length() > 0.001)) {
            o = !1;
            break;
          }
          e === b - 1 && (o = !0);
        }
        if (o) {
          if (b > 50) return o;
          if (l)
            for (let n = 0; n < b; n++) {
              const h = l.vertexIndices(n),
                c = 0 === n ? l.vertexIndices(b - 1) : l.vertexIndices(n - 1),
                d = n === b - 1 ? l.vertexIndices(0) : l.vertexIndices(n + 1);
              if (
                (this.getVertex(a, h, t),
                this.getVertex(a, c, e),
                this.getVertex(a, d, i),
                Math.abs(1 - s.subVectors(t, e).length() / r.subVectors(t, i).length()) > 0.01)
              ) {
                o = !1;
                break;
              }
            }
          else
            for (let s = 0; s < b; s++) {
              const i = [];
              this.getVertex(a, c[s], t);
              for (let r = 0; r < b; r++) {
                if (r === s) continue;
                this.getVertex(a, c[r], e);
                const o = n.subVectors(t, e).length();
                o && i.push(o);
              }
              if ((i.sort((t, e) => t - e), Math.abs(1 - i[0] / i[1]) > 0.01)) {
                o = !1;
                break;
              }
            }
        }
        return o;
      };
    })();
    findCenterOnTriangulatedSurface = (() => {
      const t = new Ht(),
        e = new Ht();
      return (s, i) => {
        this.findTrianglesOnSamePlane(s).forEach((r) => {
          const n = new Set(r);
          (e.set(0, 0, 0),
            n.forEach((i) => {
              (this.getVertex(s, i, t), e.addVectors(e, t));
            }),
            e.multiplyScalar(1 / n.size),
            i(e, Array.from(n), void 0));
        });
      };
    })();
    findTrianglesOnSamePlane = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new _e(),
        r = new _e(),
        n = new U(),
        o = [];
      return (a) => {
        const h = (i, r, n, o) => {
            (this.getVertex(a, i, t),
              this.getVertex(a, r, e),
              this.getVertex(a, n, s),
              o.setFromCoplanarPoints(t, e, s));
          },
          c = (t, e, s) => {
            h(t, e, s, i);
            o.find((n) => {
              if (
                (h(n[0], n[1], n[2], r),
                Math.abs(i.constant - r.constant) < 0.001 && i.normal.normalize().dot(r.normal.normalize()) > 0.999)
              )
                return (n.push(t), n.push(e), n.push(s), !0);
            }) || o.push([t, e, s]);
          },
          l = performance.now();
        o.length = 0;
        const d = a instanceof q || a instanceof W || a instanceof Z,
          b = d ? a.outerWiresLength() : a.indicesLength();
        if (d)
          for (let t = 0; t < b; t++) {
            a.outerWires(t, n);
            if (3 !== n.vertexIndicesLength()) continue;
            const e = n.vertexIndices(0),
              s = n.vertexIndices(1),
              i = n.vertexIndices(2);
            if ((o.length ? c(e, s, i) : (o[0] = [e, s, i]), performance.now() - l > 150)) break;
          }
        else
          for (
            let t = 0;
            t < b && (o.length ? c(t, t + 1, t + 2) : (o[0] = [t, t + 1, t + 2]), !(performance.now() - l > 150));
            t += 3
          );
        return o;
      };
    })();
  }
  function di(t, e, s, i, r, n) {
    s = s || 2;
    var o = e && e.length,
      a = o ? e[0] * s : t.length,
      h = bi(t, 0, a, s, !0, i, r);
    if (h && h.next !== h.prev) {
      var c, l, d, b, u, p, _;
      if (
        (o &&
          (h = (function (t, e, s, i, r, n) {
            var o,
              a,
              h,
              c = [];
            for (o = 0, a = e.length; o < a; o++)
              ((h = bi(t, e[o] * i, o < a - 1 ? e[o + 1] * i : t.length, i, !1, r, n)) === h.next && (h.steiner = !0),
                c.push(vi(h)));
            for (c.sort(mi), o = 0; o < c.length; o++) s = ui((s = xi(c[o], s)), s.next);
            return s;
          })(t, e, h, s, i, r)),
        t.length > 80 * s)
      ) {
        ((c = d = t[i]), (l = b = t[r]));
        for (var g = s; g < a; g += s)
          ((u = t[g + i]) < c && (c = u), (p = t[g + r]) < l && (l = p), u > d && (d = u), p > b && (b = p));
        _ = 0 !== (_ = Math.max(d - c, b - l)) ? 1 / _ : 0;
      }
      pi(h, n, s, c, l, _);
    }
  }
  function bi(t, e, s, i, r, n, o) {
    var a, h, c;
    if (
      r ===
      (function (t, e, s, i, r, n) {
        for (var o = 0, a = e, h = s - i; a < s; a += i)
          ((o += (t[h + r] - t[a + r]) * (t[a + n] + t[h + n])), (h = a));
        return o;
      })(t, e, s, i, n, o) >
        0
    )
      for (a = e; a < s; a += i) h = Pi(a, t[a + n], t[a + o], h);
    else for (a = s - i; a >= e; a -= i) h = Pi(a, t[a + n], t[a + o], h);
    return (h && Li(h, h.next) && ((c = h.next), Ci(h), (h = c)), h);
  }
  function ui(t, e) {
    if (!t) return t;
    e || (e = t);
    var s,
      i,
      r = t;
    do {
      if (((s = !1), r.steiner || (!Li(r, r.next) && 0 !== Fi(r.prev, r, r.next)))) r = r.next;
      else {
        if (((i = r.prev), Ci(r), (r = e = i) === r.next)) break;
        s = !0;
      }
    } while (s || r !== e);
    return e;
  }
  function pi(t, e, s, i, r, n, o) {
    if (t) {
      !o &&
        n &&
        (function (t, e, s, i) {
          var r = t;
          do {
            (null === r.z && (r.z = Si(r.x, r.y, e, s, i)), (r.prevZ = r.prev), (r.nextZ = r.next), (r = r.next));
          } while (r !== t);
          ((r.prevZ.nextZ = null),
            (r.prevZ = null),
            (function (t) {
              var e,
                s,
                i,
                r,
                n,
                o,
                a,
                h,
                c = 1;
              do {
                for (s = t, t = null, n = null, o = 0; s; ) {
                  for (o++, i = s, a = 0, e = 0; e < c && (a++, (i = i.nextZ)); e++);
                  for (h = c; a > 0 || (h > 0 && i); )
                    (0 !== a && (0 === h || !i || s.z <= i.z)
                      ? ((r = s), (s = s.nextZ), a--)
                      : ((r = i), (i = i.nextZ), h--),
                      n ? (n.nextZ = r) : (t = r),
                      (r.prevZ = n),
                      (n = r));
                  s = i;
                }
                ((n.nextZ = null), (c *= 2));
              } while (o > 1);
            })(r));
        })(t, i, r, n);
      for (var a, h, c = t; t.prev !== t.next; )
        if (((a = t.prev), (h = t.next), n ? gi(t, i, r, n) : _i(t)))
          (e(a.i / s, t.i / s, h.i / s), Ci(t), (t = h.next), (c = h.next));
        else if ((t = h) === c) {
          o
            ? 1 === o
              ? pi((t = fi(ui(t), e, s)), e, s, i, r, n, 2)
              : 2 === o && yi(t, e, s, i, r, n)
            : pi(ui(t), e, s, i, r, n, 1);
          break;
        }
    }
  }
  function _i(t) {
    var e = t.prev,
      s = t,
      i = t.next;
    if (Fi(e, s, i) >= 0) return !1;
    for (var r = t.next.next; r !== t.prev; ) {
      if (Ii(e.x, e.y, s.x, s.y, i.x, i.y, r.x, r.y) && Fi(r.prev, r, r.next) >= 0) return !1;
      r = r.next;
    }
    return !0;
  }
  function gi(t, e, s, i) {
    var r = t.prev,
      n = t,
      o = t.next;
    if (Fi(r, n, o) >= 0) return !1;
    for (
      var a = r.x < n.x ? (r.x < o.x ? r.x : o.x) : n.x < o.x ? n.x : o.x,
        h = r.y < n.y ? (r.y < o.y ? r.y : o.y) : n.y < o.y ? n.y : o.y,
        c = r.x > n.x ? (r.x > o.x ? r.x : o.x) : n.x > o.x ? n.x : o.x,
        l = r.y > n.y ? (r.y > o.y ? r.y : o.y) : n.y > o.y ? n.y : o.y,
        d = Si(a, h, e, s, i),
        b = Si(c, l, e, s, i),
        u = t.prevZ,
        p = t.nextZ;
      u && u.z >= d && p && p.z <= b;
    ) {
      if (u !== t.prev && u !== t.next && Ii(r.x, r.y, n.x, n.y, o.x, o.y, u.x, u.y) && Fi(u.prev, u, u.next) >= 0)
        return !1;
      if (
        ((u = u.prevZ),
        p !== t.prev && p !== t.next && Ii(r.x, r.y, n.x, n.y, o.x, o.y, p.x, p.y) && Fi(p.prev, p, p.next) >= 0)
      )
        return !1;
      p = p.nextZ;
    }
    for (; u && u.z >= d; ) {
      if (u !== t.prev && u !== t.next && Ii(r.x, r.y, n.x, n.y, o.x, o.y, u.x, u.y) && Fi(u.prev, u, u.next) >= 0)
        return !1;
      u = u.prevZ;
    }
    for (; p && p.z <= b; ) {
      if (p !== t.prev && p !== t.next && Ii(r.x, r.y, n.x, n.y, o.x, o.y, p.x, p.y) && Fi(p.prev, p, p.next) >= 0)
        return !1;
      p = p.nextZ;
    }
    return !0;
  }
  function fi(t, e, s) {
    var i = t;
    do {
      var r = i.prev,
        n = i.next.next;
      (!Li(r, n) &&
        zi(r, i, i.next, n) &&
        Vi(r, n) &&
        Vi(n, r) &&
        (e(r.i / s, i.i / s, n.i / s), Ci(i.next), Ci(i), (i = t = n)),
        (i = i.next));
    } while (i !== t);
    return ui(i);
  }
  function yi(t, e, s, i, r, n) {
    var o = t;
    do {
      for (var a = o.next.next; a !== o.prev; ) {
        if (o.i !== a.i && Mi(o, a)) {
          var h = Bi(o, a);
          return ((o = ui(o, o.next)), (h = ui(h, h.next)), pi(o, e, s, i, r, n), void pi(h, e, s, i, r, n));
        }
        a = a.next;
      }
      o = o.next;
    } while (o !== t);
  }
  function mi(t, e) {
    return t.x - e.x;
  }
  function xi(t, e) {
    var s = (function (t, e) {
      var s,
        i = e,
        r = t.x,
        n = t.y,
        o = -1 / 0;
      do {
        if (n <= i.y && n >= i.next.y && i.next.y !== i.y) {
          var a = i.x + ((n - i.y) * (i.next.x - i.x)) / (i.next.y - i.y);
          if (a <= r && a > o) {
            if (((o = a), a === r)) {
              if (n === i.y) return i;
              if (n === i.next.y) return i.next;
            }
            s = i.x < i.next.x ? i : i.next;
          }
        }
        i = i.next;
      } while (i !== e);
      if (!s) return null;
      if (r === o) return s;
      var h,
        c = s,
        l = s.x,
        d = s.y,
        b = 1 / 0;
      i = s;
      do {
        (r >= i.x &&
          i.x >= l &&
          r !== i.x &&
          Ii(n < d ? r : o, n, l, d, n < d ? o : r, n, i.x, i.y) &&
          ((h = Math.abs(n - i.y) / (r - i.x)),
          Vi(i, t) && (h < b || (h === b && (i.x > s.x || (i.x === s.x && wi(s, i))))) && ((s = i), (b = h))),
          (i = i.next));
      } while (i !== c);
      return s;
    })(t, e);
    if (!s) return e;
    var i = Bi(s, t),
      r = ui(s, s.next);
    return (ui(i, i.next), e === e.next || e === s ? r : e);
  }
  function wi(t, e) {
    return Fi(t.prev, t, e.prev) < 0 && Fi(e.next, t, t.next) < 0;
  }
  function Si(t, e, s, i, r) {
    return (
      (t =
        1431655765 &
        ((t =
          858993459 &
          ((t = 252645135 & ((t = 16711935 & ((t = 32767 * (t - s) * r) | (t << 8))) | (t << 4))) | (t << 2))) |
          (t << 1))) |
      ((e =
        1431655765 &
        ((e =
          858993459 &
          ((e = 252645135 & ((e = 16711935 & ((e = 32767 * (e - i) * r) | (e << 8))) | (e << 4))) | (e << 2))) |
          (e << 1))) <<
        1)
    );
  }
  function vi(t) {
    var e = t,
      s = t;
    do {
      ((e.x < s.x || (e.x === s.x && e.y < s.y)) && (s = e), (e = e.next));
    } while (e !== t);
    return s;
  }
  function Ii(t, e, s, i, r, n, o, a) {
    return (
      (r - o) * (e - a) - (t - o) * (n - a) >= 0 &&
      (t - o) * (i - a) - (s - o) * (e - a) >= 0 &&
      (s - o) * (n - a) - (r - o) * (i - a) >= 0
    );
  }
  function Mi(t, e) {
    return (
      t.next.i !== e.i &&
      t.prev.i !== e.i &&
      !(function (t, e) {
        var s = t;
        do {
          if (s.i !== t.i && s.next.i !== t.i && s.i !== e.i && s.next.i !== e.i && zi(s, s.next, t, e)) return !0;
          s = s.next;
        } while (s !== t);
        return !1;
      })(t, e) &&
      ((Vi(t, e) &&
        Vi(e, t) &&
        (function (t, e) {
          var s = t,
            i = !1,
            r = (t.x + e.x) / 2,
            n = (t.y + e.y) / 2;
          do {
            (s.y > n != s.next.y > n &&
              s.next.y !== s.y &&
              r < ((s.next.x - s.x) * (n - s.y)) / (s.next.y - s.y) + s.x &&
              (i = !i),
              (s = s.next));
          } while (s !== t);
          return i;
        })(t, e) &&
        (Fi(t.prev, t, e.prev) || Fi(t, e.prev, e))) ||
        (Li(t, e) && Fi(t.prev, t, t.next) > 0 && Fi(e.prev, e, e.next) > 0))
    );
  }
  function Fi(t, e, s) {
    return (e.y - t.y) * (s.x - e.x) - (e.x - t.x) * (s.y - e.y);
  }
  function Li(t, e) {
    return t.x === e.x && t.y === e.y;
  }
  function zi(t, e, s, i) {
    var r = Ti(Fi(t, e, s)),
      n = Ti(Fi(t, e, i)),
      o = Ti(Fi(s, i, t)),
      a = Ti(Fi(s, i, e));
    return (
      (r !== n && o !== a) ||
      !(0 !== r || !Ai(t, s, e)) ||
      !(0 !== n || !Ai(t, i, e)) ||
      !(0 !== o || !Ai(s, t, i)) ||
      !(0 !== a || !Ai(s, e, i))
    );
  }
  function Ai(t, e, s) {
    return (
      e.x <= Math.max(t.x, s.x) && e.x >= Math.min(t.x, s.x) && e.y <= Math.max(t.y, s.y) && e.y >= Math.min(t.y, s.y)
    );
  }
  function Ti(t) {
    return t > 0 ? 1 : t < 0 ? -1 : 0;
  }
  function Vi(t, e) {
    return Fi(t.prev, t, t.next) < 0
      ? Fi(t, e, t.next) >= 0 && Fi(t, t.prev, e) >= 0
      : Fi(t, e, t.prev) < 0 || Fi(t, t.next, e) < 0;
  }
  function Bi(t, e) {
    var s = new Oi(t.i, t.x, t.y),
      i = new Oi(e.i, e.x, e.y),
      r = t.next,
      n = e.prev;
    return (
      (t.next = e),
      (e.prev = t),
      (s.next = r),
      (r.prev = s),
      (i.next = s),
      (s.prev = i),
      (n.next = i),
      (i.prev = n),
      i
    );
  }
  function Pi(t, e, s, i) {
    var r = new Oi(t, e, s);
    return (i ? ((r.next = i.next), (r.prev = i), (i.next.prev = r), (i.next = r)) : ((r.prev = r), (r.next = r)), r);
  }
  function Ci(t) {
    ((t.next.prev = t.prev),
      (t.prev.next = t.next),
      t.prevZ && (t.prevZ.nextZ = t.nextZ),
      t.nextZ && (t.nextZ.prevZ = t.prevZ),
      (t.next = t),
      (t.prev = t));
  }
  function Oi(t, e, s) {
    ((this.i = t),
      (this.x = e),
      (this.y = s),
      (this.prev = null),
      (this.next = null),
      (this.z = null),
      (this.prevZ = null),
      (this.nextZ = null),
      (this.steiner = !1));
  }
  var ki;
  !(function (t) {
    ((t[(t.triangle = 3)] = 'triangle'), (t[(t.rectangle = 4)] = 'rectangle'));
  })(ki || (ki = {}));
  class Di extends li {
    snapGeometryType = 0;
    lineLODType = 1;
    maxVertexLength = Qs;
    v0 = new Ht();
    v1 = new Ht();
    v2 = new Ht();
    n1 = new Ht();
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometry(t);
      if (((Array.isArray(s) && !s[0].positions) || !s.positions) && e) {
        const e = this.getBRep(t);
        (this.build(e, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
    createGeometryPrototype = (() => {
      const t = new G(),
        e = new U();
      let s,
        i = 0,
        r = 0,
        n = 0;
      const o = () => {
        const t = { objectType: 0, indicesLength: 3 * n, positionsLength: 3 * (i + r), normalsLength: 3 * (i + r) };
        (this.geometryType === d.BRepWithUV && (t.uvsLength = 2 * (i + r)),
          s ? (Array.isArray(s) ? s.push(t) : (s = [s, t])) : (s = t),
          (n = 0),
          (i = 0),
          (r = 0));
      };
      return (a) => {
        if (0 === a.outerWiresLength()) return { objectType: 0 };
        ((i = 0), (r = 0), (n = 0), (s = void 0));
        for (let s = 0, h = a.outerWiresLength(); s < h; s++) {
          a.outerWires(s, e);
          const h = e.vertexIndicesLength();
          r += h;
          let c = !1;
          for (let e = 0; e < a.innerWiresLength(); e++)
            (a.innerWires(e, t),
              t.outerWire() === s &&
                ((i += t.vertexIndicesLength()), (n += t.vertexIndicesLength()), c && (n += 2), (c = !0)));
          (c ? (n += e.vertexIndicesLength()) : e.vertexIndicesLength() > 2 && (n += e.vertexIndicesLength() - 2),
            i + r + h > this.maxVertexLength && o());
        }
        (n > 0 || i > 0 || r > 0) && o();
        const h = s;
        return ((s = void 0), h);
      };
    })();
    getVertexDataSize(t) {
      return t === d.BRepWithUV ? 5 : t === d.BRepWithNormals ? 6 : 3;
    }
    getBrepData(t, e) {
      const s = t.bb.__offset(t.bb_pos, 8);
      return new Float32Array(t.bb.bytes().buffer, t.bb.__vector(t.bb_pos + s), t.verticesLength() * e);
    }
    build = (() => {
      const t = new U();
      let e,
        s = 0;
      const i = [];
      let r, n;
      const o = { vertex_count: 0, index_count: 0, vertex_length: 0, uv_length: 0, normal_length: 0, normal_count: 0 },
        a = (t) => {
          ((e = Array.isArray(t) ? t[s] : t),
            (e.indices = new Uint16Array(e.indicesLength)),
            (e.positions = new Float32Array(e.positionsLength)),
            (e.normals = new Int16Array(e.normalsLength)),
            (e.uvs = new Float32Array(e.uvsLength)),
            (o.vertex_count = 0),
            (o.index_count = 0),
            (o.vertex_length = 0),
            (o.uv_length = 0),
            (o.normal_length = 0),
            (o.normal_count = 0),
            s++);
        };
      return (h, c) => {
        ((s = 0),
          (e = void 0),
          a(c),
          (i.length = 0),
          (h instanceof q || h instanceof Z) && (this.getOuterWireNormals(h, i), (r = this.getWiresForVertices(h))));
        const l = this.getBrepData(h, this.getVertexDataSize(this.geometryType)),
          d = this.buildHoles(h, i, r);
        for (let s = 0, b = h.outerWiresLength(); s < b; s++) {
          h.outerWires(s, t);
          const b = t.vertexIndicesArray();
          ((h instanceof q || h instanceof Z) && (n = this.getVertexAveragedNormals(b, s, i, r)),
            t.vertexIndicesLength() !== ki.triangle || d.has(s)
              ? t.vertexIndicesLength() !== ki.rectangle || d.has(s)
                ? Ni(b, l, n, s, this.geometryType, e, d, o)
                : Ui(b, l, n, s, this.geometryType, e, o)
              : qi(b, l, n, this.geometryType, e, o),
            o.vertex_length / 3 + t.vertexIndicesLength() > this.maxVertexLength && a(c));
        }
        e = void 0;
      };
    })();
    buildHoles = (() => {
      const t = new e(),
        s = new H(),
        i = new N(),
        r = new G(),
        n = new Map();
      let o;
      return (e, a, h) => {
        n.clear();
        for (let c = 0, l = e.innerWiresLength(); c < l; c++) {
          const l = e.innerWires(c, r).outerWire();
          if (n.has(l)) {
            const t = n.get(l);
            (t.indices.push(t.vertices.length / 3), n.set(l, t));
          } else
            this.geometryType === d.BRepWithUV
              ? n.set(l, { indices: [0], vertices: [], normals: [], uvs: [] })
              : n.set(l, { indices: [0], vertices: [], normals: [] });
          const b = n.get(l);
          this.geometryType !== d.BRepWithNormals &&
            (o = this.getVertexAveragedNormals(r.vertexIndicesArray(), l, a, h));
          for (let n = 0, a = r.vertexIndicesLength(); n < a; n++)
            this.geometryType === d.BRep && e instanceof q
              ? (e.vertices(r.vertexIndices(n), t),
                b.vertices.push(t.x(), t.y(), t.z()),
                b.normals.push(o[3 * n], o[3 * n + 1], o[3 * n + 2]))
              : this.geometryType === d.BRepWithUV && e instanceof Z
                ? (e.vertices(r.vertexIndices(n), s),
                  b.vertices.push(s.position().x(), s.position().y(), s.position().z()),
                  b.uvs.push(s.uv().u(), s.uv().v()),
                  b.normals.push(o[3 * n], o[3 * n + 1], o[3 * n + 2]))
                : this.geometryType === d.BRepWithNormals &&
                  e instanceof W &&
                  (e.vertices(r.vertexIndices(n), i),
                  b.vertices.push(i.position().x(), i.position().y(), i.position().z()),
                  b.normals.push(i.normal().x() * $s, i.normal().y() * $s, i.normal().z() * $s));
        }
        return n;
      };
    })();
    pick(t, e, s) {
      return this.pickFace(t, e);
    }
    pickCenterPoint = (() => {
      const t = new U(),
        e = [],
        s = new G(),
        i = new Map();
      let r,
        n = new Ht();
      return (o, a, h) => {
        ((r = !1), (e.length = 0), i.clear());
        const c = (t, s, i) => {
            t &&
              h.containsPoint(t) &&
              this.isFaceCenterPickable(l, o, t, s, i) &&
              e.push({ point: t.clone(), snapType: 4 });
          },
          l = this.getBRep(o);
        for (let t = 0, e = l.innerWiresLength(); t < e; t++) {
          const e = l.innerWires(t).outerWire();
          i.has(e) ? i.get(e).push(t) : i.set(l.innerWires(t).outerWire(), [t]);
        }
        for (let e = 0, o = l.outerWiresLength(); e < o; e++) {
          if (i.has(e)) {
            i.get(e).forEach((t) => {
              (l.innerWires(t, s), (n = this.getFaceCenter(l, s, void 0)), c(n, void 0, s));
            });
          }
          (l.outerWires(e, t),
            t.vertexIndicesLength() <= 4 || ((n = this.getFaceCenter(l, t, void 0)), (r = !!n || r), c(n, void 0, t)));
        }
        return (r || this.findCenterOnTriangulatedSurface(l, c), e);
      };
    })();
    getFaceCenter = (() => {
      const t = new Ht(),
        e = new Ht();
      return (s, i, r) => {
        const n = i ? i.vertexIndicesLength() : r.length;
        if (!(n < 4)) {
          t.set(0, 0, 0);
          for (let o = 0; o < n; o++) {
            const n = i ? i.vertexIndices(o) : r[o];
            (this.getVertex(s, n, e), t.addVectors(t, e));
          }
          return (t.multiplyScalar(1 / n), t.clone());
        }
      };
    })();
    isTubeLikeShape = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht(),
        o = new U(),
        a = new _e(),
        h = [],
        c = [],
        l = [],
        d = [],
        b = [];
      let u;
      return (p) => {
        const _ = this.getBRep(p);
        ((c.length = 0), (l.length = 0));
        for (let t = 0, e = _.outerWiresLength(); t < e; t++) {
          if ((_.outerWires(t, o), o.vertexIndicesLength() < 4)) return !1;
          (4 === o.vertexIndicesLength() && l.push(t), o.vertexIndicesLength() > 4 && c.push(t));
        }
        if ((0 !== c.length && 2 !== c.length) || l.length < 7) return !1;
        ((h.length = 0), (u = this.getWiresForVertices(_)));
        for (let t = 0, i = l.length; t < i; t++) {
          _.outerWires(l[t], o);
          for (let i = 0, r = o.vertexIndicesLength(); i < r; i++) {
            const n = o.vertexIndices(i),
              a = i === r - 1 ? o.vertexIndices(0) : o.vertexIndices(i + 1);
            (this.getVertex(_, n, e), this.getVertex(_, a, s));
            const l = u.get(n).filter((t) => !c.includes(t)),
              d = u.get(a).filter((t) => !c.includes(t));
            if (h.filter((t) => t.includes(n) && t.includes(a)).length) continue;
            l.filter((t) => -1 !== d.indexOf(t)).filter((e) => e !== t).length && h.push([n, a]);
          }
        }
        (this.getVertex(_, h[0][0], e), this.getVertex(_, h[0][1], s), r.subVectors(e, s).normalize());
        for (let t = 1, i = h.length; t < i; t++) {
          if (
            (this.getVertex(_, h[t][0], e),
            this.getVertex(_, h[t][1], s),
            n.subVectors(e, s).normalize(),
            Math.abs(r.dot(n)) <= 0.999)
          )
            return !1;
          r.dot(n) < -0.999 && (h[t] = [h[t][1], h[t][0]]);
        }
        ((d.length = 0),
          d.push(h[0][0]),
          d.push(h[1][0]),
          d.push(h[2][0]),
          this.getVertex(_, h[0][0], e),
          this.getVertex(_, h[1][0], s),
          this.getVertex(_, h[2][0], i),
          a.setFromCoplanarPoints(e, s, i));
        for (let e = 3, s = h.length; e < s; e++)
          if ((this.getVertex(_, h[e][0], t), d.push(h[e][0]), a.distanceToPoint(t) > 0.001)) return !1;
        const g = this.getFaceCenter(_, void 0, d);
        if (!this.isCircularFace(_, g, d, void 0)) return !1;
        ((b.length = 0),
          b.push(h[0][1]),
          b.push(h[1][1]),
          b.push(h[2][1]),
          this.getVertex(_, h[0][1], e),
          this.getVertex(_, h[1][1], s),
          this.getVertex(_, h[2][1], i),
          a.setFromCoplanarPoints(e, s, i));
        for (let e = 3, s = h.length; e < s; e++)
          if ((this.getVertex(_, h[e][1], t), b.push(h[e][1]), a.distanceToPoint(t) > 0.001)) return !1;
        const f = this.getFaceCenter(_, void 0, b);
        if (!this.isCircularFace(_, f, b, void 0)) return !1;
        if (2 === c.length) {
          (d.sort((t, e) => t - e), b.sort((t, e) => t - e));
          for (const t of c) {
            _.outerWires(t, o);
            const e = Array.from(o.vertexIndicesArray()).sort((t, e) => t - e);
            if (!d.every((t, s) => e[s] === t) && !b.every((t, s) => e[s] === t)) return !1;
          }
        }
        return !0;
      };
    })();
    pickFace = (() => {
      const t = new _e(),
        e = [],
        s = new Map(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht();
      return (o, a) => {
        const h = this.getBRep(o);
        ((e.length = 0), s.clear());
        for (let t = 0; t < h.innerWiresLength(); t++) {
          const e = h.innerWires(t).outerWire();
          s.has(e) ? s.get(e).push(t) : s.set(h.innerWires(t).outerWire(), [t]);
        }
        const c = this.getVertexDataSize(this.geometryType),
          l = this.getBrepData(h, c);
        for (let o = 0, d = h.outerWiresLength(); o < d; o++) {
          const d = h.outerWires(o).vertexIndicesArray();
          (this.v0.set(0, 0, 0), this.v1.set(0, 0, 0), this.v2.set(0, 0, 0), this.n1.set(0, 0, 0));
          if (3 === d.length) {
            let t = d[0],
              s = d[1],
              o = d[2];
            ((t *= c),
              (s *= c),
              (o *= c),
              i.set(l[t], l[t + 1], l[t + 2]),
              r.set(l[s], l[s + 1], l[s + 2]),
              n.set(l[o], l[o + 1], l[o + 2]));
            const h = this.intersectTriangle(a, i, r, n);
            h && e.push(h);
            continue;
          }
          const b = d[0] * c;
          if (
            (this.v0.set(l[b], l[b + 1], l[b + 2]),
            Wi(this.n1, l, d, c),
            t.setFromNormalAndCoplanarPoint(this.n1, this.v0),
            a.intersectPlane(t, this.v1))
          ) {
            if (s.has(o)) {
              const e = s.get(o);
              if (this.insideHole(this.v1, t, e, h, l)) continue;
            }
            this.pointInsidePolygon(this.v1, l, d, c, t) &&
              e.push({ point: this.v1.clone(), normal: t.normal.clone() });
          }
        }
        return e;
      };
    })();
    pickLine = (() => {
      const t = new U(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht(),
        o = [];
      let a;
      return (h, c, l) => {
        const d = this.getBRep(h);
        ((o.length = 0), this.getOuterWireNormals(d, o), (a = this.getWiresForVertices(d)));
        const b = [];
        for (let h = 0, u = d.outerWiresLength(); h < u; h++) {
          d.outerWires(h, t);
          for (let u = 0, p = t.vertexIndicesLength(); u < p; u++) {
            const _ = t.vertexIndices(u),
              g = u === p - 1 ? t.vertexIndices(0) : t.vertexIndices(u + 1);
            if (
              (this.getVertex(d, _, e),
              this.getVertex(d, g, s),
              c.distanceSqToSegment(e, s, void 0, n),
              l.containsPoint(n))
            ) {
              const t = a.get(_),
                c = a.get(g),
                l = t.filter((t) => -1 !== c.indexOf(t)).filter((t) => t !== h);
              if (
                (i.fromArray(o, 3 * l[0]),
                r.fromArray(o, 3 * h),
                l.length && this.trimbimSettings.surfaceSmoothing && i.dot(r) > this.surfaceSmoothAngle)
              )
                continue;
              b.push({ point: n.clone(), normal: r.clone(), snapLineStart: e.clone(), snapLineEnd: s.clone() });
            }
          }
        }
        return b;
      };
    })();
    pickClipPlaneSectionLine = (() => {
      const t = new U(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs(),
        n = [];
      return (o, a, h, c) => {
        const l = this.getBRep(o),
          d = [];
        for (let o = 0, b = l.outerWiresLength(); o < b; o++) {
          (l.outerWires(o, t), this.getVertex(l, t.vertexIndices(t.vertexIndicesLength() - 1), s));
          for (const o of c) {
            n.length = 0;
            for (let a = 0, h = t.vertexIndicesLength(); a < h; a++)
              (this.getVertex(l, t.vertexIndices(a), e),
                r.set(e, s),
                o.intersectsLine(r) && (o.intersectLine(r, i), n.some((t) => t.equals(i)) || n.push(i.clone())),
                s.copy(e));
            2 === n.length &&
              (a.distanceSqToSegment(n[0], n[1], void 0, i),
              h.containsPoint(i) &&
                d.push({ point: i.clone(), snapLineStart: n[0].clone(), snapLineEnd: n[1].clone() }));
          }
        }
        return d;
      };
    })();
    pickClipPlaneSectionPoint = (() => {
      const t = new U(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs(),
        n = [];
      return (o, a, h) => {
        const c = this.getBRep(o),
          l = [];
        n.length = 0;
        for (let o = 0, a = c.outerWiresLength(); o < a; o++) {
          (c.outerWires(o, t), this.getVertex(c, t.vertexIndices(t.vertexIndicesLength() - 1), s));
          for (const o of h)
            for (let a = 0, h = t.vertexIndicesLength(); a < h; a++)
              (this.getVertex(c, t.vertexIndices(a), e),
                r.set(e, s),
                o.intersectsLine(r) && (o.intersectLine(r, i), n.some((t) => t.equals(i)) || n.push(i.clone())),
                s.copy(e));
        }
        return (
          n.forEach((t) => {
            a.containsPoint(t) && l.push({ point: t.clone() });
          }),
          l
        );
      };
    })();
    pickPoint = (() => {
      const t = new Ht();
      return (e, s, i) => {
        const r = this.getBRep(e),
          n = [];
        for (let e = 0, s = r.verticesLength(); e < s; e++)
          (this.getVertex(r, e, t), i.containsPoint(t) && n.push({ point: t.clone() }));
        return n;
      };
    })();
    intersectCapsule(t, e, s) {
      const i = this.getCachedGeometry(t);
      return !!i && ai.meshCapsuleIntersect(i, e, s);
    }
    getOuterWireNormals = (() => (t, e) => {
      const s = t.outerWiresLength();
      for (let i = 0; i < s; i++) {
        const s = t.outerWires(i),
          r = this.calculateWireNormal(t, s);
        e.push(r.x, r.y, r.z);
      }
    })();
    calculateWireNormal = (() => {
      const t = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new N(),
        n = new e();
      return (e, o) => {
        const a = o.vertexIndicesLength();
        if (!(e instanceof W) && (e.verticesLength() <= 2 || a <= 2)) return i.set(1, 0, 0);
        i.set(0, 0, 0);
        for (let h = 0; h < a; h++)
          if (e instanceof W) (e.vertices(h, r).normal(n), (i.x += n.x()), (i.y += n.y()), (i.z += n.z()));
          else {
            const r = (h + 1) % a;
            (this.getVertex(e, o.vertexIndices(h), t),
              this.getVertex(e, o.vertexIndices(r), s),
              (i.x += (t.y - s.y) * (t.z + s.z)),
              (i.y += (t.z - s.z) * (t.x + s.x)),
              (i.z += (t.x - s.x) * (t.y + s.y)));
          }
        return i.normalize();
      };
    })();
    getWiresForVertices = (() => {
      const t = new U(),
        e = new G(),
        s = new Map();
      return (i) => {
        s.clear();
        const r = i.outerWiresLength();
        for (let e = 0; e < r; e++) {
          i.outerWires(e, t);
          for (let i = 0, r = t.vertexIndicesLength(); i < r; i++) {
            const r = t.vertexIndices(i);
            s.has(r) ? s.get(r).push(e) : s.set(r, [e]);
          }
        }
        for (let t = 0; t < i.innerWiresLength(); t++) {
          const r = i.innerWires(t).outerWire();
          i.innerWires(t, e);
          for (let t = 0, i = e.vertexIndicesLength(); t < i; t++) {
            const i = e.vertexIndices(t);
            s.has(i) ? s.get(i).push(r) : s.set(i, [r]);
          }
        }
        return s;
      };
    })();
    getVertexAveragedNormals = (() => {
      let t;
      const e = new Ht(),
        s = new Ht(),
        i = new Ht();
      return (r, n, o, a) => {
        ((!t || t.length < 3 * r.length) && (t = new Int16Array(3 * r.length)), i.fromArray(o, 3 * n));
        for (let n = 0; n < r.length; n++) {
          if (this.trimbimSettings.surfaceSmoothing) {
            const t = a.get(r[n]);
            if ((e.set(0, 0, 0), t && t.length))
              if (1 === t.length) e.fromArray(o, 3 * t[0]);
              else
                for (const r of t) {
                  s.fromArray(o, 3 * r);
                  i.dot(s) > this.surfaceSmoothAngle && e.add(s);
                }
            else e.set(1, 0, 0);
          } else e.copy(i);
          (e.normalize().multiplyScalar($s), e.toArray(t, 3 * n));
        }
        return t;
      };
    })();
    getVertex = (() => {
      const t = new e(),
        s = new H(),
        i = new N();
      return (e, r, n) => {
        (e instanceof q
          ? e.vertices(r, t)
          : e instanceof W
            ? e.vertices(r, i).position(t)
            : e instanceof Z && e.vertices(r, s).position(t),
          n.set(t.x(), t.y(), t.z()));
      };
    })();
    insideHole = (() => (t, e, s, i, r) => {
      let n;
      n = this.geometryType === d.BRepWithUV ? 5 : this.geometryType === d.BRepWithNormals ? 6 : 3;
      for (let o = 0, a = s.length; o < a; o++) {
        const a = i.innerWires(s[o]).vertexIndicesArray();
        if (this.pointInsidePolygon(t, r, a, n, e)) return !0;
      }
      return !1;
    })();
    intersectTriangle = (() => {
      const t = new ce(),
        e = new Ht();
      return (s, i, r, n) => {
        if (((t.a = i), (t.b = r), (t.c = n), s.intersectTriangle(i, r, n, !1, e)))
          return { point: e.clone(), normal: t.getNormal(new Ht()) };
      };
    })();
    createOrthonormalBasis(t, e, s) {
      if (Math.abs(t.x) >= Math.abs(t.y)) {
        const i = 1 / Math.sqrt(t.x * t.x + t.z * t.z);
        (e.set(-t.z * i, 0, t.x * i), s.set(t.y * e.z, t.z * e.x - t.x * e.z, -t.y * e.x));
      } else {
        const i = 1 / Math.sqrt(t.y * t.y + t.z * t.z);
        (e.set(0, t.z * i, -t.y * i), s.set(t.y * e.z - t.z * e.y, -t.x * e.z, t.x * e.y));
      }
      (e.normalize(), s.normalize());
    }
    pointInsidePolygon = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht();
      return (i, r, n, o, a) => {
        this.createOrthonormalBasis(a.normal, e, t);
        const h = n.length,
          c = n[h - 1] * o,
          l = s.set(r[c], r[c + 1], r[c + 2]).sub(i);
        let d = l.dot(t),
          b = l.dot(e),
          u = !1;
        for (let a = 0; a < h; a++) {
          const h = n[a] * o,
            c = s.set(r[h], r[h + 1], r[h + 2]).sub(i),
            l = c.dot(t),
            p = c.dot(e);
          (p > 0 != b > 0 && 0 < ((d - l) * -p) / (b - p) + l && (u = !u), (d = l), (b = p));
        }
        return u;
      };
    })();
  }
  class Ei extends Di {
    geometryType = d.BRep;
    getBRep = (() => {
      const t = new q();
      return (e) => this.geometry.bReps(e, t);
    })();
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.bRepsLength(); t < e; t++) {
        const e = this.getBRep(t);
        this.setGeometryPrototype(t, this.createGeometryPrototype(e));
      }
    }
  }
  class Ri extends Di {
    geometryType = d.BRepWithUV;
    getBRep = (() => {
      const t = new Z();
      return (e) => this.geometry.bRepWithUvs(e, t);
    })();
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.bRepWithUvsLength(); t < e; t++) {
        const e = this.getBRep(t);
        this.setGeometryPrototype(t, this.createGeometryPrototype(e));
      }
    }
  }
  class Gi extends Di {
    geometryType = d.BRepWithNormals;
    getBRep = (() => {
      const t = new W();
      return (e) => this.geometry.bRepWithNormals(e, t);
    })();
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.bRepWithNormalsLength(); t < e; t++) {
        const e = this.getBRep(t);
        this.setGeometryPrototype(t, this.createGeometryPrototype(e));
      }
    }
  }
  const Ui = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht(),
        o = new Ht(),
        a = new Ht(),
        h = new Ht();
      let c = 0,
        l = 0,
        b = 0,
        u = 0;
      return (p, _, g, f, y, m, x) => {
        ((c = p[0]),
          (l = p[1]),
          (b = p[2]),
          (u = p[3]),
          y === d.BRep
            ? ((c *= 3), (l *= 3), (b *= 3), (u *= 3))
            : y === d.BRepWithUV
              ? ((c *= 5), (l *= 5), (b *= 5), (u *= 5))
              : y === d.BRepWithNormals && ((c *= 6), (l *= 6), (b *= 6), (u *= 6)),
          t.set(_[c], _[c + 1], _[c + 2]),
          e.set(_[l], _[l + 1], _[l + 2]),
          s.set(_[b], _[b + 1], _[b + 2]),
          i.set(_[u], _[u + 1], _[u + 2]),
          r.copy(e),
          n.copy(s),
          o.copy(i),
          r.sub(t),
          n.sub(t),
          o.sub(t),
          a.crossVectors(r, n),
          h.crossVectors(n, o),
          a.dot(h) > 0
            ? ((m.indices[x.index_count] = x.vertex_count),
              (m.indices[x.index_count + 1] = x.vertex_count + 1),
              (m.indices[x.index_count + 2] = x.vertex_count + 3),
              (m.indices[x.index_count + 3] = x.vertex_count + 3),
              (m.indices[x.index_count + 4] = x.vertex_count + 1),
              (m.indices[x.index_count + 5] = x.vertex_count + 2),
              (x.index_count += 6),
              (m.positions[x.vertex_length] = t.x),
              (m.positions[x.vertex_length + 1] = t.y),
              (m.positions[x.vertex_length + 2] = t.z),
              (m.positions[x.vertex_length + 3] = e.x),
              (m.positions[x.vertex_length + 4] = e.y),
              (m.positions[x.vertex_length + 5] = e.z),
              (m.positions[x.vertex_length + 6] = s.x),
              (m.positions[x.vertex_length + 7] = s.y),
              (m.positions[x.vertex_length + 8] = s.z),
              (m.positions[x.vertex_length + 9] = i.x),
              (m.positions[x.vertex_length + 10] = i.y),
              (m.positions[x.vertex_length + 11] = i.z),
              y !== d.BRepWithNormals &&
                ((m.normals[x.normal_length] = g[0]),
                (m.normals[x.normal_length + 1] = g[1]),
                (m.normals[x.normal_length + 2] = g[2]),
                (m.normals[x.normal_length + 3] = g[3]),
                (m.normals[x.normal_length + 4] = g[4]),
                (m.normals[x.normal_length + 5] = g[5]),
                (m.normals[x.normal_length + 6] = g[6]),
                (m.normals[x.normal_length + 7] = g[7]),
                (m.normals[x.normal_length + 8] = g[8]),
                (m.normals[x.normal_length + 9] = g[9]),
                (m.normals[x.normal_length + 10] = g[10]),
                (m.normals[x.normal_length + 11] = g[11]),
                (x.normal_length += 12)),
              (x.vertex_count += 4),
              (x.vertex_length += 12),
              y === d.BRepWithUV
                ? ((m.uvs[x.uv_length] = _[c + 3]),
                  (m.uvs[x.uv_length + 1] = _[c + 4]),
                  (m.uvs[x.uv_length + 2] = _[l + 3]),
                  (m.uvs[x.uv_length + 3] = _[l + 4]),
                  (m.uvs[x.uv_length + 4] = _[b + 3]),
                  (m.uvs[x.uv_length + 5] = _[b + 4]),
                  (m.uvs[x.uv_length + 6] = _[u + 3]),
                  (m.uvs[x.uv_length + 7] = _[u + 4]),
                  (x.uv_length += 8))
                : y === d.BRepWithNormals &&
                  ((m.normals[x.normal_length] = _[c + 3] * $s),
                  (m.normals[x.normal_length + 1] = _[c + 4] * $s),
                  (m.normals[x.normal_length + 2] = _[c + 5] * $s),
                  (m.normals[x.normal_length + 3] = _[l + 3] * $s),
                  (m.normals[x.normal_length + 4] = _[l + 4] * $s),
                  (m.normals[x.normal_length + 5] = _[l + 5] * $s),
                  (m.normals[x.normal_length + 6] = _[b + 3] * $s),
                  (m.normals[x.normal_length + 7] = _[b + 4] * $s),
                  (m.normals[x.normal_length + 8] = _[b + 5] * $s),
                  (m.normals[x.normal_length + 9] = _[u + 3] * $s),
                  (m.normals[x.normal_length + 10] = _[u + 4] * $s),
                  (m.normals[x.normal_length + 11] = _[u + 5] * $s),
                  (x.normal_length += 12)))
            : Ni(p, _, g, f, y, m, void 0, x));
      };
    })(),
    qi = (t, e, s, i, r, n) => {
      let o = t[0],
        a = t[1],
        h = t[2];
      (i === d.BRep
        ? ((o *= 3), (a *= 3), (h *= 3))
        : i === d.BRepWithUV
          ? ((o *= 5),
            (a *= 5),
            (h *= 5),
            (r.uvs[n.uv_length] = e[o + 3]),
            (r.uvs[n.uv_length + 1] = e[o + 4]),
            (r.uvs[n.uv_length + 2] = e[a + 3]),
            (r.uvs[n.uv_length + 3] = e[a + 4]),
            (r.uvs[n.uv_length + 4] = e[h + 3]),
            (r.uvs[n.uv_length + 5] = e[h + 4]),
            (n.uv_length += 6))
          : i === d.BRepWithNormals &&
            ((o *= 6),
            (a *= 6),
            (h *= 6),
            r.normals.set(
              [
                (r.normals[n.normal_length] = e[o + 3] * $s),
                (r.normals[n.normal_length + 1] = e[o + 4] * $s),
                (r.normals[n.normal_length + 2] = e[o + 5] * $s),
                (r.normals[n.normal_length + 3] = e[a + 3] * $s),
                (r.normals[n.normal_length + 4] = e[a + 4] * $s),
                (r.normals[n.normal_length + 5] = e[a + 5] * $s),
                (r.normals[n.normal_length + 6] = e[h + 3] * $s),
                (r.normals[n.normal_length + 7] = e[h + 4] * $s),
                (r.normals[n.normal_length + 8] = e[h + 5] * $s),
              ],
              n.normal_length
            ),
            (n.normal_length += 9)),
        (r.indices[n.index_count] = n.vertex_count),
        (r.indices[n.index_count + 1] = n.vertex_count + 1),
        (r.indices[n.index_count + 2] = n.vertex_count + 2),
        (n.index_count += 3),
        (r.positions[n.vertex_length] = e[o + 0]),
        (r.positions[n.vertex_length + 1] = e[o + 1]),
        (r.positions[n.vertex_length + 2] = e[o + 2]),
        (r.positions[n.vertex_length + 3] = e[a + 0]),
        (r.positions[n.vertex_length + 4] = e[a + 1]),
        (r.positions[n.vertex_length + 5] = e[a + 2]),
        (r.positions[n.vertex_length + 6] = e[h + 0]),
        (r.positions[n.vertex_length + 7] = e[h + 1]),
        (r.positions[n.vertex_length + 8] = e[h + 2]),
        i !== d.BRepWithNormals &&
          ((r.normals[n.normal_length] = s[0]),
          (r.normals[n.normal_length + 1] = s[1]),
          (r.normals[n.normal_length + 2] = s[2]),
          (r.normals[n.normal_length + 3] = s[3]),
          (r.normals[n.normal_length + 4] = s[4]),
          (r.normals[n.normal_length + 5] = s[5]),
          (r.normals[n.normal_length + 6] = s[6]),
          (r.normals[n.normal_length + 7] = s[7]),
          (r.normals[n.normal_length + 8] = s[8]),
          (n.normal_length += 9)),
        (n.vertex_count += 3),
        (n.vertex_length += 9));
    },
    Ni = (() => {
      const t = new Ht();
      return (e, s, i, r, n, o, a, h) => {
        const c = e.length,
          l = h.vertex_length;
        if (n === d.BRep)
          for (let t = 0; t < c; t++) {
            const r = 3 * e[t];
            ((o.positions[h.vertex_length] = s[r]),
              (o.positions[h.vertex_length + 1] = s[r + 1]),
              (o.positions[h.vertex_length + 2] = s[r + 2]),
              o.normals.set([i[3 * t], i[3 * t + 1], i[3 * t + 2]], h.normal_length),
              (h.vertex_count += 1),
              (h.vertex_length += 3),
              (h.normal_length += 3));
          }
        else if (n === d.BRepWithUV)
          for (let t = 0; t < c; t++) {
            const r = 5 * e[t];
            ((o.positions[h.vertex_length] = s[r]),
              (o.positions[h.vertex_length + 1] = s[r + 1]),
              (o.positions[h.vertex_length + 2] = s[r + 2]),
              o.normals.set([i[3 * t], i[3 * t + 1], i[3 * t + 2]], h.normal_length),
              (h.vertex_count += 1),
              (h.vertex_length += 3),
              (h.normal_length += 3),
              (o.uvs[h.uv_length] = s[r + 3]),
              (o.uvs[h.uv_length + 1] = s[r + 4]),
              (h.uv_length += 2));
          }
        else if (n === d.BRepWithNormals)
          for (let t = 0; t < c; t++) {
            const i = 6 * e[t];
            ((o.positions[h.vertex_length] = s[i]),
              (o.positions[h.vertex_length + 1] = s[i + 1]),
              (o.positions[h.vertex_length + 2] = s[i + 2]),
              (h.vertex_count += 1),
              (h.vertex_length += 3),
              (o.normals[h.normal_length] = s[i + 3] * $s),
              (o.normals[h.normal_length + 1] = s[i + 4] * $s),
              (o.normals[h.normal_length + 2] = s[i + 5] * $s),
              (h.normal_length += 3));
          }
        let b;
        if (
          ((function (t, e, s, i = 0) {
            e.set(0, 0, 0);
            let r = 0;
            for (let n = 0, o = s; n < o; n++)
              ((r = (n + 1) % s),
                (e.x += (t[i + 3 * n + 1] - t[i + 3 * r + 1]) * (t[i + 3 * n + 2] + t[i + 3 * r + 2])),
                (e.y += (t[i + 3 * n + 2] - t[i + 3 * r + 2]) * (t[i + 3 * n] + t[i + 3 * r])),
                (e.z += (t[i + 3 * n] - t[i + 3 * r]) * (t[i + 3 * n + 1] + t[i + 3 * r + 1])));
            e.normalize();
          })(o.positions, t, (h.vertex_length - l) / 3, l),
          a && a.has(r))
        ) {
          const t = a.get(r);
          ((b = t.indices.map((t) => t + c)),
            o.positions.set(t.vertices, h.vertex_length),
            (h.vertex_length += t.vertices.length),
            (h.vertex_count += t.vertices.length / 3),
            o.normals.set(t.normals, h.normal_length),
            (h.normal_length += t.vertices.length),
            n === d.BRepWithUV && (o.uvs.set(t.uvs, h.uv_length), (h.uv_length += (t.vertices.length / 3) * 2)));
        }
        const u = new Float32Array(o.positions.buffer, 4 * l, h.vertex_length - l),
          p = (function (t, e) {
            const s = Math.abs(e.x),
              i = Math.abs(e.y),
              r = Math.abs(e.z);
            return r > s && r > i
              ? e.z > 0
                ? [0, 1]
                : [1, 0]
              : i > s && i > r
                ? e.y > 0
                  ? [2, 0]
                  : [0, 2]
                : e.x > 0
                  ? [1, 2]
                  : [2, 1];
          })(0, t);
        di(u, b, 3, p[0], p[1], (t, e, s) => {
          ((o.indices[h.index_count++] = t + l / 3),
            (o.indices[h.index_count++] = e + l / 3),
            (o.indices[h.index_count++] = s + l / 3));
        });
      };
    })(),
    Wi = (t, e, s, i) => {
      t.set(0, 0, 0);
      for (let r = 0, n = s.length; r < n; r++) {
        const o = (r + 1) % n,
          a = s[r] * i,
          h = s[o] * i;
        ((t.x += (e[a + 1] - e[h + 1]) * (e[a + 2] + e[h + 2])),
          (t.y += (e[a + 2] - e[h + 2]) * (e[a] + e[h])),
          (t.z += (e[a] - e[h]) * (e[a + 1] + e[h + 1])));
      }
      t.normalize();
    };
  class ji extends li {
    geometryType = d.TriangleMesh;
    snapGeometryType = 0;
    lineLODType = 1;
    triangleMeshes = this.geometry.triangleMeshes.bind(this.geometry);
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      if (!s.positions && e) {
        const e = this.triangleMeshes(t);
        (this.build(e, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
    createGeometryPrototypes() {
      const t = new Tt();
      for (let e = 0, s = this.geometry.triangleMeshesLength(); e < s; e++)
        (this.geometry.triangleMeshes(e, t), this.setGeometryPrototype(e, this.createGeometryPrototype(t)));
    }
    createGeometryPrototype(t) {
      const e = t.indicesLength(),
        s = t.verticesLength();
      return t instanceof Tt || t instanceof Vt
        ? { objectType: 0, indicesLength: e, positionsLength: 3 * s, normalsLength: 3 * s }
        : t instanceof zt || t instanceof At
          ? { objectType: 0, indicesLength: e, positionsLength: 3 * s, normalsLength: 3 * s, uvsLength: 2 * s }
          : void 0;
    }
    build = (() => {
      const t = new Ht(),
        s = new Ht();
      return (i, r) => {
        const n = this.getTriangleNormals(i),
          o = this.getTrianglesForVertices(i),
          a = new e(),
          h = new e(),
          c = Hi(this.geometryType),
          l = i.verticesLength(),
          d = i.indicesArray(),
          b = new Float32Array(3 * i.verticesLength()),
          u = new Int16Array(3 * i.verticesLength());
        for (let e = 0; e < l; e++)
          (i.vertices(e, c),
            i.positions(c.positionIndex(), a),
            i.normals(c.normalIndex(), h),
            (b[3 * e] = a.x()),
            (b[3 * e + 1] = a.y()),
            (b[3 * e + 2] = a.z()),
            t.set(h.x(), h.y(), h.z()),
            this.getVertexAveragedNormal(c.positionIndex(), t, n, o, s),
            (u[3 * e] = s.x),
            (u[3 * e + 1] = s.y),
            (u[3 * e + 2] = s.z));
        ((r.indices = d), (r.positions = b), (r.normals = u), (r.uvs = new Float32Array(0)));
      };
    })();
    buildTexured = (() => {
      const t = new Ht(),
        s = new Ht();
      return (i, r, n) => {
        const o = this.getTriangleNormals(i),
          a = this.getTrianglesForVertices(i),
          h = new e(),
          c = new e();
        new Ht();
        const l = new j(),
          d = Hi(r),
          b = i.verticesLength(),
          u = i.indicesArray(),
          p = new Float32Array(3 * i.verticesLength()),
          _ = new Int16Array(3 * i.verticesLength()),
          g = new Float32Array(2 * i.verticesLength());
        for (let e = 0; e < b; e++)
          (i.vertices(e, d),
            i.positions(d.positionIndex(), h),
            i.normals(d.normalIndex(), c),
            i.uvs(d.positionIndex(), l),
            (p[3 * e] = h.x()),
            (p[3 * e + 1] = h.y()),
            (p[3 * e + 2] = h.z()),
            t.set(c.x(), c.y(), c.z()),
            this.getVertexAveragedNormal(d.positionIndex(), t, o, a, s),
            (_[3 * e] = s.x),
            (_[3 * e + 1] = s.y),
            (_[3 * e + 2] = s.z),
            (g[2 * e] = l.u()),
            (g[2 * e + 1] = l.v()));
        ((n.indices = u), (n.positions = p), (n.normals = _), (n.uvs = g));
      };
    })();
    getVertex = (() => {
      const t = new e();
      let s;
      return (e, i, r) => {
        const n = e.indices(i);
        (s || (s = Hi(this.geometryType)),
          e.vertices(n, s),
          e.positions(s.positionIndex(), t),
          r.set(t.x(), t.y(), t.z()));
      };
    })();
    getVertexAveragedNormal = (() => {
      const t = new Ht();
      return (e, s, i, r, n) => {
        const o = r.get(e);
        if (o && o.length) {
          if ((n.copy(s), o.length > 1 && this.trimbimSettings.surfaceSmoothing))
            for (const e of o) {
              t.fromArray(i, 3 * e);
              s.dot(t) > this.surfaceSmoothAngle && n.add(t);
            }
        } else n.set(1, 0, 0);
        return (n.normalize().multiplyScalar($s), n);
      };
    })();
    getTriangleNormals = (() => {
      const t = [],
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht();
      return (o) => {
        t.length = 0;
        for (let a = 0, h = o.indicesLength(); a < h; a += 3)
          (this.getVertex(o, a, e),
            this.getVertex(o, a + 1, s),
            this.getVertex(o, a + 2, i),
            n.subVectors(i, s),
            r.subVectors(e, s),
            n.cross(r).normalize(),
            t.push(n.x, n.y, n.z));
        return t;
      };
    })();
    getTrianglesForVertices = (() => {
      let t;
      const e = new Map();
      return (s) => {
        e.clear();
        for (let i = 0, r = s.indicesLength(); i < r; i++) {
          const r = s.indices(i);
          (t || (t = Hi(this.geometryType)), s.vertices(r, t));
          const n = Math.floor(i / 3);
          e.has(t.positionIndex()) ? e.get(t.positionIndex()).push(n) : e.set(t.positionIndex(), [n]);
        }
        return e;
      };
    })();
    pick(t, e, s) {
      return this.pickFace(t, e);
    }
    pickFace = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new ce(),
        r = new Ht();
      return (n, o) => {
        const a = Zi(n, this.geometryType, this.geometry),
          h = a.indicesLength(),
          c = [];
        for (let n = 0; n < h; n += 3)
          (this.getVertex(a, n, t),
            this.getVertex(a, n + 1, e),
            this.getVertex(a, n + 2, s),
            o.intersectTriangle(t, e, s, !1, r) &&
              (i.set(t, e, s), c.push({ point: r.clone(), normal: i.getNormal(new Ht()) })));
        return c;
      };
    })();
    pickClipPlaneSectionLine = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs(),
        n = [];
      return (o, a, h, c) => {
        const l = Zi(o, this.geometryType, this.geometry),
          d = l.indicesLength(),
          b = [],
          u = (t, e, s) => {
            (r.set(t, e),
              s.intersectsLine(r) && (s.intersectLine(r, i), n.some((t) => t.equals(i)) || n.push(i.clone())),
              2 === n.length &&
                (a.distanceSqToSegment(n[0], n[1], void 0, i),
                h.containsPoint(i) &&
                  b.push({ point: i.clone(), snapLineStart: n[0].clone(), snapLineEnd: n[1].clone() })));
          };
        for (let i = 0; i < d; i += 3) {
          (this.getVertex(l, i, t), this.getVertex(l, i + 1, e), this.getVertex(l, i + 2, s));
          for (const i of c) ((n.length = 0), u(t, e, i), u(t, s, i), u(e, s, i));
        }
        return b;
      };
    })();
    pickClipPlaneSectionPoint = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs(),
        n = [];
      return (o, a, h) => {
        const c = [],
          l = Zi(o, this.geometryType, this.geometry),
          d = l.indicesLength();
        n.length = 0;
        const b = (t, e, s) => {
          (r.set(t, e),
            s.intersectsLine(r) && (s.intersectLine(r, i), n.some((t) => t.equals(i)) || n.push(i.clone())));
        };
        for (let i = 0; i < d; i += 3) {
          (this.getVertex(l, i, t), this.getVertex(l, i + 1, e), this.getVertex(l, i + 2, s));
          for (const i of h) (b(t, e, i), b(t, s, i), b(e, s, i));
        }
        return (
          n.forEach((t) => {
            a.containsPoint(t) && c.push({ point: t.clone() });
          }),
          c
        );
      };
    })();
    pickLine = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new Ht(),
        n = new Ht();
      let o, a, h;
      return (c, l, d) => {
        const b = Zi(c, this.geometryType, this.geometry);
        ((a = this.getTriangleNormals(b)), (h = this.getTrianglesForVertices(b)));
        const u = b.indicesLength(),
          p = [],
          _ = (t, e, s) => {
            p.push({ point: n.clone(), normal: s.clone(), snapLineStart: t.clone(), snapLineEnd: e.clone() });
          },
          g = (t, e) => {
            const s = t.indices(e);
            return (o || (o = Hi(this.geometryType)), t.vertices(s, o), o.positionIndex());
          };
        for (let o = 0; o < u; o += 3) {
          (this.getVertex(b, o, t), this.getVertex(b, o + 1, e), this.getVertex(b, o + 2, s));
          const c = g(b, o),
            u = g(b, o + 1),
            p = g(b, o + 2),
            f = h.get(c),
            y = h.get(u),
            m = h.get(p);
          if ((l.distanceSqToSegment(t, e, void 0, n), d.containsPoint(n))) {
            const s = f.filter((t) => -1 !== y.indexOf(t)).filter((t) => 3 * t !== o);
            (i.fromArray(a, 3 * s[0]),
              r.fromArray(a, o),
              (!s.length ||
                (s.length && (!this.trimbimSettings.surfaceSmoothing || i.dot(r) < this.surfaceSmoothAngle))) &&
                _(t, e, r));
          }
          if ((l.distanceSqToSegment(t, s, void 0, n), d.containsPoint(n))) {
            const e = f.filter((t) => -1 !== m.indexOf(t)).filter((t) => 3 * t !== o);
            (i.fromArray(a, 3 * e[0]),
              r.fromArray(a, o),
              (!e.length ||
                (e.length && (!this.trimbimSettings.surfaceSmoothing || i.dot(r) < this.surfaceSmoothAngle))) &&
                _(t, s, r));
          }
          if ((l.distanceSqToSegment(e, s, void 0, n), d.containsPoint(n))) {
            const t = y.filter((t) => -1 !== m.indexOf(t)).filter((t) => 3 * t !== o);
            (i.fromArray(a, 3 * t[0]),
              r.fromArray(a, o),
              (!t.length ||
                (t.length && (!this.trimbimSettings.surfaceSmoothing || i.dot(r) < this.surfaceSmoothAngle))) &&
                _(e, s, r));
          }
        }
        return p;
      };
    })();
    pickPoint = (() => {
      const t = new e(),
        s = new Ht();
      return (e, i, r) => {
        const n = Hi(this.geometryType),
          o = Zi(e, this.geometryType, this.geometry),
          a = [];
        for (let e = 0; e < o.verticesLength(); e++)
          (o.vertices(e, n),
            o.positions(n.positionIndex(), t),
            s.set(t.x(), t.y(), t.z()),
            r.containsPoint(s) && a.push({ point: s.clone() }));
        return a;
      };
    })();
    pickCenterPoint = (() => {
      (new Ht(), new Ht());
      const t = [];
      return (e, s, i) => {
        t.length = 0;
        const r = Zi(e, this.geometryType, this.geometry);
        return (
          this.findCenterOnTriangulatedSurface(r, (s, n) => {
            s &&
              i.containsPoint(s) &&
              this.isFaceCenterPickable(r, e, s, n, void 0) &&
              t.push({ point: s.clone(), snapType: 4 });
          }),
          t
        );
      };
    })();
    intersectCapsule(t, e, s) {
      const i = this.getCachedGeometry(t);
      return !!i && ai.meshCapsuleIntersect(i, e, s);
    }
  }
  function Hi(t) {
    if (t === d.TriangleMesh8 || t === d.TexturedTriangleMesh8) return new yt();
    if (t === d.TriangleMesh || t === d.TexturedTriangleMesh) return new ft();
    throw new Error('Unkown index type for mesh');
  }
  function Zi(t, e, s) {
    if (e === d.TriangleMesh8) return s.triangleMeshes8(t);
    if (e === d.TriangleMesh) return s.triangleMeshes(t);
    if (e === d.TexturedTriangleMesh8) return s.texturedTriangleMeshes8(t);
    if (e === d.TexturedTriangleMesh) return s.texturedTriangleMeshes(t);
    throw new Error(`Unknown Mesh type: ${e}`);
  }
  class Qi extends ji {
    geometryType = d.TriangleMesh8;
    constructor(t, e) {
      (super(t, e), (this.triangleMeshes = e.triangleMeshes8.bind(e)), this.createGeometryPrototypes());
    }
    createGeometryPrototypes() {
      const t = new Vt();
      for (let e = 0, s = this.geometry.triangleMeshes8Length(); e < s; e++)
        (this.geometry.triangleMeshes8(e, t), this.setGeometryPrototype(e, this.createGeometryPrototype(t)));
    }
  }
  class Xi extends ji {
    geometryType = d.TexturedTriangleMesh;
    constructor(t, e) {
      (super(t, e), (this.triangleMeshes = e.texturedTriangleMeshes.bind(e)), this.createGeometryPrototypes());
    }
    createGeometryPrototypes() {
      const t = new zt();
      for (let e = 0, s = this.geometry.texturedTriangleMeshesLength(); e < s; e++)
        (this.geometry.texturedTriangleMeshes(e, t), this.setGeometryPrototype(e, this.createGeometryPrototype(t)));
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      if (!s.positions && e) {
        const e = this.triangleMeshes(t);
        (this.buildTexured(e, this.geometryType, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
  }
  class Yi extends ji {
    geometryType = d.TexturedTriangleMesh8;
    constructor(t, e) {
      (super(t, e), (this.triangleMeshes = e.texturedTriangleMeshes8.bind(e)), this.createGeometryPrototypes());
    }
    createGeometryPrototypes() {
      const t = new At();
      for (let e = 0, s = this.geometry.texturedTriangleMeshes8Length(); e < s; e++)
        (this.geometry.texturedTriangleMeshes8(e, t), this.setGeometryPrototype(e, this.createGeometryPrototype(t)));
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      if (!s.positions && e) {
        const e = this.triangleMeshes(t);
        (this.buildTexured(e, this.geometryType, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
  }
  function $i(t, e, s) {
    const i = Math.round(t.angle() * t.radius() * e);
    return Math.min(Math.max(i, s), 30);
  }
  function Ji(t) {
    return $i(t, 5, 4);
  }
  function Ki(t) {
    return $i(t, 10, 8);
  }
  const tr = (() => {
      const t = new Ht(),
        s = new Ht(),
        i = new e(),
        r = new st();
      return (e, n) => {
        const o = e.lineSegmentsLength();
        for (let a = 0; a < o; a++)
          (e.lineSegments(a, r), r.start(i), t.set(i.x(), i.y(), i.z()), r.end(i), s.set(i.x(), i.y(), i.z()), n(t, s));
      };
    })(),
    er = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = [],
        i = new Ht(),
        r = new Ht(),
        n = new R();
      return (o, a, h) => {
        const c = o.arcsLength();
        for (let l = 0; l < c; l++) {
          o.arcs(l, n);
          const c = h(n);
          (i.set(n.center().x(), n.center().y(), n.center().z()),
            r.set(n.axis().x(), n.axis().y(), n.axis().z()),
            t.set(n.refDirection().x(), n.refDirection().y(), n.refDirection().z()),
            (s.length = c - 2));
          for (let e = 0; e < s.length; e++)
            ((s[e] = new Ht()),
              s[e].copy(t),
              s[e].applyAxisAngle(r, (n.angle() * (e + 1)) / (c - 1)),
              s[e].multiplyScalar(n.radius()),
              s[e].add(i));
          (e.copy(t),
            e.applyAxisAngle(r, n.angle()),
            e.multiplyScalar(n.radius()),
            e.add(i),
            t.multiplyScalar(n.radius()),
            t.add(i),
            a(t, s, e));
        }
      };
    })(),
    sr = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new it();
      return (i, r) => {
        const n = i.polyLinesLength();
        for (let o = 0; o < n; o++) {
          i.polyLines(o, s);
          for (let i = 0, n = s.pointsLength() - 1; i < n; i++)
            (t.set(s.points(i).x(), s.points(i).y(), s.points(i).z()),
              e.set(s.points(i + 1).x(), s.points(i + 1).y(), s.points(i + 1).z()),
              r(t, e));
        }
      };
    })();
  function ir(t, e, s) {
    tr(t, (t, i) => {
      ar(t, i, e, s);
    });
  }
  function rr(t, e, s, i) {
    er(
      t,
      (t, s, r) => {
        (ar(t, s[0], e, i),
          s.forEach((t, r) => {
            r > 0 && ar(s[r - 1], t, e, i);
          }),
          ar(s[s.length - 1], r, e, i));
      },
      s
    );
  }
  function nr(t, e, s) {
    sr(t, (t, i) => {
      ar(t, i, e, s);
    });
  }
  const or = (() => {
      const t = new Ht(),
        e = new Ht();
      return (s, i) => {
        if (s) {
          const r = s.length / 3;
          for (let n = 1; n < r; n++)
            (e.set(s[3 * n], s[3 * n + 1], s[3 * n + 2]),
              t.set(s[3 * (n - 1)], s[3 * (n - 1) + 1], s[3 * (n - 1) + 2]),
              i(t, e));
        }
      };
    })(),
    ar = (() => {
      const t = new Ht(),
        e = new Ht();
      return (s, i, r, n) => {
        const o = r.distanceSqToSegment(s, i, t, e);
        n(t, e, s, i, o);
      };
    })(),
    hr = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Je(),
        r = new Je(),
        n = new $e(),
        o = new Ht(),
        a = new Ht(),
        h = new Ht(),
        c = [],
        l = (() => {
          const t = new Ht(0, 0, 1),
            e = new Ht(1, 0, 0);
          return (s, i) => {
            Math.abs(s.dot(t)) > 0.9 ? i.crossVectors(s, e).normalize() : i.crossVectors(s, t).normalize();
          };
        })(),
        d = (t, e, s) => {
          (o.copy(n.direction).normalize().multiplyScalar(t).add(n.origin),
            o.z >= 0 &&
              o.z <= e / s &&
              (a.set(o.x, o.y, 0).applyMatrix4(r).normalize(), o.applyMatrix4(i), c.push({ point: o.clone() })));
        };
      return (o, a, b, u) => {
        const p = a.distanceTo(o);
        (t.copy(a).sub(o).normalize(),
          l(t, s),
          e.crossVectors(t, s),
          i.identity().makeBasis(s, e, t),
          i.setPosition(o),
          i.scale(h.set(u, u, u)),
          r.copy(i).invert(),
          n.copy(b).applyMatrix4(r));
        const _ = n.direction.x * n.direction.x + n.direction.y * n.direction.y,
          g = 2 * n.origin.x * n.direction.x + 2 * n.origin.y * n.direction.y,
          f = n.origin.x * n.origin.x + n.origin.y * n.origin.y - 1;
        if (4 * _ * f > g * g) return [];
        const y = (-g + Math.sqrt(g * g - 4 * _ * f)) / (2 * _),
          m = (-g - Math.sqrt(g * g - 4 * _ * f)) / (2 * _);
        return ((c.length = 0), r.transpose(), d(y, p, u), d(m, p, u), c);
      };
    })(),
    cr = (() => {
      const t = new _e(),
        e = new Ht(),
        s = new Ht();
      return (i, r, n, o) => {
        if (
          (e.copy(Ys.up).applyQuaternion(r),
          t.setFromNormalAndCoplanarPoint(e, i),
          n.intersectsPlane(t) && (n.intersectPlane(t, s), s.distanceTo(i) <= o))
        )
          return { point: i.clone() };
      };
    })();
  class lr {
    static buildSegments(t, e, s) {
      const i = new st();
      for (let r = 0, n = t.lineSegmentsLength(); r < n; r++) (t.lineSegments(r, i), (s = lr.buildLine(i, e, s)));
      return s;
    }
    static buildLine(t, e, s) {
      const i = t.start(),
        r = t.end();
      return (
        (e.positions[s++] = i.x()),
        (e.positions[s++] = i.y()),
        (e.positions[s++] = i.z()),
        (e.positions[s++] = r.x()),
        (e.positions[s++] = r.y()),
        (e.positions[s++] = r.z()),
        s
      );
    }
    static getTotalArcSectionsCount(t) {
      let e = 0;
      const s = new R();
      for (let i = 0; i < t.arcsLength(); i++) (t.arcs(i, s), (e += Ki(s)));
      return e;
    }
    static getTotalGridArcSectionsCount(t) {
      let e = 0;
      const s = new E(),
        i = new lt();
      for (let r = 0; r < t.gridArcsLength(); r++) (t.gridArcs(r, i), i.arc(s), (e += Ki(s)));
      return e;
    }
    static buildArcs(t, e, s) {
      const i = Ki(t),
        r = dr(t, i);
      ((e.positions[s++] = r[0].x), (e.positions[s++] = r[0].y), (e.positions[s++] = r[0].z));
      for (let t = 1; t < i - 1; t++)
        ((e.positions[s++] = r[t].x),
          (e.positions[s++] = r[t].y),
          (e.positions[s++] = r[t].z),
          (e.positions[s++] = r[t].x),
          (e.positions[s++] = r[t].y),
          (e.positions[s++] = r[t].z));
      return ((e.positions[s++] = r[i - 1].x), (e.positions[s++] = r[i - 1].y), (e.positions[s++] = r[i - 1].z), s);
    }
  }
  function dr(t, e) {
    const s = new Ht(),
      i = new Ht(),
      r = new Ht(),
      n = new Ht(),
      o = [],
      a = [];
    (s.set(t.center().x(), t.center().y(), t.center().z()),
      i.set(t.axis().x(), t.axis().y(), t.axis().z()),
      r.set(t.refDirection().x(), t.refDirection().y(), t.refDirection().z()));
    for (let n = 0; n < e - 2; n++)
      ((o[n] = new Ht()),
        o[n].copy(r),
        o[n].applyAxisAngle(i, (t.angle() * (n + 1)) / (e - 1)),
        o[n].multiplyScalar(t.radius()),
        o[n].add(s));
    return (
      n.copy(r),
      n.applyAxisAngle(i, t.angle()),
      n.multiplyScalar(t.radius()),
      n.add(s),
      r.multiplyScalar(t.radius()),
      r.add(s),
      a.push(r),
      a.push(...o),
      a.push(n),
      a
    );
  }
  class br extends Js {
    pickLine = (() => {
      const t = [];
      return (e, s, i) => {
        t.length = 0;
        return (
          this.pickLineWithCallback(e, s, (e, s, r, n, o) => {
            i.containsPoint(s) &&
              t.push({ point: s.clone(), distanceSqToRay: o, snapLineStart: r.clone(), snapLineEnd: n.clone() });
          }),
          t
        );
      };
    })();
  }
  class ur extends br {
    geometryType = d.GraphicsContainer;
    snapGeometryType = 1;
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      if (!s.positions && e) {
        const e = this.geometry.graphicsContainers(t);
        (this.build(e, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
    createGeometryPrototypes() {
      const t = new ct();
      for (let e = 0, s = this.geometry.graphicsContainersLength(); e < s; e++)
        (this.geometry.graphicsContainers(e, t), this.setGeometryPrototype(e, this.createGeometryPrototype(t)));
    }
    createGeometryPrototype(t) {
      const e = t.lineSegmentsLength(),
        s = t.arcsLength();
      return { objectType: 1, positionsLength: 6 * e + 6 * (lr.getTotalArcSectionsCount(t) - 2 * s) + 6 * s };
    }
    build(t, e) {
      e.positions = new Float32Array(e.positionsLength);
      const s = lr.buildSegments(t, e, 0);
      this.buildArcs(t, e, s);
    }
    buildArcs(t, e, s) {
      const i = new R();
      for (let r = 0, n = t.arcsLength(); r < n; r++) (t.arcs(r, i), (s = lr.buildArcs(i, e, s)));
    }
    pick(t, e, s) {
      return this.pickLine(t, e, s);
    }
    pickFace(t, e) {}
    pickLineWithCallback = (() => {
      const t = new ct();
      return (e, s, i) => {
        (this.geometry.graphicsContainers(e, t), ir(t, s, i), rr(t, s, Ki, i));
      };
    })();
    pickPoint = (() => {
      const t = [],
        e = new ct();
      return (s, i, r) => (
        (t.length = 0),
        this.geometry.graphicsContainers(s, e),
        tr(e, (e, s) => {
          (r.containsPoint(e) && t.push({ point: e.clone() }), r.containsPoint(s) && t.push({ point: s.clone() }));
        }),
        er(
          e,
          (e, s, i) => {
            (r.containsPoint(e) && t.push({ point: e.clone() }), r.containsPoint(i) && t.push({ point: i.clone() }));
          },
          Ji
        ),
        t
      );
    })();
  }
  class pr extends br {
    geometryType = d.SweptDiskSolid;
    snapGeometryType = 1;
    lineLODType = 2;
    sds = new It();
    directrix = new rt();
    arc = new R();
    polyline = new it();
    positionPointer;
    indexPointer;
    getCrossSectionsPointCount(t, e = 200) {
      const s = Math.round(t * e);
      return Math.min(Math.max(s, 6), 30);
    }
    getGeometries(t, e) {
      const s = this.getCachedGeometryDatas(t);
      return (
        e &&
          s.length &&
          !s[0].positions &&
          (this.geometry.sweptDiskSolids(t, this.sds), this.build(this.sds, s), this.calculateMemSizeAndCache(t, s)),
        s
      );
    }
    getLineLODGeometry(t, e) {
      const s = this.getCachedGeometryData(t, 1);
      return (
        e &&
          !s.positions &&
          (this.geometry.sweptDiskSolids(t, this.sds),
          this.buildLineLOD(this.sds, s),
          this.calculateMemSizeAndCache(t, s, 1)),
        s
      );
    }
    pointer = 0;
    buildLineLOD = (() => (t, e) => {
      ((this.pointer = 0), (e.positions = new Float32Array(e.positionsLength)));
      for (let s = 0, i = t.directricesLength(); s < i; s++) {
        const i = t.directrices(s, this.directrix);
        for (let t = 0; t < i.indexesLength(); t++) this.buildSegmentLineLOD(i, t, e);
      }
      return e;
    })();
    buildSegmentLineLOD(t, e, s) {
      const i = t.types(e),
        r = t.indexes(e);
      switch (i) {
        case S.LineSegment:
          const e = t.lineSegments(r),
            i = e.start(),
            n = e.end();
          ((s.positions[this.pointer] = i.x()),
            (s.positions[this.pointer + 1] = i.y()),
            (s.positions[this.pointer + 2] = i.z()),
            (s.positions[this.pointer + 3] = n.x()),
            (s.positions[this.pointer + 4] = n.y()),
            (s.positions[this.pointer + 5] = n.z()),
            (this.pointer += 6));
          break;
        case S.PolyLine:
          const o = t.polyLines(r);
          for (let t = 1, e = o.pointsLength(); t < e; t++)
            ((s.positions[this.pointer] = o.points(t - 1).x()),
              (s.positions[this.pointer + 1] = o.points(t - 1).y()),
              (s.positions[this.pointer + 2] = o.points(t - 1).z()),
              (s.positions[this.pointer + 3] = o.points(t).x()),
              (s.positions[this.pointer + 4] = o.points(t).y()),
              (s.positions[this.pointer + 5] = o.points(t).z()),
              (this.pointer += 6));
          break;
        case S.Arc:
          const a = t.arcs(r),
            h = Ji(a);
          this.arcCrossSections = dr(a, h);
          for (let t = 1; t < h; t++)
            ((s.positions[this.pointer] = this.arcCrossSections[t - 1].x),
              (s.positions[this.pointer + 1] = this.arcCrossSections[t - 1].y),
              (s.positions[this.pointer + 2] = this.arcCrossSections[t - 1].z),
              (s.positions[this.pointer + 3] = this.arcCrossSections[t].x),
              (s.positions[this.pointer + 4] = this.arcCrossSections[t].y),
              (s.positions[this.pointer + 5] = this.arcCrossSections[t].z),
              (this.pointer += 6));
      }
    }
    createLineLODPrototype(t) {
      const e = { objectType: 1, lodLevel: 1, lodWidth: 0, positionsLength: 0 };
      for (let s = 0, i = t.directricesLength(); s < i; s++) {
        const i = t.directrices(s, this.directrix);
        for (let t = 0; t < i.indexesLength(); t++) this.calculateSegmentPositionLength(i, t, e);
        e.lodWidth = Math.max(e.lodWidth, t.radius(s));
      }
      return e;
    }
    calculateSegmentPositionLength(t, e, s) {
      const i = t.types(e),
        r = t.indexes(e);
      switch (i) {
        case S.LineSegment:
          s.positionsLength += 6;
          break;
        case S.PolyLine:
          const e = t.polyLines(r, this.polyline).pointsLength() - 1;
          s.positionsLength += 6 * e;
          break;
        case S.Arc:
          const i = Ji(t.arcs(r, this.arc));
          s.positionsLength += 6 * (i - 1);
      }
    }
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.sweptDiskSolidsLength(); t < e; t++)
        (this.geometry.sweptDiskSolids(t, this.sds),
          this.setGeometryPrototype(t, this.createGeometryPrototype(this.sds), 0),
          this.setGeometryPrototype(t, this.createLineLODPrototype(this.sds), 1));
    }
    createDirectrixPrototypes(t, e, s) {
      const i = t.radius(e),
        r = t.directrices(e, this.directrix),
        n = this.getCrossSectionsPointCount(i);
      let o = s[s.length - 1];
      for (let t = 0; t < r.indexesLength(); t++) {
        const e = this.calculateSegmentSize(r, t, n),
          i = !o;
        ((!i && fr(o.positionsLength / 3, e.verticesLength, n)) ||
          ((o = { objectType: 0, indicesLength: 0, positionsLength: 0, normalsLength: 0 }),
          s.push(o),
          i || 0 === t || ((o.positionsLength += 3 * n), (o.normalsLength += 3 * n), (o.indicesLength += 3 * (n - 2)))),
          (o.positionsLength += 3 * e.verticesLength),
          (o.normalsLength += 3 * e.verticesLength),
          (o.indicesLength += e.indicesLength));
      }
    }
    calculateSegmentSize = (() => {
      const t = { verticesLength: 0, indicesLength: 0 };
      return (e, s, i) => {
        const r = e.types(s),
          n = e.indexes(s);
        let o = 0,
          a = 0,
          h = 0,
          c = 0;
        switch (r) {
          case S.LineSegment:
            ((o = 2 * i), (a = 6 * i), (h = 2));
            break;
          case S.PolyLine:
            {
              e.polyLines(n, this.polyline);
              const t = this.polyline.pointsLength() - 1;
              ((o = 2 * t * i), (a = 6 * t * i), (h = 2 * t));
            }
            break;
          case S.Arc: {
            e.arcs(n, this.arc);
            const t = Ji(this.arc);
            ((o = i * t), (a = 6 * i * (t - 1)), (h = 2), (c = 2));
          }
        }
        const l = h * (i - 2) * 3,
          d = c * i * 6;
        return ((t.verticesLength = o), (t.indicesLength = a + l + d), t);
      };
    })();
    createGeometryPrototype(t) {
      const e = [];
      for (let s = 0, i = t.directricesLength(); s < i; s++) this.createDirectrixPrototypes(t, s, e);
      return e;
    }
    build(t, e) {
      let s,
        i = 0,
        r = 0;
      const n = {};
      for (let o = 0, a = t.directricesLength(); o < a; o++) {
        const a = t.radius(o),
          h = t.directrices(o, this.directrix),
          c = this.getCrossSectionsPointCount(a);
        for (let t = 0; t < h.indexesLength(); t++) {
          const o = this.calculateSegmentSize(h, t, c),
            l = !s;
          if (
            (0 === t && (n.isStartSegment = !0),
            t === h.indexesLength() - 1 && (n.isEndSegment = !0),
            l || !fr(r, o.verticesLength, c))
          ) {
            ((s = e[i++]),
              (s.positions = new Float32Array(s.positionsLength)),
              (s.normals = new Int16Array(s.normalsLength)),
              (s.indices = new Uint16Array(s.indicesLength)));
            const n = this.positionPointer;
            if (((this.positionPointer = 0), (this.indexPointer = 0), (r = 0), !l && 0 !== t)) {
              const t = e[i - 2];
              (this.copyLastCrossSection(t, s, n, c), (r += c));
            }
          }
          (this.buildDirectrixSegment(h, t, s, a, c, n), (r += o.verticesLength));
        }
      }
    }
    copyLastCrossSection(t, e, s, i) {
      for (let r = 3 * -i; r < 0; ++r)
        ((e.positions[this.positionPointer] = t.positions[s + r]),
          (e.normals[this.positionPointer] = t.normals[s + r]),
          this.positionPointer++);
    }
    buildDirectrixSegment(t, e, s, i, r, n) {
      const o = t.types(e),
        a = t.indexes(e);
      switch (o) {
        case S.LineSegment:
          this.buildLineSegment(t.lineSegments(a), i, s, r, n);
          break;
        case S.PolyLine:
          this.buildPolyLine(t.polyLines(a), i, s, r, n);
          break;
        case S.Arc:
          this.buildArc(t.arcs(a), i, s, r, n);
      }
      ((n.isStartSegment = !1), (n.isEndSegment = !1));
    }
    buildPolyLine(t, e, s, i, r) {
      for (let n = 1, o = t.pointsLength(); n < o; n++)
        (this.lineStart.set(t.points(n - 1).x(), t.points(n - 1).y(), t.points(n - 1).z()),
          this.lineEnd.set(t.points(n).x(), t.points(n).y(), t.points(n).z()),
          this.tmp.copy(this.lineEnd).sub(this.lineStart).normalize(),
          this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
          this.buildCrossSection(this.lineStart, e, this.lineQuaternion, s, i),
          1 === n
            ? this.connectFirstCrossSection(s, i, r, this.lineStart, S.PolyLine)
            : this.buildCrossSectionIndices(s, i),
          this.buildCrossSection(this.lineEnd, e, this.lineQuaternion, s, i),
          n !== o - 1 || r.isEndSegment
            ? this.buildCrossSectionIndices(s, i, !0)
            : ((r.position = this.lineEnd), (r.type = S.PolyLine)),
          this.connectCrossSections(s, i));
    }
    connectFirstCrossSection(t, e, s, i, r) {
      s.isStartSegment
        ? this.buildCrossSectionIndices(t, e)
        : gr(s.type, r) && _r(s.position, i)
          ? this.connectCrossSections(t, e, !0)
          : (this.buildCrossSectionIndices(t, e, !0, !0), this.buildCrossSectionIndices(t, e));
    }
    buildStartCrossSection(t, e, s, i, r) {
      (this.tmp.copy(e).sub(t).normalize(),
        this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
        this.buildCrossSection(t, s, this.lineQuaternion, i, r));
    }
    buildMidCrossSection(t, e, s, i, r, n) {
      (this.tmp.copy(s).sub(t).normalize(),
        this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
        this.buildCrossSection(e, i, this.lineQuaternion, r, n),
        this.connectCrossSections(r, n, !0));
    }
    buildEndCrossSection(t, e, s, i, r) {
      (this.tmp.copy(e).sub(t).normalize(),
        this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
        this.buildCrossSection(e, s, this.lineQuaternion, i, r));
    }
    arcCrossSections = [];
    buildArc(t, e, s, i, r) {
      const n = Ji(t);
      ((this.arcCrossSections = dr(t, n)),
        this.buildStartCrossSection(this.arcCrossSections[0], this.arcCrossSections[1], e, s, i),
        this.connectFirstCrossSection(s, i, r, this.arcCrossSections[0], S.Arc));
      for (let t = 0; t < n - 2; t++)
        this.buildMidCrossSection(
          this.arcCrossSections[t],
          this.arcCrossSections[t + 1],
          this.arcCrossSections[t + 2],
          e,
          s,
          i
        );
      (this.buildEndCrossSection(this.arcCrossSections[n - 2], this.arcCrossSections[n - 1], e, s, i),
        r.isEndSegment
          ? this.buildCrossSectionIndices(s, i, !0)
          : ((r.position = this.arcCrossSections[n - 1]), (r.type = S.Arc)),
        this.connectCrossSections(s, i, !0));
    }
    lineStart = new Ht();
    lineEnd = new Ht();
    lineQuaternion = new jt();
    buildLineSegment(t, e, s, i, r) {
      const n = t.start(),
        o = t.end();
      (this.lineStart.set(n.x(), n.y(), n.z()),
        this.lineEnd.set(o.x(), o.y(), o.z()),
        this.tmp.copy(this.lineEnd).sub(this.lineStart).normalize(),
        this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
        this.buildCrossSection(this.lineStart, e, this.lineQuaternion, s, i),
        this.connectFirstCrossSection(s, i, r, this.lineStart, S.LineSegment),
        this.buildCrossSection(this.lineEnd, e, this.lineQuaternion, s, i),
        r.isEndSegment
          ? this.buildCrossSectionIndices(s, i, !0)
          : ((r.position = this.lineEnd), (r.type = S.LineSegment)),
        this.connectCrossSections(s, i));
    }
    crossSectionPoints;
    tmp = new Ht();
    buildCrossSection(t, e, s, i, r) {
      this.updateCrossSectionsPoints(r);
      for (let n = 0; n < r; n++)
        (this.tmp.copy(this.crossSectionPoints[n]).multiplyScalar(e).applyQuaternion(s).add(t),
          (i.positions[this.positionPointer] = this.tmp.x),
          (i.positions[this.positionPointer + 1] = this.tmp.y),
          (i.positions[this.positionPointer + 2] = this.tmp.z),
          this.tmp.copy(this.crossSectionPoints[n]).applyQuaternion(s),
          (i.normals[this.positionPointer] = this.tmp.x * $s),
          (i.normals[this.positionPointer + 1] = this.tmp.y * $s),
          (i.normals[this.positionPointer + 2] = this.tmp.z * $s),
          (this.positionPointer += 3));
    }
    updateCrossSectionsPoints(t) {
      if (!this.crossSectionPoints || this.crossSectionPoints.length !== t) {
        this.crossSectionPoints = [];
        for (let e = 0; e < t; e++) {
          const s = (2 * Math.PI * e) / t;
          this.crossSectionPoints.push(new Ht(Math.sin(s), Math.cos(s), 0));
        }
      }
    }
    buildCrossSectionIndices(t, e, s = !1, i = !1) {
      for (let r = 0; r < e - 2; r++)
        ((t.indices[this.indexPointer++] = this.positionPointer / 3 - e * (i ? 2 : 1)),
          (t.indices[this.indexPointer++] = this.positionPointer / 3 + r + (s ? 2 : 1) - e * (i ? 2 : 1)),
          (t.indices[this.indexPointer++] = this.positionPointer / 3 + r + (s ? 1 : 2) - e * (i ? 2 : 1)));
    }
    connectCrossSections(t, e, s = !1) {
      const i = this.positionPointer / 3 - e,
        r = i;
      let n = i - e;
      s && (n = this.getMatchCrossSectionPoint(i, t, e));
      for (let s = 0; s < e; s++) {
        const o = (s + 1) % e,
          a = n + s >= i ? n + s - e : n + s,
          h = n + o >= i ? n + o - e : n + o,
          c = r + s >= i + e ? r + s - e : r + s,
          l = r + o >= i + e ? r + o - e : r + o;
        ((t.indices[this.indexPointer++] = c),
          (t.indices[this.indexPointer++] = l),
          (t.indices[this.indexPointer++] = a),
          (t.indices[this.indexPointer++] = a),
          (t.indices[this.indexPointer++] = l),
          (t.indices[this.indexPointer++] = h));
      }
    }
    getVertex = (t, e, s) => s.set(e.positions[3 * t], e.positions[3 * t + 1], e.positions[3 * t + 2]);
    getMatchCrossSectionPoint = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht(),
        i = new Ht(),
        r = new cs();
      let n, o, a;
      return (h, c, l) => {
        o = 1 / 0;
        for (let d = 0; d < l; d++) {
          n = 0;
          for (let o = h; o < h + l; o++) {
            this.getVertex(o, c, t);
            const a = o - l + d;
            (this.getVertex(a >= h ? a - l : a, c, e),
              this.getVertex(a + 1 >= h ? a + 1 - l : a + 1, c, s),
              r.set(e, s),
              r.closestPointToPoint(t, !0, i),
              (n += i.distanceTo(t)));
          }
          n < o && ((o = n), (a = h - l + d + 1));
        }
        return a;
      };
    })();
    pickFace(t, e) {}
    pick = (() => {
      const t = [],
        e = new It(),
        s = new rt();
      return (i, r) => {
        ((t.length = 0), this.geometry.sweptDiskSolids(i, e));
        for (let i = 0, n = e.directricesLength(); i < n; i++) {
          e.directrices(i, s);
          const n = e.radius(i);
          (tr(s, (e, s) => {
            t.push(...hr(e, s, r, n));
          }),
            er(
              s,
              (e, s, i) => {
                (t.push(...hr(e, s[0], r, n)),
                  s.forEach((e, i) => {
                    i > 0 && t.push(...hr(s[i - 1], e, r, n));
                  }),
                  t.push(...hr(s[s.length - 1], i, r, n)));
              },
              Ji
            ),
            sr(s, (e, s) => {
              t.push(...hr(e, s, r, n));
            }));
        }
        return t;
      };
    })();
    pickLine = (() => {
      const t = [],
        e = new It(),
        s = new rt();
      return (i, r, n) => {
        t.length = 0;
        const o = (e, s, i, r, n) => {
          t.push({ point: s.clone(), distanceSqToRay: n, snapLineStart: i.clone(), snapLineEnd: r.clone() });
        };
        this.geometry.sweptDiskSolids(i, e);
        for (let t = 0, i = e.directricesLength(); t < i; t++) {
          e.directrices(t, s);
          const i = e.radius(t);
          (mr(s, r, o, i), xr(s, r, Ji, o, i), wr(s, r, o, i));
        }
        return t;
      };
    })();
    pickLineWithCallback = (() => {
      const t = new It(),
        e = new rt();
      return (s, i, r) => {
        this.geometry.sweptDiskSolids(s, t);
        for (let s = 0, n = t.directricesLength(); s < n; s++)
          (t.directrices(s, e), ir(e, i, r), rr(e, i, Ji, r), nr(e, i, r));
      };
    })();
    pickPoint = (() => {
      const t = [],
        e = new It(),
        s = new rt();
      return (i, r, n) => {
        ((t.length = 0), this.geometry.sweptDiskSolids(i, e));
        for (let i = 0, n = e.directricesLength(); i < n; i++) {
          e.directrices(i, s);
          const n = e.radius(i),
            o = this.getCrossSectionsPointCount(n);
          (this.updateCrossSectionsPoints(o),
            tr(s, (e, s) => {
              (this.tmp.copy(e).sub(s).normalize(),
                this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
                t.push(cr(e, this.lineQuaternion, r, n)),
                t.push(cr(s, this.lineQuaternion, r, n)));
            }),
            er(
              s,
              (e, s, i) => {
                (this.tmp.copy(e).sub(s[0]).normalize(),
                  this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
                  t.push(cr(e, this.lineQuaternion, r, n)),
                  this.tmp
                    .copy(s[s.length - 1])
                    .sub(i)
                    .normalize(),
                  this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
                  t.push(cr(i, this.lineQuaternion, r, n)));
              },
              Ji
            ),
            sr(s, (e, s) => {
              (this.tmp.copy(e).sub(s).normalize(),
                this.lineQuaternion.setFromUnitVectors(Ys.up, this.tmp),
                t.push(cr(e, this.lineQuaternion, r, n)),
                t.push(cr(s, this.lineQuaternion, r, n)));
            }));
        }
        return t.filter((t) => void 0 !== t);
      };
    })();
  }
  const _r = (t, e) => t.distanceToSquared(e) < 1e-8,
    gr = (t, e) => t === S.Arc || e === S.Arc,
    fr = (t, e, s) => t + e + s <= Qs,
    yr = (() => {
      const t = new Ht();
      return (e, s, i, r, n) => {
        hr(e, s, i, n).forEach((n) => {
          n.point && (i.distanceSqToSegment(e, s, void 0, t), r(void 0, t, e, s, void 0));
        });
      };
    })();
  function mr(t, e, s, i) {
    tr(t, (t, r) => {
      yr(t, r, e, s, i);
    });
  }
  function xr(t, e, s, i, r) {
    er(
      t,
      (t, s, n) => {
        (yr(t, s[0], e, i, r),
          s.forEach((t, n) => {
            n > 0 && yr(s[n - 1], t, e, i, r);
          }),
          yr(s[s.length - 1], n, e, i, r));
      },
      s
    );
  }
  function wr(t, e, s, i) {
    sr(t, (t, r) => {
      yr(t, r, e, s, i);
    });
  }
  class Sr extends br {
    textureManager;
    geometryType = d.GridLineContainer;
    snapGeometryType = 1;
    intersections = [];
    surfaceNormals = new Array();
    textureDescs;
    gridArc = new lt();
    arc = new E();
    gridLineSegment = new bt();
    fontStyle = { size: 16, font: 'sans-serif' };
    labelOffset = { x: 0, y: -1.2 };
    constructor(t, e, s) {
      (super(t, e), (this.textureManager = s));
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryDatas(t),
        i = s ? s[0] : void 0,
        r = s ? s[1] : void 0;
      if (i && !i.positions && e) {
        const e = this.geometry.gridLineContainers(t);
        (this.build(e, i, r, t), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
    async createGeometryPrototypes() {
      this.textureDescs = new Array(this.geometry.gridLineContainersLength());
      const t = new ut();
      for (let e = 0, s = this.geometry.gridLineContainersLength(); e < s; e++) {
        this.geometry.gridLineContainers(e, t);
        const s = [this.createGeometryPrototype(t, 1), this.createGeometryPrototype(t, 2)],
          i = t.gridLineSegmentsLength(),
          r = i + t.gridArcsLength();
        if (r > 0) {
          const n = new Array(r),
            o = new Array(r).fill(this.fontStyle);
          for (let e = 0; e < r; e++)
            e < i
              ? (t.gridLineSegments(e, this.gridLineSegment), (n[e] = this.gridLineSegment.axisTag()))
              : (t.gridArcs(e - i, this.gridArc), (n[e] = this.gridArc.axisTag()));
          ((this.textureDescs[e] = await this.textureManager.sendTexts(n, o)),
            (s[1].textureId = this.textureDescs[e][0].textureId));
        }
        this.setGeometryPrototype(e, s);
      }
    }
    build(t, e, s, i) {
      const r = this.buildGridLines(t, e),
        n = this.buildGridArcs(t, e, r);
      (s && this.buildGridLabels(t, s, this.textureDescs[i]),
        (this.surfaceNormals[i] = new Ht()),
        (this.intersections[i] = this.buildIntersections(e.positions, n / 6, this.surfaceNormals[i])));
    }
    buildGridArcs(t, e, s) {
      for (let i = 0, r = t.gridArcsLength(); i < r; i++)
        (t.gridArcs(i, this.gridArc), this.gridArc.arc(this.arc), (s = lr.buildArcs(this.arc, e, s)));
      return s;
    }
    buildGridLines(t, e) {
      ((e.positions = new Float32Array(e.positionsLength)), (e.normals = new Int16Array(e.normalsLength)));
      let s = 0;
      const i = new dt();
      for (let r = 0, n = t.gridLineSegmentsLength(); r < n; r++)
        (t.gridLineSegments(r, this.gridLineSegment), this.gridLineSegment.lineSegment(i), (s = lr.buildLine(i, e, s)));
      return s;
    }
    buildGridLabels(t, e, s) {
      ((e.positions = new Float32Array(e.positionsLength)),
        (e.pointUvs = new Float32Array(e.pointUvsLength)),
        (e.pointSizes = new Float32Array(e.pointSizesLength)));
      const i = new dt(),
        r = new D(),
        n = new D(),
        o = new Ht(),
        a = new Ht(),
        h = new Ht(),
        c = new Ht(),
        l = t.gridLineSegmentsLength(),
        d = l + t.gridArcsLength();
      for (let b = 0; b < d; b++) {
        b < l
          ? (t.gridLineSegments(b, this.gridLineSegment),
            this.gridLineSegment.lineSegment(i),
            this.gridLineSegment.lineSegment().start(r),
            this.gridLineSegment.lineSegment().end(n),
            o.set(r.x(), r.y(), r.z()),
            a.set(n.x(), n.y(), n.z()))
          : (t.gridArcs(b - l, this.gridArc),
            this.gridArc.arc(this.arc),
            h.set(this.arc.center().x(), this.arc.center().y(), this.arc.center().z()),
            c.set(this.arc.axis().x(), this.arc.axis().y(), this.arc.axis().z()),
            o.set(this.arc.refDirection().x(), this.arc.refDirection().y(), this.arc.refDirection().z()),
            a.copy(o),
            a.applyAxisAngle(c, this.arc.angle()),
            a.multiplyScalar(this.arc.radius()),
            a.add(h),
            o.multiplyScalar(this.arc.radius()),
            o.add(h));
        const d = s[b],
          u = (this.labelOffset.x * d.width) / 2,
          p = (this.labelOffset.y * d.height) / 2;
        ((e.positions[6 * b + 0] = o.x),
          (e.positions[6 * b + 1] = o.y),
          (e.positions[6 * b + 2] = o.z),
          (e.positions[6 * b + 3] = a.x),
          (e.positions[6 * b + 4] = a.y),
          (e.positions[6 * b + 5] = a.z),
          e.pointUvs.set(d.pointUvs, 8 * b),
          e.pointUvs.set(d.pointUvs, 8 * b + 4),
          (e.pointSizes[8 * b + 0] = e.pointSizes[8 * b + 4] = -d.width / 2 + u),
          (e.pointSizes[8 * b + 1] = e.pointSizes[8 * b + 5] = -d.height / 2 + p),
          (e.pointSizes[8 * b + 2] = e.pointSizes[8 * b + 6] = d.width / 2 + u),
          (e.pointSizes[8 * b + 3] = e.pointSizes[8 * b + 7] = d.height / 2 + p));
      }
    }
    buildIntersections = (() => {
      const t = [],
        e = [],
        s = [],
        i = 1e-4,
        r = new Ht(),
        n = new Ht(),
        o = new Ht(),
        a = new Ht(),
        h = new $e(),
        c = new Ht(),
        l = new Ht(),
        d = new Ht();
      return (b, u, p) => {
        ((t.length = 0), (e.length = 0), (s.length = 0));
        for (let _ = 0; _ < u; ++_) {
          (r.set(b[6 * _], b[6 * _ + 1], b[6 * _ + 2]),
            n.set(b[6 * _ + 3], b[6 * _ + 4], b[6 * _ + 5]),
            o.copy(n).sub(r),
            a.copy(o).normalize(),
            h.set(r, a));
          for (let b = 0; b < t.length; ++b) {
            h.distanceSqToSegment(t[b], e[b], null, c) < i &&
              (l.copy(c).sub(r),
              d.copy(c).sub(n),
              o.dot(l) >= -1e-4 &&
                o.dot(d) <= i &&
                (s.push(c.clone()), 0 === p.lengthSq() && p.crossVectors(a, c.sub(t[b]))));
          }
          (t.push(r.clone()), e.push(n.clone()));
        }
        return s.slice();
      };
    })();
    createGeometryPrototype(t, e) {
      const s = t.gridLineSegmentsLength(),
        i = t.gridArcsLength(),
        r = s + i,
        n = s + (lr.getTotalGridArcSectionsCount(t) - i);
      return 2 === e
        ? { objectType: 2, positionsLength: 2 * r * 3, pointUvsLength: 2 * r * 4, pointSizesLength: 2 * r * 4 }
        : { objectType: 1, positionsLength: 2 * n * 3 };
    }
    pick(t, e, s) {
      return this.pickLine(t, e, s);
    }
    pickFace(t, e, s) {
      if (0 !== this.surfaceNormals[t].lengthSq()) return this.pickLine(t, e, s);
    }
    pickLine = (() => {
      const t = [];
      return (e, s, i) => {
        t.length = 0;
        return (
          this.pickLineWithCallback(e, s, (s, r, n, o, a) => {
            i.containsPoint(r) &&
              t.push({
                point: r.clone(),
                distanceSqToRay: a,
                snapLineStart: n.clone(),
                snapLineEnd: o.clone(),
                normal: this.surfaceNormals[e],
              });
          }),
          t
        );
      };
    })();
    pickLineWithCallback = (() => {
      const t = new ut(),
        e = new Ht(),
        s = new Ht();
      return (i, r, n) => {
        this.geometry.gridLineContainers(i, t);
        const o = this.getGeometries(i, !0),
          a = (Array.isArray(o) ? o[0] : o).positions,
          h = t.gridLineSegmentsLength(),
          c = t.gridArcsLength();
        for (let i = 0, o = h + (lr.getTotalGridArcSectionsCount(t) - c); i < o; ++i)
          (e.set(a[6 * i], a[6 * i + 1], a[6 * i + 2]),
            s.set(a[6 * i + 3], a[6 * i + 4], a[6 * i + 5]),
            ar(e, s, r, n));
      };
    })();
    pickPoint(t, e, s) {
      return (
        this.intersections[t] || this.getGeometries(t, !0),
        this.intersections[t].filter((t) => s.containsPoint(t)).map((t) => ({ point: t.clone() }))
      );
    }
  }
  class vr extends Js {
    createGeometryPrototype(t, e) {
      return { objectType: e, positionsLength: 3, pointUvsLength: 4, pointSizesLength: 4 };
    }
    pick(t, e, s) {
      return this.pickPoint(t, e, s);
    }
    pickFace(t, e) {}
    pickLine(t, e, s) {}
    pickPoint(t, e, s) {
      return s.containsPoint(Ys.zero) ? [{ point: Ys.zero.clone() }] : void 0;
    }
  }
  class Ir extends vr {
    geometryType = d.TexturedBillboard;
    snapGeometryType = 2;
    texturedBillboard = new Lt();
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.texturedBillboardsLength(); t < e; t++) {
        this.geometry.texturedBillboards(t, this.texturedBillboard);
        const e = this.texturedBillboard.isInWorldUnits() ? 3 : 2;
        this.setGeometryPrototype(t, this.createGeometryPrototype(this.texturedBillboard, e));
      }
    }
    build(t, e) {
      ((e.positions = new Float32Array(e.positionsLength)),
        (e.pointUvs = new Float32Array(e.pointUvsLength)),
        (e.pointSizes = new Float32Array(e.pointSizesLength)),
        (e.pointUvs[0] = t.leftUpUv().x()),
        (e.pointUvs[1] = t.rightDownUv().y()),
        (e.pointUvs[2] = t.rightDownUv().x()),
        (e.pointUvs[3] = t.leftUpUv().y()),
        (e.pointSizes[0] = t.leftUpXy().x()),
        (e.pointSizes[1] = t.leftUpXy().y()),
        (e.pointSizes[2] = t.rightDownXy().x()),
        (e.pointSizes[3] = t.rightDownXy().y()));
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      return (
        !s.positions &&
          e &&
          (this.geometry.texturedBillboards(t, this.texturedBillboard),
          this.build(this.texturedBillboard, s),
          this.calculateMemSizeAndCache(t, s)),
        s
      );
    }
  }
  class Mr extends vr {
    textureManager;
    geometryType = d.BillboardText;
    snapGeometryType = 2;
    textureDescs;
    billboardText = new X();
    textStyle = new Mt();
    constructor(t, e, s) {
      (super(t, e), (this.textureManager = s));
    }
    async createGeometryPrototypes() {
      const t = new Array(this.geometry.billboardTextsLength()),
        e = new Array(this.geometry.billboardTextsLength());
      for (let s = 0, i = this.geometry.billboardTextsLength(); s < i; s++) {
        (this.geometry.billboardTexts(s, this.billboardText),
          this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle));
        const i = !!(1 & this.textStyle.options());
        ((t[s] = this.billboardText.text()),
          (e[s] = {
            font: this.textStyle.font(),
            size: i ? Math.max(this.textStyle.size(), 32) : this.textStyle.size(),
            underlined: !!(2 & this.textStyle.options()),
          }));
      }
      this.textureDescs = await this.textureManager.sendTexts(t, e);
      for (let t = 0, e = this.geometry.billboardTextsLength(); t < e; t++) {
        (this.geometry.billboardTexts(t, this.billboardText),
          this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle));
        const e = !!(1 & this.textStyle.options()),
          s = e ? 3 : 2,
          i = this.createGeometryPrototype(this.billboardText, s),
          r = this.textureDescs[t];
        if (e) {
          const t = this.textStyle.size() / 32;
          ((r.width *= t), (r.height *= t));
        }
        ((i.textureId = r.textureId), this.setGeometryPrototype(t, i));
      }
    }
    build(t, e) {
      return (
        (e.positions = new Float32Array(e.positionsLength)),
        (e.pointUvs = new Float32Array(e.pointUvsLength)),
        (e.pointSizes = new Float32Array(e.pointSizesLength)),
        e
      );
    }
    buildText(t, e, s, i) {
      this.build(t, i);
      const r = this.textureDescs[s];
      let n;
      switch (e.alignment()) {
        case c.Invalid:
          n = c.LeftTop;
          break;
        case c.LeftBaseLine:
        case c.LeftBottomBaseLine:
          n = c.LeftBottom;
          break;
        case c.CenterBaseLine:
        case c.CenterBottomBaseLine:
          n = c.CenterBottom;
          break;
        case c.RightBaseLine:
        case c.RightBottomBaseLine:
          n = c.RightBottom;
          break;
        default:
          n = e.alignment();
      }
      const o = ~~((n - 1) % 3) - 1,
        a = ~~((n - 1) / 3) - 1 - 2 * this.textStyle.horizontalAlign(),
        h = o - 2 * this.textStyle.verticalAlign();
      (i.pointUvs.set(r.pointUvs),
        (i.pointSizes[0] = -0.5 * (r.width + r.width * a)),
        (i.pointSizes[1] = -0.5 * (r.height + r.height * h)),
        (i.pointSizes[2] = 0.5 * (r.width - r.width * a)),
        (i.pointSizes[3] = 0.5 * (r.height - r.height * h)));
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      return (
        !s.positions &&
          e &&
          (this.geometry.billboardTexts(t, this.billboardText),
          this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle),
          this.buildText(this.billboardText, this.textStyle, t, s),
          this.calculateMemSizeAndCache(t, s)),
        s
      );
    }
  }
  class Fr {
    modelId;
    messenger;
    actions = [];
    intervalId;
    constructor(t, e) {
      ((this.modelId = t), (this.messenger = e), (this.intervalId = setInterval(() => this.update(), 50)));
    }
    send(t) {
      (this.actions.push(t), this.actions.length > 20 && this.update());
    }
    update() {
      if (0 === this.actions.length) return;
      const t = { type: 2, modelId: this.modelId, actions: this.actions };
      ((this.actions = []), this.messenger.request(t, Fr.getTransferables(t)));
    }
    static getTransferables(t) {
      const e = [];
      for (const s of t.actions) {
        if (0 === s.actionType) {
          const t = s;
          (t.positions && e.push(t.positions.buffer),
            t.indices && e.push(t.indices.buffer),
            t.normals && e.push(t.normals.buffer),
            t.uvs && e.push(t.uvs.buffer),
            t.pointUvs && e.push(t.pointUvs.buffer),
            t.pointSizes && e.push(t.pointSizes.buffer),
            t.ids && e.push(t.ids.buffer));
        }
        if (0 === s.actionType || 2 === s.actionType) {
          const t = s;
          (t.state.visible && (e.push(t.state.visible.starts.buffer), e.push(t.state.visible.counts.buffer)),
            t.state.hovered && (e.push(t.state.hovered.starts.buffer), e.push(t.state.hovered.counts.buffer)),
            t.state.selected && (e.push(t.state.selected.starts.buffer), e.push(t.state.selected.counts.buffer)),
            t.state.customMaterialRanges &&
              (e.push(t.state.customMaterialRanges.starts.buffer),
              e.push(t.state.customMaterialRanges.counts.buffer),
              e.push(t.state.customMaterialIds.buffer)));
        }
      }
      return e;
    }
    removePendingUpdateFinishedAction() {
      this.actions = this.actions.filter((t) => 3 !== t.actionType);
    }
    dispose() {
      clearInterval(this.intervalId);
    }
  }
  class Lr {
    length;
    pickPriorityMask = 96;
    state;
    customMaterialIds;
    constructor(t) {
      ((this.length = t), (this.state = new Uint8Array(t)), (this.customMaterialIds = new Uint16Array(t)));
    }
    isVisible(t) {
      return this.is(t, 1);
    }
    isSelfVisible(t) {
      return this.is(t, 2);
    }
    isSelected(t) {
      return this.is(t, 3);
    }
    isHovered(t) {
      return this.is(t, 4);
    }
    is(t, e) {
      const s = 1 << e;
      return !!(this.state[t] & s);
    }
    set(t, e, s) {
      const i = 1 << e;
      this.state[t] = s ? this.state[t] | i : this.state[t] & ~i;
    }
    getPickPriority(t) {
      return (this.state[t] & this.pickPriorityMask) >> 5;
    }
    resetVisibility() {
      for (let t = 0, e = this.state.length; t < e; t++) this.setVisible(t, !0);
    }
    resetSelfVisibility() {
      for (let t = 0, e = this.state.length; t < e; t++) this.setSelfVisible(t, !0);
    }
    setPickPriority(t, e) {
      const s = e << 5,
        i = this.state[t];
      this.state[t] = (i & ~this.pickPriorityMask) | s;
    }
    resetPickPriority() {
      for (let t = 0, e = this.state.length; t < e; t++) this.setPickPriority(t, 0);
    }
    setVisible(t, e) {
      this.set(t, 1, e);
    }
    setSelfVisible(t, e) {
      this.set(t, 2, e);
    }
    setSelected(t, e) {
      this.set(t, 3, e);
    }
    setHovered(t, e) {
      this.set(t, 4, e);
    }
    clearSelection() {
      for (let t = 0, e = this.state.length; t < e; t++) this.setSelected(t, !1);
    }
    resetHovered() {
      for (let t = 0, e = this.state.length; t < e; t++) this.setHovered(t, !1);
    }
    resetMaterialIds() {
      this.customMaterialIds.fill(0);
    }
    setCustomMaterialId(t, e) {
      if (e > 65535) throw new Error('Material ID 16 bit overflow');
      this.customMaterialIds[t] = e;
    }
    getCustomMaterialId(t) {
      return this.customMaterialIds[t];
    }
  }
  class zr extends br {
    geometryType = d.AlignmentCurve;
    snapGeometryType = 1;
    createGeometryPrototypes() {
      for (let t = 0, e = this.geometry.alignmentCurvesLength(); t < e; t++) {
        const e = this.geometry.alignmentCurves(t);
        this.setGeometryPrototype(t, this.createGeometryPrototype(e));
      }
    }
    getGeometries(t, e = !0) {
      const s = this.getCachedGeometryData(t);
      if (s && !s.positions && e) {
        const e = this.geometry.alignmentCurves(t);
        (this.build(e, s), this.calculateMemSizeAndCache(t, s));
      }
      return s;
    }
    createGeometryPrototype(t) {
      return { objectType: 1, positionsLength: 6 * zr.computeTesselationCount(t, 0.1) };
    }
    build(t, e) {
      ((e.positions = new Float64Array(e.positionsLength)), (e.normals = new Int16Array(e.normalsLength)));
      zr.buildSegments(t, 0.1, e);
    }
    pick(t, e, s) {
      return this.pickLine(t, e, s);
    }
    pickFace(t, e) {}
    pickLineWithCallback(t, e, s) {
      !(function (t, e, s) {
        or(t, (t, i) => {
          ar(t, i, e, s);
        });
      })(this.getGeometries(t).positions, e, s);
    }
    pickPoint(t, e, s) {}
    static computeTesselationCount(t, e) {
      let s = 0;
      const i = zr.buildSpans(t, e);
      if (!i) return 0;
      const r = t.horizontalCurve();
      let n = r.startAlongDistance();
      for (let t = 0, e = r.segmentTypesLength(); t < e; t++) {
        n += zr.horizontalCurveGetSegmentAt(r, t).segmentLength();
      }
      const o = t.verticalCurve();
      for (const t of i)
        if (t.hasHorizontalCurve && t.hasVerticalCurve) {
          const e = r.segmentTypes(t.horizontalCurveIndex),
            i = o.segmentTypes(t.verticalCurveIndex),
            n = zr.getTessellationCountHorizontal(e),
            a = zr.getTessellationCountVertical(i);
          s += Math.max(n, a);
        }
      return s;
    }
    static buildSegments = (() => {
      const t = new os(),
        e = new os(),
        s = new Ht(),
        i = new Ht();
      return (r, n, o) => {
        let a = 0;
        const h = zr.buildSpans(r, n);
        if (null === h) return;
        const c = r.horizontalCurve();
        let l = c.startAlongDistance();
        const d = [];
        for (let t = 0, e = c.segmentTypesLength(); t < e; t++) {
          d.push(l);
          l += zr.horizontalCurveGetSegmentAt(c, t).segmentLength();
        }
        const b = r.verticalCurve();
        for (const r of h)
          if (r.hasHorizontalCurve && r.hasVerticalCurve) {
            const n = c.segmentTypes(r.horizontalCurveIndex),
              h = zr.horizontalCurveGetSegmentAt(c, r.horizontalCurveIndex),
              l = b.segmentTypes(r.verticalCurveIndex),
              u = zr.verticalCurveGetSegmentAt(b, r.verticalCurveIndex),
              p = zr.getTessellationCountHorizontal(n),
              _ = zr.getTessellationCountVertical(l),
              g = Math.max(p, _),
              f = d[r.horizontalCurveIndex];
            (zr.horizontalSegmentGetPointAt(n, h, r.startDistance - f, t),
              i.set(t.x, t.y, zr.segmentGetElevationAt(l, u, r.startDistance)),
              r.startDistance);
            for (let t = 1; t <= g; t++) {
              const c = r.startDistance + (t / g) * r.horizontalLength;
              (zr.horizontalSegmentGetPointAt(n, h, c - f, e),
                s.set(e.x, e.y, zr.segmentGetElevationAt(l, u, c)),
                (o.positions[a] = i.x),
                (o.positions[a + 1] = i.y),
                (o.positions[a + 2] = i.z),
                (o.positions[a + 3] = s.x),
                (o.positions[a + 4] = s.y),
                (o.positions[a + 5] = s.z),
                (a += 6),
                i.copy(s));
            }
          }
      };
    })();
    static horizontalCurveGetSegmentAt(t, e) {
      let s = 0;
      const i = t.segmentTypes(e);
      for (let r = 0; r < e; r++) t.segmentTypes(r) === i && (s += 1);
      switch (i) {
        case u.LineSegment:
          return t.lineSegments(s);
        case u.CircularArcSegment:
          return t.circularArcSegments(s);
        case u.ClothoidalArcSegment:
          return t.clothoidalArcSegments(s);
        case u.TransientCurveSegment:
          return t.transitionArcSegments(s);
      }
    }
    static verticalCurveGetSegmentAt(t, e) {
      let s = 0;
      const i = t.segmentTypes(e);
      for (let r = 0; r < e; r++) t.segmentTypes(r) === i && (s += 1);
      switch (i) {
        case I.LineSegment:
          return t.lineSegments(s);
        case I.CircularArcSegment:
          return t.circularArcSegments(s);
        case I.ParabolicArcSegment:
          return t.parabolicArcSegments(s);
      }
    }
    static horizontalSegmentGetPointAt = (() => {
      const t = new os(),
        e = new os(),
        s = new os();
      return (i, r, n, o) => {
        switch (i) {
          case u.LineSegment:
            (n < 0 ? (n = 0) : n > r.segmentLength() && (n = r.segmentLength()),
              o.setX(r.startPoint().x() + n * Math.cos(r.startDirection())),
              o.setY(r.startPoint().y() + n * Math.sin(r.startDirection())));
            break;
          case u.CircularArcSegment: {
            const i = r.radius(),
              a = r.isCcw(),
              h = n / i,
              c = r.startDirection() + (a ? -Math.PI : Math.PI) / 2 + (a ? h : -h),
              l = r.startDirection() + (a ? Math.PI : -Math.PI) / 2;
            (t.set(Math.cos(l) * i, Math.sin(l) * i),
              e.set(r.startPoint().x(), r.startPoint().y()),
              e.add(t),
              o.addVectors(e, s.set(Math.cos(c) * i, Math.sin(c) * i)));
            break;
          }
          case u.ClothoidalArcSegment:
            break;
          case u.TransientCurveSegment:
            switch (r.type()) {
              case h.ClothoidCurve:
                if (r.isStartRadiusCcw() === r.isEndRadiusCcw())
                  return zr.segmentClothoidGetPointAt(r, n, r.isStartRadiusCcw(), o);
                if (0 === r.endRadius()) return zr.segmentClothoidGetPointAt(r, n, r.isStartRadiusCcw(), o);
                if (0 === r.startRadius()) return zr.segmentClothoidGetPointAt(r, n, r.isEndRadiusCcw(), o);
                break;
              case h.BiquadraticParabola:
              case h.BlossCurve:
              case h.CosineCurve:
              case h.SineCurve:
                console.error('horizontal segment of type ' + r.type() + ' not yet implemented');
            }
        }
        return new os();
      };
    })();
    static segmentClothoidGetPointAt = (() => {
      const t = new os();
      return (e, s, i, r) => {
        const n = zr.segmentClothoidSpaceLocation(e, s),
          o = n.x,
          a = n.y,
          h = Math.cos(e.startDirection()),
          c = Math.sin(e.startDirection());
        (r.set(e.startPoint().x(), e.startPoint().y()),
          i ? r.add(t.set(h * o - c * a, c * o + h * a)) : r.add(t.set(h * o + c * a, c * o - h * a)));
      };
    })();
    static segmentClothoidSpaceLocation(t, e) {
      if (t.startRadius() === t.endRadius() && 0 === t.startRadius()) return new os(e, 0);
      let s;
      if (
        ((s =
          0 === t.startRadius()
            ? Math.abs(t.endRadius() * t.segmentLength())
            : 0 === t.endRadius()
              ? Math.abs(t.startRadius() * t.segmentLength())
              : Math.abs((t.segmentLength() * t.startRadius() * t.endRadius()) / (t.startRadius() - t.endRadius()))),
        0 === s)
      )
        return new os();
      const i = 0 !== t.startRadius() ? Math.abs(s / t.startRadius()) : 0,
        r = 0 !== t.endRadius() ? Math.abs(s / t.endRadius()) : 0,
        n = Math.sign(r - i) * i,
        o = n + e,
        a = Math.sign(n + o) * Math.sign(t.startRadius() + t.endRadius()),
        h = (a * n * n) / s / 2,
        c = (a * o * o) / s / 2,
        l = n * zr.cloCos(h),
        d = n * zr.cloSin(h),
        b = o * zr.cloCos(c),
        u = o * zr.cloSin(c),
        p = Math.sin(h),
        _ = Math.cos(h);
      return new os(+_ * (b - l) + p * (u - d), -p * (b - l) + _ * (u - d));
    }
    static cloCos(t) {
      const e = t * t;
      return (
        1 -
        e *
          (0.1 -
            e *
              (1 / 216 -
                e * (1 / 9360 - e * (1 / 685440 - e * (1 / 76204800 - e * (1 / 1197504e4 - e / 2528170444800))))))
      );
    }
    static cloSin(t) {
      const e = t * t;
      return (
        t *
        (1 / 3 -
          e *
            (1 / 42 -
              e *
                (1 / 1320 -
                  e *
                    (1 / 75600 -
                      e * (1 / 6894720 - e * (1 / 918086400 - e * (1 / 168129561600 - e / 40537905408e3)))))))
      );
    }
    static segmentGetElevationAt(t, e, s) {
      const i = s - e.startDistAlong();
      switch (((s = i < 0 ? 0 : i > e.horizontalLength() ? e.horizontalLength() : i), t)) {
        case I.LineSegment:
          return e.startHeight() + e.startGradient() * s;
        case I.CircularArcSegment: {
          const t = e,
            i = e.startHeight(),
            r = e.startGradient(),
            n = t.radius(),
            o = s,
            a = Math.sqrt(1 + r * r),
            h = n / a;
          if (t.isConvex()) {
            let t = o - n * (r / a);
            return (t > n && (t = n), i + Math.sqrt(n * n - t * t) - h);
          }
          {
            let t = o + n * (r / a);
            return (t > n && (t = n), i - Math.sqrt(n * n - t * t) + h);
          }
        }
        case I.ParabolicArcSegment: {
          const t = e,
            i = t.isConvex() ? -t.parabolaConstant() : t.parabolaConstant(),
            r = e.startHeight(),
            n = e.startGradient();
          return (s * (s / i + n + n)) / 2 + r;
        }
      }
    }
    static getTessellationCountHorizontal(t, e = 1) {
      switch (t) {
        case u.LineSegment:
          return 1;
        case u.CircularArcSegment:
        case u.TransientCurveSegment:
          return 24 * e;
      }
      return 1;
    }
    static getTessellationCountVertical(t, e = 1) {
      switch (t) {
        case I.LineSegment:
          return 1;
        case I.CircularArcSegment:
        case I.ParabolicArcSegment:
          return 24 * e;
      }
      return 1;
    }
    static buildSpans(t, e) {
      const s = zr.buildVerticalBreaks(t.verticalCurve(), e);
      if (null === s) return null;
      const i = [];
      {
        const e = t.horizontalCurve();
        let i = e.startAlongDistance();
        for (let t = 0, r = e.segmentTypesLength(); t < r; t++) {
          s.push(new Ar(i, !1, !1, t));
          i += zr.horizontalCurveGetSegmentAt(e, t).segmentLength();
        }
        (s.push(new Ar(i, !1, !1, -1)),
          s.sort((t, e) => (t.Distance < e.Distance ? -1 : t.Distance > e.Distance ? 1 : 0)));
      }
      {
        let t = -1,
          r = -1,
          n = !1,
          o = Number.MIN_VALUE;
        for (let a = 0, h = s.length; a < h; a++) {
          const h = s[a];
          (n &&
            ((-1 === r && -1 === t) ||
              (h.Distance - o > e && i.push(new Tr(-1 !== r, -1 !== t, r, t, o, h.Distance - o)))),
            h.IsVertical ? (t = h.CurveIndex) : (r = h.CurveIndex),
            (n = !0),
            (o = h.Distance));
        }
      }
      return i;
    }
    static buildVerticalBreaks(t, e) {
      if (0 === t.segmentTypesLength()) return null;
      const s = [];
      let i = zr.verticalCurveGetSegmentAt(t, 0).startDistAlong();
      for (let r = 0, n = t.segmentTypesLength(); r < n; r++) {
        const n = zr.verticalCurveGetSegmentAt(t, r),
          o = i - n.startDistAlong();
        if (o > e) {
          const t = n.horizontalLength() - o;
          t > e && (s.push(new Ar(i, !0, !0, r)), (i += t));
        } else
          o < -e
            ? (s.push(new Ar(i, !0, !1, -1)),
              s.push(new Ar(n.startDistAlong(), !0, !0, r)),
              (i = n.startDistAlong() + n.horizontalLength()))
            : (s.push(new Ar(n.startDistAlong(), !0, !0, r)), (i = n.startDistAlong() + n.horizontalLength()));
      }
      return (s.push(new Ar(i, !0, !1, -1)), s);
    }
  }
  class Ar {
    constructor(t, e, s, i) {
      ((this.Distance = t), (this.IsVertical = e), (this.HasCurve = s), (this.CurveIndex = i));
    }
    Distance;
    IsVertical;
    HasCurve;
    CurveIndex;
  }
  class Tr {
    hasHorizontalCurve;
    hasVerticalCurve;
    horizontalCurveIndex;
    verticalCurveIndex;
    startDistance;
    horizontalLength;
    instanceId;
    first;
    last;
    constructor(t, e, s, i, r, n) {
      ((this.hasHorizontalCurve = t),
        (this.hasVerticalCurve = e),
        (this.horizontalCurveIndex = s),
        (this.verticalCurveIndex = i),
        (this.startDistance = r),
        (this.horizontalLength = n));
    }
  }
  class Vr {
    static transformFrustum(t, e, s = new Ne()) {
      for (let i = 0; i < s.planes.length; i++) s.planes[i].copy(t.planes[i]).applyMatrix4(e);
      return s;
    }
    static planesIntersectBoxInternal = (() => {
      const t = new Ht();
      return (e, s, i) => {
        for (let r = 0, n = e.length; r < n; r++) {
          const n = e[r].normal;
          if (
            (t.set(
              n.x >= 0 !== i ? s.max.x : s.min.x,
              n.y >= 0 !== i ? s.max.y : s.min.y,
              n.z >= 0 !== i ? s.max.z : s.min.z
            ),
            e[r].distanceToPoint(t) < 0)
          )
            return !1;
        }
        return !0;
      };
    })();
    static planesIntersectBox(t, e) {
      return Vr.planesIntersectBoxInternal(t, e, !1);
    }
    static planesContainBox(t, e) {
      return Vr.planesIntersectBoxInternal(t, e, !0);
    }
    static insideNonIntersectingPlanes(t, e) {
      let s = !0;
      for (const i of e) s = s && i.distanceToPoint(t) >= 0;
      return s;
    }
  }
  class Br {
    queryManager;
    static CENTER_LINE_SNAPPING_PROFILES = [
      'IfcIShapeProfile',
      'IfcCircleProfile',
      'IfcCircleHollowProfile',
      'IfcRectangleHollowProfile',
      'IfcLShapeProfile',
      'IfcUShapeProfile',
      'IfcCShapeProfile',
      'IfcCCShapeProfile',
      'IfcTShapeProfile',
    ];
    static CENTER_LINE_SNAPPING_PROFILE_TYPE_NUMBER = [588, 589, 591, 593, 594, 595, 596, 597];
    brepCentralLinePickableCache = new Map();
    constructor(t) {
      this.queryManager = t;
    }
    isBrepCentralLinePickable(t, e, s, i) {
      const r = t.checkSum.clear().add(t.modelIDHash).add(i).get();
      let n = this.brepCentralLinePickableCache.get(r);
      return (
        void 0 !== n ||
          ((n =
            e.findProfileByKeyWords(s, Br.CENTER_LINE_SNAPPING_PROFILES, Br.CENTER_LINE_SNAPPING_PROFILE_TYPE_NUMBER) ||
            t.isTubeLikeShape(i)),
          this.brepCentralLinePickableCache.set(r, n)),
        n
      );
    }
    pickCentralLine(t, e, s, i, r, n) {
      t instanceof Ei || t instanceof Gi || t instanceof Ri
        ? this.isBrepCentralLinePickable(t, this.queryManager, r, e.index()) && this.pickBrepCentralLine(e, s, i, n)
        : t instanceof pr && n.push(...t.pickLine(e.index(), s, i));
    }
    pickBrepCentralLine = (() => {
      const t = new Ht(),
        e = new Se();
      return (s, i, r, n) => {
        ai.getBoundingBox(s, e);
        const o = ai.getBoundingBoxLongestAxis(e);
        (i.distanceSqToSegment(o.start, o.end, void 0, t),
          r.containsPoint(t) &&
            n.push({ point: t.clone(), snapLineStart: o.start.clone(), snapLineEnd: o.end.clone(), snapType: 3 }));
      };
    })();
    pickCenterPoint(t, e, s, i, r) {
      t instanceof li ? r.push(...t.pickCenterPoint(e, s, i)) : t instanceof pr && r.push(...t.pickPoint(e, s, i));
    }
  }
  class Pr {
    modelId;
    messenger;
    boundingBoxManager;
    entityState;
    layerManager;
    queryManager;
    textureManager;
    materialIdMap;
    geometryBuilders = new Map();
    geometry;
    entities;
    geometryMessenger;
    camera;
    trimbimSettings;
    visibilityPlanes;
    previousCameraDirection = new Ht();
    previousCameraPosition = new Ht();
    instancesProcessedForCurrentCamera = 0;
    instanceIndex = 0;
    updateFinished = !1;
    instanceState;
    instance = new ht();
    definition = new at();
    instancesLength;
    instanceIdsSortedBySize;
    checksum = new Zs();
    centerPicker;
    get geometryStateFull() {
      return { starts: new Uint32Array([0]), counts: new Uint32Array([4294967295]) };
    }
    constructor(t, e, s, i, r, n, o, a, h) {
      ((this.modelId = t),
        (this.messenger = e),
        (this.boundingBoxManager = i),
        (this.entityState = r),
        (this.layerManager = n),
        (this.queryManager = o),
        (this.textureManager = a),
        (this.materialIdMap = h),
        (this.geometryMessenger = new Fr(t, e)),
        (this.geometry = s.geometry()),
        (this.entities = s.entities()),
        (this.instancesLength = this.geometry.instancesLength()),
        (this.instanceState = new Lr(this.instancesLength)),
        (this.instanceIdsSortedBySize = new Int32Array(this.instancesLength)),
        (this.centerPicker = new Br(this.queryManager)),
        this.registerGeometryBuilders(),
        this.sortInstancesBySize());
    }
    registerGeometryBuilders() {
      (this.registerGeometryBuilder(new Ei(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Gi(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Ri(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new ji(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Qi(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Xi(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Yi(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new ur(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new pr(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Sr(this.modelId, this.geometry, this.textureManager)),
        this.registerGeometryBuilder(new Ir(this.modelId, this.geometry)),
        this.registerGeometryBuilder(new Mr(this.modelId, this.geometry, this.textureManager)),
        this.registerGeometryBuilder(new zr(this.modelId, this.geometry)));
    }
    async createGeometryPrototypes() {
      for (const t of this.geometryBuilders.values()) await t.createGeometryPrototypes();
    }
    registerGeometryBuilder(t) {
      this.geometryBuilders.set(t.geometryType, t);
    }
    sortInstancesBySize() {
      for (let t = 0; t < this.instancesLength; t++) this.instanceIdsSortedBySize[t] = t;
      this.instanceIdsSortedBySize.sort(
        (t, e) => this.boundingBoxManager.getSize(e) - this.boundingBoxManager.getSize(t)
      );
    }
    updateLoop(t) {
      try {
        if (this.instancesProcessedForCurrentCamera < this.instancesLength && this.camera)
          for (let e = 0; e < this.instancesLength && (performance.now() - t < 10 || e < 50); e++)
            (this.updateInstanceGeometry(this.instanceIdsSortedBySize[this.instanceIndex]),
              this.instanceIndex++,
              this.instanceIndex >= this.instancesLength && (this.instanceIndex = 0),
              this.instancesProcessedForCurrentCamera++);
        this.instancesProcessedForCurrentCamera >= this.instancesLength &&
          !this.updateFinished &&
          (this.geometryMessenger.send({ actionType: 3, modelId: this.modelId }), (this.updateFinished = !0));
      } catch (t) {
        this.reportError(t);
      }
    }
    updateInstanceState(t, e, s = !1) {
      const i = this.getEntityId(t),
        r = this.entityState.isVisibleByHierarchy(i) && this.entityState.isSelfVisible(i),
        n = this.instanceState.isVisible(t),
        o = this.entityState.isSelectedByHierarchy(i),
        a = this.instanceState.isSelected(t),
        h = this.entityState.isHoveredByHierarchy(i),
        c = this.instanceState.isHovered(t),
        l = this.entityState.getCustomMaterialIdByHierarchy(i),
        d = this.instanceState.getCustomMaterialId(t);
      (r !== n || o !== a || h !== c || l !== d || s) && this.setInstanceState(t, r, o, h, l, e);
    }
    isVisible(t) {
      return this.isVisibleByCamera(t) && this.isVisibleByState(t);
    }
    isVisibleByCamera(t) {
      const e = this.boundingBoxManager.getTransformedBoundingBox(t);
      return this.isVisibleByClipPlanes(e) && this.isVisibleByCameraDistance(t, e);
    }
    isVisibleByClipPlanes(t) {
      return Vr.planesIntersectBox(this.visibilityPlanes, t);
    }
    isVisibleByCameraDistance(t, e) {
      const s = this.boundingBoxManager.getSize(t);
      if (0 === s) return !0;
      const i = e.distanceToPoint(this.camera.position),
        r = this.getApproxPixelSize(s, i);
      return s > 2 ? r > 5 : r > 20;
    }
    isVisibleByState(t) {
      return (
        this.geometry.instances(t, this.instance),
        this.entityState.isVisibleByHierarchy(this.instance.entityId()) &&
          this.entityState.isSelfVisible(this.instance.entityId()) &&
          this.layerManager.isVisible(this.instance.layerId())
      );
    }
    getApproxPixelSize = (() => {
      let t, e;
      return (s, i) => {
        let r;
        this.camera.orthoSize
          ? (r = this.camera.orthoSize)
          : (this.camera.fieldOfView !== e &&
              ((t = (function (t, e) {
                return Math.tan(0.5 * t * qt) * e;
              })(this.camera.fieldOfView, 1)),
              (e = this.camera.fieldOfView)),
            (r = t * i));
        return (s / r) * this.camera.resolution;
      };
    })();
    setCamera(t) {
      ((this.camera = t),
        this.forceUpdate(),
        this.restartInstanceIndex(),
        this.camera.clipPlanes
          ? ((this.visibilityPlanes = [...this.camera.frustum.planes]),
            this.visibilityPlanes.push(...this.camera.clipPlanes))
          : (this.visibilityPlanes = this.camera.frustum.planes));
    }
    setSettings(t) {
      ((this.trimbimSettings = t), (Js.maxCacheSize = t.geometryCacheSize));
      for (const e of this.geometryBuilders.values()) e instanceof ci && (e.trimbimSettings = t);
    }
    restartInstanceIndex() {
      const t = this.camera.frustum.planes[4].normal;
      (t.angleTo(this.previousCameraDirection) > 10 * qt &&
        ((this.instanceIndex = 0), this.previousCameraDirection.copy(t)),
        this.camera.position.distanceToSquared(this.previousCameraPosition) > 400 &&
          ((this.instanceIndex = 0), this.previousCameraPosition.copy(this.camera.position)));
    }
    forceUpdate() {
      ((this.updateFinished = !1),
        (this.instancesProcessedForCurrentCamera = 0),
        this.geometryMessenger.removePendingUpdateFinishedAction());
    }
    forceStateUpdate(t) {
      if (t && this.camera)
        for (const e of t) {
          const t = this.boundingBoxManager.getEntityInstanceIds(e);
          if (t) for (const e of t) this.updateInstanceGeometry(e);
        }
      this.forceUpdate();
    }
    getEmptyInstanceGeometry = (() => {
      const t = new Je(),
        e = new Se(),
        s = {};
      return (i, r, n) => (
        ai.getTransform(r, this.entities, this.geometry, t),
        ai.getBoundingBox(n, e),
        (s.instanceId = i),
        (s.materialId = this.materialIdMap[r.surfaceMaterialId()]),
        (s.transform = t),
        (s.boundingBox = e),
        delete s.geometries,
        s
      );
    })();
    setEntityTransform(t, e) {
      for (
        let e = 0;
        e < this.instancesLength && (this.geometry.instances(e, this.instance), this.instance.entityId() !== t);
        e++
      );
      const s = this.geometry.localPlacements(this.instance.localPlacementId()),
        i = ai.placementToMatrix4(s, new Je());
      (e.multiply(i.invert()), ai.setTransform(t, this.entities, e));
      for (let e = 0; e < this.instancesLength; e++)
        this.instance.entityId() === t && this.boundingBoxManager.calculateTransformedBoundingBox(e);
    }
    getGeometryId(t, e, s) {
      return this.checksum.clear().add(t).add(e).add(s).get();
    }
    updateInstanceGeometry(t) {
      this.isVisible(t)
        ? this.instanceState.isVisible(t)
          ? this.updateInstanceState(t, 0)
          : this.showInstanceGeometry(t, 0)
        : this.instanceState.isVisible(t) && this.hideInstanceGeometry(t, 0);
    }
    showInstanceGeometry(t, e) {
      const s = this.getInstanceGeometry(t, e);
      if (s.geometries) {
        const i = this.getEntityId(t),
          r = this.entityState.isVisibleByHierarchy(i) && this.entityState.isSelfVisible(i),
          n = this.entityState.isSelectedByHierarchy(i),
          o = this.entityState.isHoveredByHierarchy(i),
          a = this.entityState.getCustomMaterialIdByHierarchy(i),
          h = this.createBatchState(t, r, n, o, a);
        Xs(s.geometries, (r, n) => {
          this.addGeometry(
            this.getGeometryId(t, n, e),
            r,
            void 0,
            s.materialId,
            s.transform,
            s.boundingBox,
            h,
            e,
            i,
            !0
          );
        });
      }
    }
    getGeometries(t, e, s, i) {
      return 2 === t.lineLODType && 1 === i ? t.getLineLODGeometry(e, s) : t.getGeometries(e, s);
    }
    getInstanceGeometry(t, e) {
      (this.geometry.instances(t, this.instance),
        this.geometry.definitions(this.instance.definitionId(), this.definition));
      const s = this.getEmptyInstanceGeometry(t, this.instance, this.definition),
        i = this.geometryBuilders.get(this.definition.type());
      if (i)
        try {
          s.geometries = this.getGeometries(i, this.definition.index(), !0, e);
        } catch (t) {
          this.reportError(t);
        }
      return s;
    }
    setInstanceState(t, e, s, i, r, n) {
      const o = this.createBatchState(t, e, s, i, r),
        a = this.geometry.instances(t, this.instance).definitionId();
      this.geometry.definitions(a, this.definition);
      Xs(
        this.getGeometries(this.geometryBuilders.get(this.definition.type()), this.definition.index(), !1, n),
        (e, s) => {
          this.sendGeometryState(
            this.getGeometryId(t, s, n),
            e.objectType,
            this.materialIdMap[this.instance.surfaceMaterialId()],
            e.textureId,
            o,
            n
          );
        }
      );
    }
    createBatchState(t, e, s, i, r) {
      return (
        this.instanceState.setVisible(t, e),
        this.instanceState.setSelected(t, s),
        this.instanceState.setHovered(t, i),
        this.instanceState.setCustomMaterialId(t, r),
        {
          visible: e && 0 === r ? this.geometryStateFull : void 0,
          selected: s ? this.geometryStateFull : void 0,
          hovered: i ? this.geometryStateFull : void 0,
          customMaterialRanges: 0 !== r ? this.geometryStateFull : void 0,
          customMaterialIds: 0 !== r ? new Uint16Array([r]) : void 0,
        }
      );
    }
    getEntityId(t) {
      return this.geometry.instances(t, this.instance).entityId();
    }
    sendGeometryState(t, e, s, i, r, n) {
      this.geometryMessenger.send({
        actionType: 2,
        modelId: this.modelId,
        batchId: t,
        objectType: e,
        materialId: s,
        textureId: i,
        state: r,
        lodLevel: n,
      });
    }
    addGeometry(t, e, s, i, r, n, o, a, h, c = !1) {
      const l = c && e.positions ? new Float32Array(e.positions) : e.positions,
        d = c && e.normals ? new Int16Array(e.normals) : e.normals,
        b = c && e.indices ? e.indices.slice() : e.indices,
        u = c && e.uvs ? new Float32Array(e.uvs) : e.uvs,
        p = c && e.pointUvs ? new Float32Array(e.pointUvs) : e.pointUvs,
        _ = c && e.pointSizes ? new Float32Array(e.pointSizes) : e.pointSizes,
        g = c && s ? new Float32Array(s) : s;
      this.geometryMessenger.send({
        actionType: 0,
        modelId: this.modelId,
        objectType: e.objectType,
        batchId: t,
        userData: { id: t, entityId: h },
        state: o,
        indices: b,
        positions: l,
        normals: d,
        uvs: u,
        pointUvs: p,
        pointSizes: _,
        ids: g,
        materialId: i,
        textureId: e.textureId,
        transform: r.clone(),
        boundingBox: n.clone(),
        lodLevel: a,
      });
    }
    hideInstanceGeometry(t, e) {
      this.instanceState.setVisible(t, !1);
      const s = this.geometry.instances(t, this.instance).definitionId();
      this.geometry.definitions(s, this.definition);
      Xs(
        this.getGeometries(this.geometryBuilders.get(this.definition.type()), this.definition.index(), !1, e),
        (s, i) => {
          this.removeGeometry(this.getGeometryId(t, i, e));
        }
      );
    }
    removeGeometry(t) {
      this.geometryMessenger.send({ actionType: 1, modelId: this.modelId, batchId: t, userData: { id: t } });
    }
    getIsMesh(t) {
      return (
        this.geometryBuilders.has(t) && (0 === this.geometryBuilders.get(t).snapGeometryType || t === d.SweptDiskSolid)
      );
    }
    pick = (() => {
      const t = [];
      return (e, s, i, r, n, o) => {
        t.length = 0;
        const a = e.type(),
          h = e.index(),
          c = this.geometryBuilders.get(a);
        if (void 0 === c) return [];
        try {
          const a =
            2 === i
              ? c.pickPoint(h, r, n)
              : 1 === i
                ? c.pickLine(h, r, n)
                : 0 === i
                  ? c.pickFace(h, r, n)
                  : void 0 === i
                    ? c.pick(h, r, n)
                    : void 0;
          (a && a.length && t.push(...a), this.pickCenter(c, e, s, i, r, n, t), this.pickSection(c, h, i, r, n, o, t));
          for (const e of t) e.snapGeometryType = c.snapGeometryType;
          return t;
        } catch (t) {
          this.reportError(t);
        }
      };
    })();
    pickSection(t, e, s, i, r, n, o) {
      const a = t;
      n.length &&
        a.pickClipPlaneSectionLine &&
        (1 === s && o.push(...a.pickClipPlaneSectionLine(e, i, r, n)),
        2 === s && o.push(...a.pickClipPlaneSectionPoint(e, r, n)));
    }
    pickCenter(t, e, s, i, r, n, o) {
      4 === i
        ? this.centerPicker.pickCenterPoint(t, e.index(), r, n, o)
        : 3 === i && this.centerPicker.pickCentralLine(t, e, r, n, s, o);
    }
    reportError(t) {
      (console.error(t),
        this.messenger.request({ type: 1, modelId: this.modelId, errorMessage: t.toString(), stackTrace: t.stack }));
    }
    pickFollowLine(t, e, s) {
      (this.geometry.instances(t, this.instance),
        this.geometry.definitions(this.instance.definitionId(), this.definition));
      let i = { point: void 0, instanceId: t, entityId: 0, pickPriority: 0, cameraDistanceSq: 0 };
      const r = this.geometryBuilders.get(this.definition.type());
      if (r instanceof br) {
        let t = 1 / 0;
        return (
          r.pickLineWithCallback(this.definition.index(), e, (e, r, n, o, a) => {
            ((void 0 === s.originPointId ||
              null === s.originPointId ||
              (s.currentPointId - s.originPointId < 5 && s.currentPointId - s.originPointId >= -5)) &&
              a <= t &&
              ((t = a),
              (i.point = r.clone()),
              (i.snapLineStart = n.clone()),
              (i.snapLineEnd = o.clone()),
              (i.instanceId = s.currentPointId)),
              s.currentPointId++);
          }),
          i
        );
      }
    }
    collide(t, e, s) {
      const i = t.type(),
        r = t.index(),
        n = this.geometryBuilders.get(i);
      return void 0 !== n && n.intersectCapsule(r, e, s);
    }
    getEntityIdsWithGeometry() {
      const t = new Set();
      for (let e = 0; e < this.instancesLength; e++)
        (this.geometry.instances(e, this.instance), t.add(this.instance.entityId()));
      return Array.from(t);
    }
    getGridTags(t) {
      if (
        (this.geometry.instances(t, this.instance),
        this.geometry.definitions(this.instance.definitionId(), this.definition),
        this.definition.type() !== d.GridLineContainer)
      )
        return [];
      const e = [],
        s = new ut(),
        i = new bt(),
        r = new lt();
      this.geometry.gridLineContainers(this.definition.index(), s);
      const n = s.gridLineSegmentsLength(),
        o = n + s.gridArcsLength();
      for (let t = 0; t < o; t++)
        t < n ? (s.gridLineSegments(t, i), e.push(i.axisTag())) : (s.gridArcs(t - n, r), e.push(r.axisTag()));
      return e;
    }
    dispose() {
      this.geometryMessenger.dispose();
      for (const t of this.geometryBuilders.values()) t.dispose();
    }
  }
  class Cr {
    modelBoundingBox = new Se();
    geometry;
    entities;
    instanceTransformedBoxes;
    instanceSizes;
    box = new Se();
    instance = new ht();
    definition = new at();
    vector3 = new Ht();
    transform = new Je();
    entityToInstance;
    constructor(t) {
      ((this.geometry = t.geometry()),
        (this.entities = t.entities()),
        (this.instanceTransformedBoxes = new Float64Array(6 * this.geometry.instancesLength())),
        (this.instanceSizes = new Float32Array(this.geometry.instancesLength())),
        this.calculateBoxes(),
        this.analyzeInstances());
    }
    analyzeInstances() {
      this.entityToInstance = new Array(this.entities.entitiesLength());
      const t = this.geometry.instancesLength(),
        e = new ht(),
        s = new at();
      for (let i = 0; i < t; i++) {
        (this.geometry.instances(i, e), this.geometry.definitions(e.definitionId(), s));
        const t = e.entityId();
        let r = this.entityToInstance[t];
        (r || ((r = []), (this.entityToInstance[t] = r)), r.push(i));
      }
    }
    calculateBoxes() {
      for (let t = 0; t < this.geometry.instancesLength(); t++) {
        (this.geometry.instances(t, this.instance),
          this.geometry.definitions(this.instance.definitionId(), this.definition),
          ai.getBoundingBox(this.definition, this.box));
        const e = this.box.getSize(this.vector3);
        ((this.instanceSizes[t] = e.length()), this.calculateTransformedBoundingBox(t));
      }
    }
    getEntityInstanceIds(t) {
      return this.entityToInstance[t];
    }
    calculateTransformedBoundingBox(t) {
      (this.geometry.instances(t, this.instance),
        this.geometry.definitions(this.instance.definitionId(), this.definition),
        ai.getTransform(this.instance, this.entities, this.geometry, this.transform),
        ai.getBoundingBox(this.definition, this.box),
        this.box.applyMatrix4(this.transform),
        this.modelBoundingBox.union(this.box),
        this.setTransformedBoundingBox(t, this.box));
    }
    setTransformedBoundingBox(t, e) {
      (e.min.toArray(this.instanceTransformedBoxes, 6 * t), e.max.toArray(this.instanceTransformedBoxes, 6 * t + 3));
    }
    getTransformedBoundingBox(t) {
      return (
        this.box.min.fromArray(this.instanceTransformedBoxes, 6 * t),
        this.box.max.fromArray(this.instanceTransformedBoxes, 6 * t + 3),
        this.box
      );
    }
    getSize(t) {
      return this.instanceSizes[t];
    }
    QueryRay(t, e) {
      const s = e && e.length > 0 ? (t) => Vr.planesIntersectBox(e, t) : () => !0;
      return this.Query((e) => t.intersectsBox(e), s);
    }
    QueryFrustum(t, e, s = !1) {
      const i = [...t.planes];
      e && i.push(...e);
      const r = s ? (t) => Vr.planesContainBox(i, t) : (t) => Vr.planesIntersectBox(i, t);
      return this.Query(r, () => !0);
    }
    QueryCapsule(t, e = 0) {
      throw new Error('Not implemented');
    }
    Query(t, e) {
      const s = [];
      for (let i = 0; i < this.length; i++) {
        const r = this.getTransformedBoundingBox(i);
        t(r) && e(r) && s.push(i);
      }
      return s;
    }
    get length() {
      return this.instanceTransformedBoxes.length / 6;
    }
  }
  class Or {
    boundingBoxManager;
    geometryManager;
    entityState;
    layerManager;
    _geometry;
    entities;
    instance = new ht();
    definition = new at();
    facePlane = new _e();
    constructor(t, e, s, i, r) {
      ((this.boundingBoxManager = e),
        (this.geometryManager = s),
        (this.entityState = i),
        (this.layerManager = r),
        (this._geometry = t.geometry()),
        (this.entities = t.entities()));
    }
    filterPickableInstances(t) {
      return t.filter(
        (t) => (
          this._geometry.instances(t, this.instance),
          this.entityState.isVisibleByHierarchy(this.instance.entityId()) &&
            this.entityState.isSelfVisible(this.instance.entityId()) &&
            2 !== this.entityState.getPickPriorityByHierarchy(this.instance.entityId()) &&
            this.layerManager.isVisible(this.instance.layerId())
        )
      );
    }
    areaPick(t, e, s) {
      return this.filterPickableInstances(this.boundingBoxManager.QueryFrustum(t, e, s)).map(
        (t) => (this._geometry.instances(t, this.instance), this.instance.entityId())
      );
    }
    pick(t, e, s) {
      const i = this.pickBoundingBoxes(e, s);
      if (0 === i.length) return;
      const r = this.pickBoundingBoxes(t, s),
        n = r.concat(i),
        o = this.orderBoundingBoxesByRayOrigin(t, Array.from(new Set(n)));
      let a = [];
      const h = performance.now();
      for (const i of o) {
        (this._geometry.instances(i, this.instance),
          this._geometry.definitions(this.instance.definitionId(), this.definition));
        if (
          (!this.geometryManager.getIsMesh(this.definition.type()) || r.includes(i)) &&
          ((a = a.concat(this.pickGeometry(i, this.definition, this.instance, t, e, void 0, s))),
          performance.now() - h > 400)
        )
          break;
      }
      if (0 === a.length) return;
      const c = a.filter((t) => 1 === this.entityState.getPickPriorityByHierarchy(t.entityId));
      return c.length > 0 ? this.findClosestHit(c) : this.findClosestHit(a);
    }
    pickSnapped(t, e, s, i) {
      let r = [];
      const n = this.pick(t, e, i);
      if (!n) return this.pickSnappedEdges(t, e, s, i);
      (this._geometry.instances(n.instanceId, this.instance),
        this._geometry.definitions(this.instance.definitionId(), this.definition),
        n.normal &&
          (n.normal.dot(n.point.clone().sub(t.origin)) > 0 && n.normal.negate(),
          this.facePlane.setFromNormalAndCoplanarPoint(
            n.normal,
            n.point.clone().sub(n.normal.clone().multiplyScalar(0.001))
          )));
      for (const o of s) r = r.concat(this.pickGeometry(n.instanceId, this.definition, this.instance, t, e, o, i));
      const o = this.pickSnappedEdges(t, e, s, i);
      return (
        o && (r = r.concat(o)),
        n.normal
          ? r.filter(
              (t) => (n.instanceId === t.instanceId && 3 === t.snapType) || this.facePlane.distanceToPoint(t.point) >= 0
            )
          : r
      );
    }
    pickFollowLine = (() => {
      const t = new ht(),
        e = new $e(),
        s = new Je(),
        i = new Je();
      return (r, n, o) => {
        let a,
          h = 1 / 0;
        const c = { originPointId: o, currentPointId: 0 };
        for (const o of this.boundingBoxManager.getEntityInstanceIds(r)) {
          (this._geometry.instances(o, t),
            ai.getTransform(t, this.entities, this._geometry, s),
            i.copy(s).invert(),
            e.copy(n).applyMatrix4(i));
          const l = this.geometryManager.pickFollowLine(o, e, c);
          if (!l?.point) continue;
          const d = e.distanceSqToPoint(l.point);
          d < h &&
            ((h = d),
            (a = l),
            (a.entityId = r),
            a.point.applyMatrix4(s),
            a.snapLineStart.applyMatrix4(s),
            a.snapLineEnd.applyMatrix4(s));
        }
        return a;
      };
    })();
    pickSnappedEdges(t, e, s, i) {
      let r = [];
      if (s.includes(1) || s.includes(2)) {
        let n = this.pickBoundingBoxes(e, i);
        n.length > 10 && (n = this.orderBoundingBoxesByRayOrigin(t, n, 10));
        const o = performance.now();
        for (const a of n) {
          (this._geometry.instances(a, this.instance),
            this._geometry.definitions(this.instance.definitionId(), this.definition));
          for (const n of s)
            (1 !== n && 2 !== n) || (r = r.concat(this.pickGeometry(a, this.definition, this.instance, t, e, n, i)));
          if (performance.now() - o > 400) break;
        }
      }
      if (0 !== r.length) {
        for (const e of r) e.distanceSqToRay = t.distanceSqToPoint(e.point);
        return r;
      }
    }
    pickBoundingBoxes(t, e) {
      const s = t instanceof $e ? this.boundingBoxManager.QueryRay(t, e) : this.boundingBoxManager.QueryFrustum(t, e);
      return this.filterPickableInstances(s);
    }
    orderBoundingBoxesByRayOrigin(t, e, s) {
      const i = new Array(e.length),
        r = new Ht();
      for (let s = 0; s < e.length; s++) {
        const n = this.boundingBoxManager.getTransformedBoundingBox(e[s]);
        (t.intersectBox(n, r), (i[s] = r.distanceToSquared(t.origin)));
      }
      const n = this.orderIdsByAssociatedValues(e, i);
      return (s && n.length > s && n.splice(s), n);
    }
    orderIdsByAssociatedValues(t, e) {
      return Array.from(t.keys())
        .sort((t, s) => e[t] - e[s])
        .map((e) => t[e]);
    }
    findClosestHit(t) {
      return t.reduce((t, e) =>
        t.distanceSqToRay && e.distanceSqToRay
          ? 25 * t.distanceSqToRay + t.cameraDistanceSq < 25 * e.distanceSqToRay + e.cameraDistanceSq
            ? t
            : e
          : t.cameraDistanceSq < e.cameraDistanceSq
            ? t
            : e
      );
    }
    pickGeometry = (() => {
      const t = new $e(),
        e = new Ne(),
        s = new Je(),
        i = new Je(),
        r = [];
      return (n, o, a, h, c, l, d) => {
        (ai.getTransform(a, this.entities, this._geometry, s),
          i.copy(s).invert(),
          t.copy(h).applyMatrix4(i),
          Vr.transformFrustum(c, i, e),
          (r.length = 0),
          d && d.length > 0 && r.push(...this.transformClipPlanes(d, i)));
        let b = this.geometryManager.pick(o, a.entityId(), l, t, e, r);
        b && r.length > 0 && (b = b.filter((t) => Vr.insideNonIntersectingPlanes(t.point, r)));
        const u = [];
        return (
          b &&
            b.forEach((t) => {
              const e = t;
              (e.point.applyMatrix4(s),
                e.normal && e.normal.transformDirection(s),
                (e.instanceId = n),
                (e.entityId = a.entityId()),
                (e.pickPriority = this.entityState.getPickPriorityByHierarchy(e.entityId)),
                (e.cameraDistanceSq = h.origin.distanceToSquared(e.point)),
                e.snapType || (e.snapType = l),
                e.snapLineStart && e.snapLineStart.applyMatrix4(s),
                e.snapLineEnd && e.snapLineEnd.applyMatrix4(s),
                u.push(e));
            }),
          u
        );
      };
    })();
    transformClipPlanes(t, e) {
      return t ? t.map((t) => new _e().copy(t).applyMatrix4(e)) : [];
    }
  }
  class kr {
    entities;
    node = new _t();
    childToParents;
    childToParentsTypes;
    parentToChildren;
    parentToChildrenTypes;
    constructor(t) {
      ((this.entities = t.entities()), this.createCache());
    }
    createCache() {
      ((this.childToParents = new Array(this.entities.entitiesLength())),
        (this.childToParentsTypes = new Array(this.entities.entitiesLength())),
        (this.parentToChildren = new Array(this.entities.entitiesLength())),
        (this.parentToChildrenTypes = new Array(this.entities.entitiesLength())));
      for (let t = 0, e = this.entities.hierarchiesLength(); t < e; t++) {
        this.entities.hierarchies(t, this.node);
        const e = this.childToParents[this.node.childElementId()],
          s = this.childToParentsTypes[this.node.childElementId()];
        void 0 === e && void 0 === s
          ? ((this.childToParents[this.node.childElementId()] = this.node.parentElementId()),
            (this.childToParentsTypes[this.node.childElementId()] = this.node.type()))
          : 'number' == typeof e && 'number' == typeof s
            ? ((this.childToParents[this.node.childElementId()] = [e, this.node.parentElementId()]),
              (this.childToParentsTypes[this.node.childElementId()] = [s, this.node.type()]))
            : (e.push(this.node.parentElementId()), s.push(this.node.type()));
        const i = this.parentToChildren[this.node.parentElementId()];
        i
          ? (i.push(this.node.childElementId()),
            this.parentToChildrenTypes[this.node.parentElementId()].push(this.node.type()))
          : ((this.parentToChildren[this.node.parentElementId()] = [this.node.childElementId()]),
            (this.parentToChildrenTypes[this.node.parentElementId()] = [this.node.type()]));
      }
    }
    getDirectParents(t) {
      return this.childToParents[t];
    }
    getDirectChildren(t) {
      return this.parentToChildren[t];
    }
    getRoots(t) {
      const e = new Set(),
        s = new Set();
      return (this.fillChildrenAndParents(s, e, t), Array.from(e).filter((t) => !s.has(t)));
    }
    getOrphans(t, e) {
      const s = new Set(),
        i = new Set();
      return (this.fillChildrenAndParents(i, s, e), t.filter((t) => !i.has(t) && !s.has(t)));
    }
    fillChildrenAndParents(t, e, s) {
      for (let i = 0, r = this.entities.hierarchiesLength(); i < r; i++)
        (this.entities.hierarchies(i, this.node),
          (void 0 !== s && this.node.type() !== s) ||
            (e.add(this.node.parentElementId()), t.add(this.node.childElementId())));
    }
    getParents(t, e, s, i) {
      const r = new Set();
      let n = new Set(t),
        o = new Set(),
        a = !0;
      for (; a; ) {
        a = !1;
        for (const t of n) {
          const s = this.childToParents[t];
          if (void 0 !== s) {
            const h = this.childToParentsTypes[t];
            Xs(s, (t, s) => {
              const c = Array.isArray(h) ? h[s] : h;
              (void 0 !== e && c !== e) ||
                (i && !this.parentToChildren[t].every((t) => n.has(t) || r.has(t))) ||
                (r.add(t), o.add(t), (a = !0));
            });
          }
        }
        const t = n;
        if (((n = o), (o = t), o.clear(), !s)) break;
      }
      return Array.from(r);
    }
    getChildren(t, e, s) {
      const i = new Set(),
        r = (t) => {
          const n = this.parentToChildren[t],
            o = this.parentToChildrenTypes[t];
          if (void 0 !== n)
            for (let t = 0; t < n.length; t++) {
              const a = n[t],
                h = o[t];
              i.has(a) || (void 0 !== e && h !== e) || (i.add(a), s && r(a));
            }
        };
      for (const e of t) r(e);
      return Array.from(i);
    }
  }
  class Dr {
    aabb;
    offset;
    constructor(t = new Float64Array(6), e = 0) {
      ((this.aabb = t), (this.offset = e));
    }
    get MinX() {
      return this.aabb[this.offset];
    }
    get MaxX() {
      return this.aabb[this.offset + 1];
    }
    get MinY() {
      return this.aabb[this.offset + 2];
    }
    get MaxY() {
      return this.aabb[this.offset + 3];
    }
    get MinZ() {
      return this.aabb[this.offset + 4];
    }
    get MaxZ() {
      return this.aabb[this.offset + 5];
    }
    copy(t) {
      ((this.aabb[this.offset] = t.MinX),
        (this.aabb[this.offset + 1] = t.MaxX),
        (this.aabb[this.offset + 2] = t.MinY),
        (this.aabb[this.offset + 3] = t.MaxY),
        (this.aabb[this.offset + 4] = t.MinZ),
        (this.aabb[this.offset + 5] = t.MaxZ));
    }
    CreateMergedWith(t, e) {
      ((this.aabb[this.offset] = Math.min(t.MinX, e.MinX)),
        (this.aabb[this.offset + 1] = Math.max(t.MaxX, e.MaxX)),
        (this.aabb[this.offset + 2] = Math.min(t.MinY, e.MinY)),
        (this.aabb[this.offset + 3] = Math.max(t.MaxY, e.MaxY)),
        (this.aabb[this.offset + 4] = Math.min(t.MinZ, e.MinZ)),
        (this.aabb[this.offset + 5] = Math.max(t.MaxZ, e.MaxZ)));
    }
  }
  class Er {
    constructor(t, e) {
      this.quantizedAabb = new Dr(t, e);
    }
    quantizedAabb;
    widthOrValue;
    IsDataNode() {
      return this.widthOrValue >= 0;
    }
    GetQuantizedAabb() {
      return this.quantizedAabb;
    }
    GetBranchNodeWidth() {
      return -this.widthOrValue;
    }
    GetDataNodeValue() {
      return this.widthOrValue;
    }
    SetAsBranch(t, e) {
      ((this.widthOrValue = -t), this.quantizedAabb.copy(e));
    }
    SetBranch(t) {
      this.widthOrValue = -t;
    }
    SetAsDataValue(t, e) {
      ((this.widthOrValue = t), this.quantizedAabb.copy(e));
    }
    SetDataValue(t) {
      this.widthOrValue = t;
    }
    TestQuantizedBoxOverlap(t) {
      return !(
        this.quantizedAabb.MinX > t.MaxX ||
        this.quantizedAabb.MaxX < t.MinX ||
        this.quantizedAabb.MinY > t.MaxY ||
        this.quantizedAabb.MaxY < t.MinY ||
        this.quantizedAabb.MinZ > t.MaxZ ||
        this.quantizedAabb.MaxZ < t.MinZ
      );
    }
  }
  class Rr {
    boundingBoxManager;
    quantizedAabbTreeNodes = [];
    leftBoundingBoxes = [];
    rightBoundingBoxes = [];
    constructor(t) {
      if (((this.boundingBoxManager = t), 0 === t.length)) return;
      const e = new Uint32Array(t.length);
      for (let t = 0; t < e.length; t++) e[t] = t;
      const s = 2 * e.length - 1,
        i = new Float64Array(6 * s);
      for (let t = 0; t < s; t++) this.quantizedAabbTreeNodes.push(new Er(i, 6 * t));
      const r = new Dr();
      for (let t = 0; t < 32; t++) (this.leftBoundingBoxes.push(new Dr()), this.rightBoundingBoxes.push(new Dr()));
      this.BuildSubTree(0, 0, e, 0, e.length, r);
    }
    DataNodeCount() {
      return this.quantizedAabbTreeNodes.length;
    }
    BoxQuery(t) {
      const e = [],
        s = new Dr();
      this.Quantize(t, s);
      let i = 0;
      for (; i < this.quantizedAabbTreeNodes.length; ) {
        const t = this.TestQuantizedBoxOverlap(i, s),
          r = this.IsDataNode(i);
        r && t ? (e.push(this.GetNodeDataValue(i)), i++) : r || t ? i++ : (i += this.GetBranchNodeWidth(i));
      }
      return e;
    }
    QueryRay(t, e) {
      const s = e && e.length > 0 ? (t) => Vr.planesIntersectBox(e, t) : () => !0;
      return this.Query(
        (e) => t.intersectsBox(e),
        () => !1,
        s
      );
    }
    QueryFrustum(t, e, s) {
      const i = [...t.planes];
      e && i.push(...e);
      return this.Query(
        (t) => Vr.planesIntersectBox(i, t),
        (t) => Vr.planesContainBox(i, t),
        () => !0,
        s
      );
    }
    QueryCapsule(t, e = 0) {
      const s = e * e;
      return this.Query(
        (e) => !(e.min.distanceToSquared(e.max) < s) && t.intersectsBox(e),
        () => !1,
        () => !0
      );
    }
    Query(t, e, s, i = !1) {
      const r = [];
      let n = 0;
      const o = this.quantizedAabbTreeNodes.length;
      for (; n < o; ) {
        const o = this.GetAabb(n),
          a = this.IsDataNode(n),
          h = e(o),
          c = h || t(o);
        if (
          (a && c && s(o) && (i ? h && r.push(this.GetNodeDataValue(n)) : r.push(this.GetNodeDataValue(n))), c || a)
        ) {
          if ((n++, h && !a)) {
            const t = n + this.GetBranchNodeWidth(n);
            for (; n < t; n++)
              this.IsDataNode(n) &&
                s(o) &&
                (i ? h && r.push(this.GetNodeDataValue(n)) : r.push(this.GetNodeDataValue(n)));
          }
        } else n += this.GetBranchNodeWidth(n);
      }
      return r;
    }
    InPlaceSplitX = (() => {
      const t = new Ht();
      return (e, s, i, r) => {
        let n = s;
        for (let o = s; o < i; o++) {
          this.boundingBoxManager.getTransformedBoundingBox(e[o]).getCenter(t).x > r &&
            (this.Swapnumberes(e, o, n), n++);
        }
        return n;
      };
    })();
    InPlaceSplitY = (() => {
      const t = new Ht();
      return (e, s, i, r) => {
        let n = s;
        for (let o = s; o < i; o++) {
          this.boundingBoxManager.getTransformedBoundingBox(e[o]).getCenter(t).y > r &&
            (this.Swapnumberes(e, o, n), n++);
        }
        return n;
      };
    })();
    InPlaceSplitZ = (() => {
      const t = new Ht();
      return (e, s, i, r) => {
        let n = s;
        for (let o = s; o < i; o++) {
          this.boundingBoxManager.getTransformedBoundingBox(e[o]).getCenter(t).z > r &&
            (this.Swapnumberes(e, o, n), n++);
        }
        return n;
      };
    })();
    CalculateMeanOfCenterPoints = (() => {
      const t = new Ht();
      return (e, s, i, r) => {
        let n = this.boundingBoxManager.getTransformedBoundingBox(e[s]);
        n.getCenter(r);
        for (let o = s + 1; o < i; o++)
          ((n = this.boundingBoxManager.getTransformedBoundingBox(e[o])), r.add(n.getCenter(t)));
        const o = i - s;
        return r.divideScalar(o);
      };
    })();
    Swapnumberes(t, e, s) {
      const i = t[e];
      ((t[e] = t[s]), (t[s] = i));
    }
    TestQuantizedBoxOverlap(t, e) {
      return this.quantizedAabbTreeNodes[t].TestQuantizedBoxOverlap(e);
    }
    IsDataNode(t) {
      return this.quantizedAabbTreeNodes[t].IsDataNode();
    }
    GetAabb(t) {
      const e = this.quantizedAabbTreeNodes[t].GetQuantizedAabb();
      return this.Unquantize(e);
    }
    CreateDataNode(t, e, s) {
      this.quantizedAabbTreeNodes[t].SetAsDataValue(s, e);
    }
    setAsDataNode(t, e) {
      this.quantizedAabbTreeNodes[t].SetDataValue(e);
    }
    CreateBranchNode(t, e, s) {
      this.quantizedAabbTreeNodes[t].SetAsBranch(s, e);
    }
    GetNodeDataValue(t) {
      return this.quantizedAabbTreeNodes[t].GetDataNodeValue();
    }
    GetBranchNodeWidth(t) {
      return this.quantizedAabbTreeNodes[t].GetBranchNodeWidth();
    }
    Quantize = (() => {
      const t = new Ht(),
        e = new Ht();
      return (s, i) => {
        (t.subVectors(s.min, this.boundingBoxManager.modelBoundingBox.min),
          e.subVectors(s.max, this.boundingBoxManager.modelBoundingBox.min),
          (i.aabb[i.offset] = t.x),
          (i.aabb[i.offset + 1] = e.x),
          (i.aabb[i.offset + 2] = t.y),
          (i.aabb[i.offset + 3] = e.y),
          (i.aabb[i.offset + 4] = t.z),
          (i.aabb[i.offset + 5] = e.z));
      };
    })();
    Unquantize(t) {
      const e = this.boundingBoxManager.modelBoundingBox,
        s = new Ht(t.MinX + e.min.x, t.MinY + e.min.y, t.MinZ + e.min.z),
        i = new Ht(t.MaxX + e.min.x, t.MaxY + e.min.y, t.MaxZ + e.min.z);
      return new Se(s, i);
    }
    BuildSubTree = (() => (t, e, s, i, r, n) => {
      if (r - i === 1) {
        const t = this.boundingBoxManager.getTransformedBoundingBox(s[i]);
        return (this.Quantize(t, n), this.CreateDataNode(e, n, s[i]), 1);
      }
      if (r - i === 2) {
        const t = this.quantizedAabbTreeNodes[e + 1].GetQuantizedAabb();
        let r = this.boundingBoxManager.getTransformedBoundingBox(s[i]);
        (this.Quantize(r, t), this.setAsDataNode(e + 1, s[i]));
        const o = this.quantizedAabbTreeNodes[e + 2].GetQuantizedAabb();
        return (
          (r = this.boundingBoxManager.getTransformedBoundingBox(s[i + 1])),
          this.Quantize(r, o),
          this.setAsDataNode(e + 2, s[i + 1]),
          n.CreateMergedWith(t, o),
          this.CreateBranchNode(e, n, 3),
          3
        );
      }
      const o = this.SplitByOneAxis(s, i, r),
        a = this.BuildSubTree(t + 1, e + 1, s, i, o, this.leftBoundingBoxes[t]),
        h = this.BuildSubTree(t + 1, e + a + 1, s, o, r, this.rightBoundingBoxes[t]);
      n.CreateMergedWith(this.leftBoundingBoxes[t], this.rightBoundingBoxes[t]);
      const c = a + h + 1;
      return (this.CreateBranchNode(e, n, c), c);
    })();
    SplitByOneAxis = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new Ht();
      return (i, r, n) => {
        (this.CalculateMeanOfCenterPoints(i, r, n, s), t.set(0, 0, 0));
        for (let o = r; o < n; o++) {
          this.boundingBoxManager.getTransformedBoundingBox(i[o]).getCenter(e).sub(s);
          const r = e.multiply(e);
          t.add(r);
        }
        let o;
        o =
          t.x > t.y
            ? t.x > t.z
              ? this.InPlaceSplitX(i, r, n, s.x)
              : this.InPlaceSplitZ(i, r, n, s.z)
            : t.y > t.z
              ? this.InPlaceSplitY(i, r, n, s.y)
              : this.InPlaceSplitZ(i, r, n, s.z);
        const a = (n - r) / 3;
        return ((o <= r + a || o >= n - 1 - a) && (o = (r + n) / 2), Math.round(o));
      };
    })();
  }
  class Gr extends Cr {
    searchTree;
    constructor(t) {
      (super(t), (this.searchTree = new Rr(this)));
    }
    calculateTransformedBoundingBox(t) {
      if (this.searchTree) throw new Error('Unable to recalculate bounding box when tree has already been built');
      super.calculateTransformedBoundingBox(t);
    }
    QueryRay(t, e) {
      return this.searchTree.QueryRay(t, e);
    }
    QueryFrustum(t, e, s = !1) {
      return this.searchTree.QueryFrustum(t, e, s);
    }
    QueryCapsule(t, e = 0) {
      return this.searchTree.QueryCapsule(t, e);
    }
  }
  class Ur {
    rangeData;
    values;
    totalCount;
    constructor(t, e) {
      ((this.rangeData = [0, t]), (this.values = [e]), (this.totalCount = t));
    }
    set(t, e) {
      if (t < 0) throw new Error('Index cannot be negative');
      t >= this.totalCount && this.expandToIndex(t);
      const s = this.findRangeIndex(t),
        i = this.rangeData[2 * s],
        r = this.rangeData[2 * s + 1],
        n = this.values[s];
      if (n === e) return;
      const o = i + r,
        a = s > 0 ? s - 1 : -1,
        h = s < this.values.length - 1 ? s + 1 : -1,
        c = a >= 0 && this.values[a] === e && this.rangeData[2 * a] + this.rangeData[2 * a + 1] === t,
        l = h >= 0 && this.values[h] === e && t + 1 === this.rangeData[2 * h];
      if (c && l) {
        const t = this.rangeData[2 * a + 1],
          e = this.rangeData[2 * h + 1];
        return (
          (this.rangeData[2 * a + 1] = t + 1 + e),
          this.rangeData.splice(2 * s, 4),
          void this.values.splice(s, 2)
        );
      }
      if (c)
        return (
          this.rangeData[2 * a + 1]++,
          void (t === i && r > 1
            ? (this.rangeData[2 * s]++, this.rangeData[2 * s + 1]--)
            : (this.rangeData.splice(2 * s, 2), this.values.splice(s, 1)))
        );
      if (l)
        return (
          this.rangeData[2 * h]--,
          this.rangeData[2 * h + 1]++,
          void (t === o - 1 && r > 1
            ? this.rangeData[2 * s + 1]--
            : (this.rangeData.splice(2 * s, 2), this.values.splice(s, 1)))
        );
      if (1 === r) this.values[s] = e;
      else if (t === i) (this.rangeData.splice(2 * s, 2, i, 1, i + 1, r - 1), this.values.splice(s, 1, e, n));
      else if (t === o - 1) (this.rangeData.splice(2 * s, 2, i, r - 1, o - 1, 1), this.values.splice(s, 1, n, e));
      else {
        const o = t - i,
          a = r - o - 1;
        (this.rangeData.splice(2 * s, 2, i, o, t, 1, t + 1, a), this.values.splice(s, 1, n, e, n));
      }
    }
    expandToIndex(t) {
      if (t < this.totalCount) return;
      const e = this.values.length - 1,
        s = t - this.totalCount + 1;
      ((this.rangeData[2 * e + 1] += s), (this.totalCount += s));
    }
    findRangeIndex(t) {
      let e = 0,
        s = this.values.length - 1;
      for (; e <= s; ) {
        const i = (e + s) >> 1,
          r = this.rangeData[2 * i],
          n = this.rangeData[2 * i + 1];
        if (t >= r && t < r + n) return i;
        t < r ? (s = i - 1) : (e = i + 1);
      }
      throw new Error(`Index ${t} not found in ranges`);
    }
    collect(t) {
      const e = [];
      for (let s = 0; s < this.values.length; s++) {
        const i = this.values[s];
        (t && !t(i)) || e.push({ start: this.rangeData[2 * s], count: this.rangeData[2 * s + 1], value: i });
      }
      return e;
    }
    count(t) {
      if (!t) return this.values.length;
      let e = 0;
      for (const s of this.values) t(s) && e++;
      return e;
    }
    all(t) {
      return 1 === this.values.length && this.values[0] === t;
    }
  }
  function qr(t, e, s) {
    s || (s = { start: 0, count: 0 });
    const i = t.start + t.count === e.length;
    return ((s.start = e[t.start]), (s.count = i ? 1 / 0 : e[t.start + t.count] - s.start), s);
  }
  const Nr = (() => {
    const t = { start: 0, count: 0 };
    return (e, s, i, r) => {
      const n = e.collect(i),
        o = new Uint32Array(n.length),
        a = new Uint32Array(n.length);
      for (let e = 0; e < n.length; ++e) {
        const i = n[e];
        (qr(i, s, t), (o[e] = t.start), (a[e] = t.count === 1 / 0 ? 4294967295 : t.count), r && r(e, i.value));
      }
      return { starts: o, counts: a };
    };
  })();
  class Wr extends Pr {
    instanceIdToLineLODType;
    instanceIdToLODLevel;
    instanceIdToWidth;
    constructor(t, e, s, i, r, n, o, a, h) {
      (super(t, e, s, i, r, n, o, a, h),
        (this.instanceIdToLineLODType = new Uint8Array(this.instancesLength)),
        (this.instanceIdToLODLevel = new Uint8Array(this.instancesLength)),
        (this.instanceIdToWidth = new Float32Array(this.instancesLength)));
      const c = new Se(),
        l = new Ht();
      for (let t = 0; t < this.instancesLength; t++)
        (this.geometry.instances(t, this.instance),
          this.geometry.definitions(this.instance.definitionId(), this.definition),
          (this.instanceIdToLineLODType[t] = this.getLineLODType(this.definition.type())),
          (this.instanceIdToLODLevel[t] = 2),
          ai.getBoundingBox(this.definition, c),
          c.getSize(l),
          l.x > l.y && l.set(l.y, l.x, l.z),
          l.y > l.z && l.set(l.x, l.z, l.y),
          l.x > l.y && l.set(l.y, l.x, l.z),
          (this.instanceIdToWidth[t] = l.y));
    }
    getLineLODType(t) {
      const e = this.geometryBuilders.get(t);
      return e ? e.lineLODType : 0;
    }
    getInstanceGeometry(t, e) {
      if (1 === e) {
        (this.geometry.instances(t, this.instance),
          this.geometry.definitions(this.instance.definitionId(), this.definition));
        if (1 === this.geometryBuilders.get(this.definition.type()).lineLODType) {
          const e = this.getEmptyInstanceGeometry(t, this.instance, this.definition);
          return ((e.geometries = this.buildLineLOD(e.boundingBox)), e);
        }
      }
      return super.getInstanceGeometry(t, e);
    }
    updateInstanceGeometry(t) {
      const e = this.getLodLevel(t),
        s = this.instanceIdToLODLevel[t];
      if (e === s) return void (2 !== e && this.updateInstanceState(t, e));
      2 !== s && this.hideInstanceGeometry(t, s);
      const i = 2 !== e;
      (i && this.showInstanceGeometry(t, e), this.instanceState.setVisible(t, i), (this.instanceIdToLODLevel[t] = e));
    }
    updateInstanceState(t, e) {
      const s = this.instanceIdToLODLevel[t];
      super.updateInstanceState(t, e, e !== s);
    }
    getLodLevel(t) {
      const e = this.boundingBoxManager.getTransformedBoundingBox(t);
      if (!this.isVisibleByClipPlanes(e)) return 2;
      const s = this.getLodLevelByCameraDistance(t, e);
      return 2 !== s && this.isVisibleByState(t) ? s : 2;
    }
    getLodLevelByCameraDistance(t, e) {
      const s = this.trimbimSettings.lodSetting,
        i = this.boundingBoxManager.getSize(t);
      if (0 === i) return 0;
      const r = e.distanceToPoint(this.camera.position),
        n = this.getApproxPixelSize(i, r);
      if (this.camera.xr) return (i < 2 && n < 40) || (i >= 2 && n < 2) ? 2 : 0;
      if (i < 2 && n < 5 * s) return 2;
      if (i < 2 && n < 15 * s && 0 === this.instanceIdToLineLODType[t]) return 2;
      if (i >= 2 && n < 2 * s) return 2;
      if (0 === this.instanceIdToLineLODType[t]) return 0;
      if (i < 2 && n < 20 * s) return 1;
      if (i >= 2 && n < 8 * s) return 1;
      const o = this.instanceIdToWidth[t];
      return this.getApproxPixelSize(o, r) < Math.max(6 * s, 4) ? 1 : 0;
    }
    buildLineLOD = (() => {
      const t = { objectType: 1, positionsLength: 6, positions: new Float32Array(6) };
      return (e) => {
        const s = ai.getBoundingBoxLongestAxis(e);
        return (s.start.toArray(t.positions, 0), s.end.toArray(t.positions, 3), t);
      };
    })();
  }
  let jr = 0;
  class Hr extends Wr {
    gridSize;
    batches = new Map();
    instanceIdToBatchIds;
    instanceIdToLODBatchId;
    updatedBatches = new Set();
    batchHashToBucketSize = new Map();
    vec3 = new Ht();
    matrix = new Je();
    constructor(t, e, s, i, r, n, o, a, h) {
      (super(t, e, s, i, r, n, o, a, h),
        (this.gridSize = this.calculateGridSize()),
        (this.instanceIdToBatchIds = new Array(this.instancesLength)),
        (this.instanceIdToLODBatchId = new Array(this.instancesLength)));
    }
    async createGeometryPrototypes() {
      (await super.createGeometryPrototypes(), await this.createBatches());
    }
    async updateLoop(t) {
      (await super.updateLoop(t), this.sendUpdatedBatchStates());
    }
    showInstanceGeometry(t, e) {
      this.updateInstanceState(t, e);
    }
    hideInstanceGeometry(t, e) {
      const s = this.getBatchIds(t, e);
      void 0 !== s && Xs(s, (e) => this.hideFromBatch(e, t));
    }
    getBatchIds(t, e) {
      return 0 === e ? this.instanceIdToBatchIds[t] : this.instanceIdToLODBatchId[t];
    }
    setInstanceState(t, e, s, i, r, n) {
      (this.instanceState.setVisible(t, !0),
        this.instanceState.setHovered(t, i),
        this.instanceState.setSelected(t, s),
        this.instanceState.setCustomMaterialId(t, r));
      const o = i,
        a = r,
        h = 0 === r,
        c = s,
        l = this.getBatchIds(t, n);
      void 0 !== l &&
        Xs(l, (e) => {
          this.updateBatch(e, t, a, h, o, c);
        });
    }
    updateBatch(t, e, s, i, r, n) {
      const o = this.batches.get(t),
        a = o.instanceIdToIndex.get(e);
      (o.visibilityRanges.set(a, i),
        o.hoverRanges.set(a, r),
        o.selectionRanges.set(a, n),
        o.materialRanges.set(a, s),
        o.inMainThread
          ? this.updatedBatches.add(t)
          : (this.buildBatch(o), this.addBatch(t, o), (o.inMainThread = !0), Hr.freeBatch(o)));
    }
    hideFromBatch(t, e) {
      const s = this.batches.get(t),
        i = s.instanceIdToIndex.get(e);
      (s.visibilityRanges.set(i, !1),
        s.hoverRanges.set(i, !1),
        s.selectionRanges.set(i, !1),
        s.materialRanges.set(i, 0),
        s.visibilityRanges.all(!1) && s.materialRanges.all(0) && jr > this.trimbimSettings.gpuMemoryUsage
          ? (this.removeGeometry(t), (s.inMainThread = !1), (jr -= s.memSize))
          : this.updatedBatches.add(t));
    }
    calculateGridSize() {
      const t = this.boundingBoxManager.modelBoundingBox.getSize(this.vec3);
      return Math.max(40, Math.ceil(Math.max(t.x, t.y, t.z) / 8));
    }
    sendUpdatedBatchStates() {
      for (const t of this.updatedBatches) {
        const e = this.batches.get(t),
          s = Hr.getState(e);
        this.sendGeometryState(t, e.objectType, e.materialId, e.textureId, s, e.lodLevel);
      }
      this.updatedBatches.clear();
    }
    generateBatchId(t, e, s) {
      s.positionsLength / 3 > Qs &&
        console.warn(
          `Geometry of instance ${t} does not fit in 16-bit index (position size ${s.positionsLength}), and will be truncated.`
        );
      const i = this.getBatchHash(t, e, s, void 0 === s.lodLevel ? 0 : s.lodLevel),
        r = this.batchHashToBucketSize.get(i) || 1;
      let n = i + r - 1;
      const o = this.batches.get(n),
        a = o ? o.positionsLength : 0;
      return (o && o.indicesLength, a + s.positionsLength > Qs && (n++, this.batchHashToBucketSize.set(i, r + 1)), n);
    }
    getBatchHash = (() => {
      const t = new Ht();
      return (e, s, i, r) => {
        const n = this.boundingBoxManager.getTransformedBoundingBox(e);
        n.getCenter(t);
        const o = 0 === r ? this.gridSize : 10 * this.gridSize,
          a = Hr.getSizeCategory(n);
        return (
          this.checksum
            .clear()
            .add(i.objectType)
            .add(s)
            .add(t.x - (t.x % o))
            .add(t.y - (t.y % o))
            .add(t.z - (t.z % o))
            .add(a)
            .add(r)
            .add(i.uvsLength > 0)
            .add(i.textureId),
          this.checksum.get()
        );
      };
    })();
    createBatch(t, e, s) {
      return {
        lodLevel: s,
        objectType: t,
        materialId: e,
        indicesLength: 0,
        positionsLength: 0,
        normalsLength: 0,
        uvsLength: 0,
        pointUvsLength: 0,
        pointSizesLength: 0,
        inMainThread: !1,
        boundingBox: new Se(),
        instancesLength: 0,
        instanceIdToIndex: new Map(),
        geometryIndices: [],
        indexOffsets: [],
        vertexOffsets: [],
      };
    }
    static addToBatch(t, e, s, i) {
      (t.instanceIdToIndex.set(s, t.instancesLength),
        t.instancesLength++,
        t.geometryIndices.push(i),
        t.indexOffsets.push(t.indicesLength || 0),
        t.vertexOffsets.push((t.positionsLength || 0) / 3),
        e.indicesLength && (t.indicesLength += e.indicesLength),
        e.positionsLength && (t.positionsLength += e.positionsLength),
        e.normalsLength && (t.normalsLength += e.normalsLength),
        e.uvsLength && (t.uvsLength += e.uvsLength),
        e.pointUvsLength && (t.pointUvsLength += e.pointUvsLength),
        e.pointSizesLength && (t.pointSizesLength += e.pointSizesLength),
        void 0 !== e.materialId && (t.materialId = e.materialId),
        void 0 !== e.textureId && (t.textureId = e.textureId));
    }
    assignInstanceToBatches(t, e, s) {
      let i;
      return (
        Xs(s, (s, r) => {
          const n = this.generateBatchId(t, e, s);
          void 0 === i ? (i = n) : 'number' == typeof i ? i !== n && (i = [i, n]) : i.includes(n) || i.push(n);
          let o = this.batches.get(n);
          (o ||
            ((o = this.createBatch(s.objectType, e, void 0 === s.lodLevel ? 0 : s.lodLevel)), this.batches.set(n, o)),
            Hr.addToBatch(o, s, t, r));
        }),
        i
      );
    }
    assignInstanceToLODBatch = (() => {
      const t = { objectType: 1, positionsLength: 6 };
      return (e, s) => {
        const i = this.getBatchHash(e, s, t, 1);
        let r = this.batches.get(i);
        return (
          r || ((r = this.createBatch(t.objectType, s, 1)), this.batches.set(i, r)),
          Hr.addToBatch(r, t, e, 0),
          i
        );
      };
    })();
    createBatches() {
      for (let t = 0; t < this.instancesLength; ++t) {
        (this.geometry.instances(t, this.instance),
          this.geometry.definitions(this.instance.definitionId(), this.definition));
        const e = this.materialIdMap[this.instance.surfaceMaterialId()],
          s = this.geometryBuilders.get(this.definition.type());
        if (!s) continue;
        const i = this.getGeometries(s, this.definition.index(), !1, 0);
        if (((this.instanceIdToBatchIds[t] = this.assignInstanceToBatches(t, e, i)), 1 === s.lineLODType))
          this.instanceIdToLODBatchId[t] = this.assignInstanceToLODBatch(t, e);
        else if (2 === s.lineLODType) {
          const i = this.getGeometries(s, this.definition.index(), !1, 1);
          ((this.instanceIdToWidth[t] = i.lodWidth),
            (this.instanceIdToLODBatchId[t] = this.assignInstanceToBatches(t, e, i)));
        }
      }
      for (const t of this.batches.values())
        ((t.visibilityRanges = new Ur(t.instancesLength, !1)),
          (t.hoverRanges = new Ur(t.instancesLength, !1)),
          (t.selectionRanges = new Ur(t.instancesLength, !1)),
          (t.materialRanges = new Ur(t.instancesLength, 0)));
    }
    buildBatch(t) {
      t.positions || Hr.allocateBatch(t);
      const e = !t.position;
      for (const [s, i] of t.instanceIdToIndex) {
        const r = this.getInstanceGeometry(s, t.lodLevel);
        r &&
          r.geometries &&
          (this.loadInstanceIntoBatch(t, r, t.geometryIndices[i]), e && this.expandBoundingBox(t, s));
      }
    }
    loadInstanceIntoBatch(t, e, s) {
      const i = t.instanceIdToIndex.get(e.instanceId),
        r = Array.isArray(e.geometries) ? e.geometries[s] : e.geometries;
      t.position || (t.position = new Ht().fromArray(r.positions).applyMatrix4(e.transform));
      const n = this.vec3.copy(t.position).negate();
      if (
        (this.matrix.identity().setPosition(n).multiply(e.transform),
        this.transformPositions(this.matrix, r.positions, t.positions, 3 * t.vertexOffsets[i], r.positions.length),
        t.normals && this.transformNormals(this.matrix, r.normals, t.normals, 3 * t.vertexOffsets[i], r.normals.length),
        t.indices)
      ) {
        const e = t.indexOffsets[i],
          s = t.vertexOffsets[i];
        for (let i = 0; i < r.indicesLength; i++) t.indices[i + e] = r.indices[i] + s;
      }
      (t.uvs && t.uvs.set(r.uvs, 2 * t.vertexOffsets[i]),
        t.pointUvs && t.pointUvs.set(r.pointUvs, 4 * t.vertexOffsets[i]),
        t.pointSizes && t.pointSizes.set(r.pointSizes, 4 * t.vertexOffsets[i]),
        0 === r.objectType &&
          t.ids.fill(this.getEntityId(e.instanceId), t.vertexOffsets[i], t.vertexOffsets[i] + r.positionsLength / 3));
    }
    expandBoundingBox(t, e) {
      const s = this.boundingBoxManager.getTransformedBoundingBox(e),
        i = this.vec3.copy(t.position).negate();
      (s.translate(i), t.boundingBox.union(s));
    }
    transformPositions(t, e, s, i = 0, r) {
      for (let n = 0; n < r; n += 3)
        (this.vec3.fromArray(e, n), this.vec3.applyMatrix4(t), this.vec3.toArray(s, i + n));
    }
    transformNormals(t, e, s, i = 0, r) {
      for (let n = 0; n < r; n += 3)
        (this.vec3.fromArray(e, n),
          this.vec3.transformDirection(t),
          this.vec3.multiplyScalar($s),
          this.vec3.toArray(s, i + n));
    }
    addBatch(t, e) {
      const s = Hr.getState(e);
      (e.position && this.matrix.identity().setPosition(e.position),
        this.addGeometry(t, e, e.ids, e.materialId, this.matrix, e.boundingBox, s, e.lodLevel),
        (jr += e.memSize));
    }
    static getSizeCategory(t) {
      const e = t.min.distanceToSquared(t.max);
      return e < 0.25 ? 0 : e < 4 ? 1 : 2;
    }
    static allocateBatch(t) {
      ((t.positions = new Float32Array(t.positionsLength)),
        (t.memSize = t.positions.byteLength),
        t.indicesLength > 0 && ((t.indices = new Uint16Array(t.indicesLength)), (t.memSize += t.indices.byteLength)),
        t.normalsLength > 0 && ((t.normals = new Int16Array(t.normalsLength)), (t.memSize += t.normals.byteLength)),
        t.uvsLength > 0 && ((t.uvs = new Float32Array(t.uvsLength)), (t.memSize += t.uvs.byteLength)),
        t.pointUvsLength > 0 &&
          ((t.pointUvs = new Float32Array(t.pointUvsLength)), (t.memSize += t.pointUvs.byteLength)),
        t.pointSizesLength > 0 &&
          ((t.pointSizes = new Float32Array(t.pointSizesLength)), (t.memSize += t.pointSizes.byteLength)),
        0 === t.objectType && ((t.ids = new Float32Array(t.positionsLength / 3)), (t.memSize += t.ids.byteLength)));
    }
    static freeBatch(t) {
      (delete t.indices,
        delete t.positions,
        delete t.normals,
        delete t.uvs,
        delete t.pointUvs,
        delete t.pointSizes,
        delete t.ids);
    }
    static getState = (() => (t) => {
      const e = t.indicesLength ? t.indexOffsets : t.vertexOffsets,
        s = t.visibilityRanges.all(!1) ? void 0 : Nr(t.visibilityRanges, e, (t) => t),
        i = t.hoverRanges.all(!1) ? void 0 : Nr(t.hoverRanges, e, (t) => t),
        r = t.selectionRanges.all(!1) ? void 0 : Nr(t.selectionRanges, e, (t) => t);
      let n, o;
      const a = t.materialRanges.count((t) => 0 !== t);
      return (
        a > 0 &&
          ((o = new Uint16Array(a)),
          (n = Nr(
            t.materialRanges,
            e,
            (t) => 0 !== t,
            (t, e) => {
              o[t] = e;
            }
          ))),
        { visible: s, hovered: i, selected: r, customMaterialRanges: n, customMaterialIds: o }
      );
    })();
  }
  const Zr = [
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
  class Qr {
    data;
    type = 'UUID';
    constructor({ data: t, ifcGuid: e, msGuid: s }) {
      t ? (this.data = t) : e ? this.setIfcGuid(e) : s ? this.setMsGuid(s) : (this.data = new Uint8Array(16));
    }
    fromJSON({ type: t, data: e }) {
      if ('UUID' !== t) throw TypeError('Incorrect type, type needs to be UUID');
      this.data = new Uint8Array(JSON.parse('[' + e + ']'));
    }
    equals(t) {
      for (let e = 0; e < 16; e++) if (this.data[e] !== t.data[e]) return !1;
      return !0;
    }
    toString() {
      return this.msGuid;
    }
    get msGuid() {
      const t = this.data.byteOffset,
        e = new DataView(this.data.buffer, t, 16);
      return `${e.getUint32(0, !0).toString(16).padStart(8, '0')}-${e.getUint16(4, !0).toString(16).padStart(4, '0')}-${e.getUint16(6, !0).toString(16).padStart(4, '0')}-${e.getUint8(8).toString(16).padStart(2, '0')}${e.getUint8(9).toString(16).padStart(2, '0')}-${e.getUint8(10).toString(16).padStart(2, '0')}${e.getUint8(11).toString(16).padStart(2, '0')}${e.getUint8(12).toString(16).padStart(2, '0')}${e.getUint8(13).toString(16).padStart(2, '0')}${e.getUint8(14).toString(16).padStart(2, '0')}${e.getUint8(15).toString(16).padStart(2, '0')}`;
    }
    setMsGuid(t) {
      this.data = this.data || new Uint8Array(16);
      const e = this.data.byteOffset,
        s = new DataView(this.data.buffer, e, 16),
        i = (e, s) => parseInt(t.slice(e, e + s), 16);
      (s.setUint32(0, i(0, 8), !0),
        s.setUint16(4, i(9, 4), !0),
        s.setUint16(6, i(14, 4), !0),
        s.setUint8(8, i(19, 2)),
        s.setUint8(9, i(21, 2)),
        s.setUint8(10, i(24, 2)),
        s.setUint8(11, i(26, 2)),
        s.setUint8(12, i(28, 2)),
        s.setUint8(13, i(30, 2)),
        s.setUint8(14, i(32, 2)),
        s.setUint8(15, i(34, 2)));
    }
    get ifcGuid() {
      const t = new Uint8Array(24),
        e = this.data;
      ((t[0] = e[15]),
        (t[1] = e[14]),
        (t[2] = e[13]),
        (t[3] = 0),
        (t[4] = e[12]),
        (t[5] = e[11]),
        (t[6] = e[10]),
        (t[7] = 0),
        (t[8] = e[9]),
        (t[9] = e[8]),
        (t[10] = e[6]),
        (t[11] = 0),
        (t[12] = e[7]),
        (t[13] = e[4]),
        (t[14] = e[5]),
        (t[15] = 0),
        (t[16] = e[0]),
        (t[17] = e[1]),
        (t[18] = e[2]),
        (t[19] = 0),
        (t[20] = e[3]),
        (t[21] = 0),
        (t[22] = 0),
        (t[23] = 0));
      const s = new Uint32Array(t.buffer);
      return (
        this.toBase64(s[5], 8) +
        this.toBase64(s[4], 24) +
        this.toBase64(s[3], 24) +
        this.toBase64(s[2], 24) +
        this.toBase64(s[1], 24) +
        this.toBase64(s[0], 24)
      );
    }
    setIfcGuid(t) {
      this.data = new Uint8Array(16);
      const e = this.fromBase64(t[0], 6) + this.fromBase64(t[1], 0),
        s = this.fromBase64(t[2], 18) + this.fromBase64(t[3], 12) + this.fromBase64(t[4], 6) + this.fromBase64(t[5], 0),
        i = this.fromBase64(t[6], 18) + this.fromBase64(t[7], 12) + this.fromBase64(t[8], 6) + this.fromBase64(t[9], 0),
        r =
          this.fromBase64(t[10], 18) +
          this.fromBase64(t[11], 12) +
          this.fromBase64(t[12], 6) +
          this.fromBase64(t[13], 0),
        n =
          this.fromBase64(t[14], 18) +
          this.fromBase64(t[15], 12) +
          this.fromBase64(t[16], 6) +
          this.fromBase64(t[17], 0),
        o =
          this.fromBase64(t[18], 18) +
          this.fromBase64(t[19], 12) +
          this.fromBase64(t[20], 6) +
          this.fromBase64(t[21], 0),
        a = this.getBytes(o),
        h = this.getBytes(n),
        c = this.getBytes(r),
        l = this.getBytes(i),
        d = this.getBytes(s),
        b = this.getBytes(e);
      ((this.data[15] = a[0]),
        (this.data[14] = a[1]),
        (this.data[13] = a[2]),
        (this.data[12] = h[0]),
        (this.data[11] = h[1]),
        (this.data[10] = h[2]),
        (this.data[9] = c[0]),
        (this.data[8] = c[1]),
        (this.data[6] = c[2]),
        (this.data[7] = l[0]),
        (this.data[4] = l[1]),
        (this.data[5] = l[2]),
        (this.data[0] = d[0]),
        (this.data[1] = d[1]),
        (this.data[2] = d[2]),
        (this.data[3] = b[0]));
    }
    setFromBufferData(t, e) {
      this.data = new Uint8Array(t, e, 16);
    }
    toBase64(t, e) {
      let s = '';
      if (e > 0) {
        ((s += Zr[63 & t]), (s = this.toBase64(t >> 6, e - 6) + s));
      }
      return s;
    }
    fromBase64(t, e) {
      let s = 0;
      for (; s < 64 && Zr[s] != t; ) s++;
      return s << e;
    }
    getBytes(t) {
      const e = new ArrayBuffer(8);
      return ((new Int32Array(e)[0] = t), new Uint8Array(e));
    }
  }
  class Xr {
    model;
    boundingBoxManager;
    hierarchyManager;
    modelEntities;
    properties;
    geometry;
    productIndex;
    propertyIndex;
    trbEntity = new ot();
    placement = new nt();
    vec = new D();
    constructor(t, e, s) {
      ((this.model = t),
        (this.boundingBoxManager = e),
        (this.hierarchyManager = s),
        (this.modelEntities = t.entities()),
        (this.properties = t.properties()),
        (this.geometry = t.geometry()));
    }
    findByClass(t) {
      const e = [];
      for (let s = 0, i = this.modelEntities.entitiesLength(); s < i; s++)
        (this.modelEntities.entities(s, this.trbEntity),
          this.modelEntities.entityClasses(this.trbEntity.classIndex()) === t && e.push(s));
      return e;
    }
    findProfileByKeyWords(t, e, s) {
      return this.searchPropertySet(t, e) || this.searchProperty(t, s);
    }
    searchProperty(t, e) {
      const s = this.getPropertySetIdsFromEntity(t);
      for (const t of s) {
        const s = this.getPropertySet(t);
        for (const t of s.properties)
          if ('PROFILE_TYPE' === t.name) return !!e.find((e) => t.value.toString().includes(e.toString()));
      }
      return !1;
    }
    searchPropertySet(t, e) {
      const s = this.getPropertySetIdsFromEntity(t);
      for (const t of e)
        for (const e of s) {
          if (this.getPropertySet(e).name.toLowerCase().includes(t.toLowerCase())) return !0;
        }
      return !1;
    }
    findByProperty(t, e, s) {
      const i = [];
      t: for (let r = 0, n = this.modelEntities.entitiesLength(); r < n; r++) {
        const n = this.getPropertySetIdsFromEntity(r);
        for (const o of n) {
          const n = this.getPropertySet(o);
          for (const o of n.properties) {
            const a =
                void 0 === t || ('string' == typeof t && t === n.name) || (t instanceof RegExp && n.name.match(t)),
              h = void 0 === e || ('string' == typeof e && e === o.name) || (e instanceof RegExp && o.name.match(e)),
              c =
                void 0 === s ||
                (s instanceof RegExp && 'string' == typeof o.value && o.value.match(s)) ||
                (('bigint' == typeof s || 'string' == typeof s) && s === o.value) ||
                ('number' == typeof s && 'number' == typeof o.value && Math.abs(s - o.value) < Number.EPSILON);
            if (a && h && c) {
              i.push(r);
              continue t;
            }
          }
        }
      }
      return i;
    }
    getProperties(t) {
      const e = this.getPropertySetIdsFromEntity(t),
        s = [];
      for (const t of e) s.push(this.getPropertySet(t));
      return s;
    }
    aggregateProperties(t, e) {
      for (const s of t) {
        const t = this.getProperties(s);
        for (const s of e) this.aggregate(s, t);
      }
    }
    getProperty(t, e, s) {
      const i = t.find((t) => t.name === e);
      return i ? i.properties.find((t) => t.name === s) : void 0;
    }
    aggregate(t, e) {
      if (1 === t.operator) {
        if (null === t.value) return;
        const s = this.getProperty(e, t.propertySetName, t.propertyName);
        s
          ? void 0 === t.value
            ? ((t.value = s.value), (t.type = s.type))
            : t.value !== s.value && (t.value = null)
          : ((t.value = null), (t.type = void 0));
      } else if (0 === t.operator) {
        const s = this.getProperty(e, t.propertySetName, t.propertyName);
        s &&
          (void 0 === t.value && ((t.value = 0), (t.type = s.type)),
          (t.value += 'string' == typeof s.value ? Number.parseFloat(s.value) : s.value));
      }
    }
    getMapConversions() {
      const t = this.model.mapConversionsLength(),
        e = new Array(t);
      for (let s = 0; s < t; s++) {
        const t = this.model.mapConversions(s);
        (t.sourceOrigin(this.vec),
          (e[s] = {
            eastings: t.eastings(),
            northings: t.northings(),
            orthogonalHeight: t.orthogonalHeight(),
            projectionDescription: t.projectionDescription(),
            projectionGeodeticDatum: t.projectionGeodeticDatum(),
            projectionName: t.projectionName(),
            projectionProjectionType: t.projectionProjectionType(),
            projectionScaleToMetric: t.projectionScaleToMetric(),
            projectionUnitName: t.projectionUnitName(),
            projectionVerticalDatum: t.projectionVerticalDatum(),
            projectionZone: t.projectionZone(),
            scaleToMapProjection: t.scaleToMapProjection(),
            sourceOrigin: new Ht(this.vec.x(), this.vec.y(), this.vec.z()),
            xAxisAbscissa: t.xAxisAbscissa(),
            xAxisOrdinate: t.xAxisOrdinate(),
          }));
      }
      return e;
    }
    findByGeometryType(t) {
      const e = new ht(),
        s = new at(),
        i = [];
      t: for (let r = 0, n = this.modelEntities.entitiesLength(); r < n; r++) {
        const n = this.boundingBoxManager.getEntityInstanceIds(r);
        if (n)
          for (const o of n)
            if ((this.geometry.instances(o, e), this.geometry.definitions(e.definitionId(), s), s.type() === t)) {
              i.push(r);
              continue t;
            }
      }
      return i;
    }
    findEntitiesByLayer(t) {
      const e = new ht(),
        s = [];
      t: for (let i = 0, r = this.modelEntities.entitiesLength(); i < r; i++) {
        const r = this.boundingBoxManager.getEntityInstanceIds(i);
        if (r)
          for (const n of r)
            if ((this.geometry.instances(n, e), e.layerId() === t)) {
              s.push(i);
              continue t;
            }
      }
      return s;
    }
    getAABBFromIds(t, e) {
      const s = (t) => {
        const i = this.boundingBoxManager.getEntityInstanceIds(t);
        i &&
          i.forEach((t) => {
            e.union(this.boundingBoxManager.getTransformedBoundingBox(t));
          });
        const r = this.hierarchyManager.getDirectChildren(t);
        if (r) for (const t of r) s(t);
      };
      t.forEach(s);
    }
    getParents(t, e) {
      const s = new _t();
      let i = new Map();
      t.forEach((t, e) => i.set(t, e));
      let r = new Map();
      const n = new Set();
      for (; i.size > 0; ) {
        for (let t = 0, o = this.modelEntities.hierarchiesLength(); t < o; t++) {
          if ((this.modelEntities.hierarchies(t, s), s.type() !== e)) continue;
          const o = i.get(s.childElementId());
          if (void 0 !== o) {
            const t = s.parentElementId();
            (n.delete(o), n.add(t), r.set(t, o));
          }
        }
        i.clear();
        const t = r;
        ((r = i), (i = t));
      }
      return Array.from(n);
    }
    getEntity(t) {
      if (t < 0 || t > this.modelEntities.entitiesLength()) return;
      const e = {};
      this.modelEntities.entities(t, this.trbEntity);
      const s = this.trbEntity.type();
      return (
        (e.id = t),
        (e.identifierType = s),
        (e.identifier = this.getIdentifier(e.identifierType, this.trbEntity)),
        (e.class = this.modelEntities.entityClasses(this.trbEntity.classIndex())),
        (e.transform = ai.placementToMatrix4(this.trbEntity.globalPlacement(this.placement), new Je())),
        e
      );
    }
    getIdentifier = (() => {
      const t = new pt();
      return (e, s) => {
        switch (e) {
          case p.Guid:
            const i = this.modelEntities.guidIdentifiers(s.identifierIndex(), t);
            return Yr(i);
          case p.String:
            return this.modelEntities.stringIdentifiers(s.identifierIndex());
          case p.SpatialHash:
            return [
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).x(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).y(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).z(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d0(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d1(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d2(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d3(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d4(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d5(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d6(),
              this.modelEntities.spatialHashIdentifiers(s.identifierIndex()).d7(),
            ];
          case p.DwgHandle:
            const r = this.modelEntities.dwgHandleIdentifiers(s.identifierIndex());
            return [Number(r / 0x100000000n), Number(BigInt.asUintN(32, r))];
          case p.None:
            return;
          default:
            return void console.warn('Unknown identifier', e);
        }
      };
    })();
    getProductId(t) {
      return this.loadProductIndex()[t];
    }
    loadProductIndex() {
      if (void 0 === this.productIndex) {
        const t = this.modelEntities.entitiesLength();
        this.productIndex = new Array(t);
        const e = new Ot();
        for (let t = 0, s = this.properties.productBindingsLength(); t < s; t++)
          (this.properties.productBindings(t, e), (this.productIndex[e.entityId()] = e.productId()));
      }
      return this.productIndex;
    }
    getProduct(t) {
      if (void 0 === t) return;
      const e = this.properties.products(t),
        s = this.properties.histories(e.history()),
        i = this.properties.owners(e.owner());
      return {
        name: this.properties.names(e.name()),
        description: this.properties.descriptions(e.description()),
        objectType: this.properties.objectTypes(e.objectType()),
        state: s.state(),
        changeAction: s.changeAction(),
        creationDate: s.creationDate(),
        lastModificationDate: s.lastModificationDate(),
        applicationIdentifier: i.applicationIdentifier(),
        applicationFullName: i.applicationFullName(),
        applicationVersion: i.applicationVersion(),
        organizationId: i.organizationId(),
        organizationDescription: i.organizationDescription(),
        organizationName: i.organizationName(),
        organizationRoles: i.organizationRoles(),
        personId: i.personId(),
        personFamilyName: i.personFamilyName(),
        personGivenName: i.personGivenName(),
        personRoles: i.personRoles(),
        personMiddleNames: i.personMiddleNames(),
      };
    }
    getPropertySetIdsFromEntity(t) {
      return this.loadPropertyIndex()[t];
    }
    loadPropertyIndex() {
      if (void 0 === this.propertyIndex) {
        const t = this.modelEntities.entitiesLength(),
          e = new Map(),
          s = new kt();
        for (let t = 0, i = this.properties.propertySetBindingsLength(); t < i; t++) {
          this.properties.propertySetBindings(t, s);
          for (let i = 0, r = s.entitiesLength(); i < r; i++) {
            const r = s.entities(i);
            e.has(r) ? e.get(r).add(t) : e.set(r, new Set([t]));
          }
        }
        this.propertyIndex = new Array(t);
        for (let s = 0; s < t; s++) e.has(s) ? (this.propertyIndex[s] = e.get(s)) : (this.propertyIndex[s] = new Set());
      }
      return this.propertyIndex;
    }
    getPropertySet(t) {
      if (void 0 === t) throw new RangeError('Must provide propSetId');
      const e = this.properties.propertySetBindings(t),
        s = this.properties.definitions(e.definition()),
        i = this.getSinglePropertyDefinitions(s, e);
      return { name: this.properties.propertySetNames(s.name()), properties: i };
    }
    getSinglePropertyDefinitions(t, e) {
      const s = new Array(t.propertiesLength());
      for (let i = 0, r = t.propertiesLength(); i < r; i++) {
        const r = t.properties(i),
          n = this.properties.propertyNames(r.name()),
          o = this.getValue(r.type(), e.values(i)),
          a = r.type();
        s[i] = { name: n, value: o, type: a };
      }
      return s;
    }
    getValue(t, e) {
      switch (t) {
        case w.LengthMeasure:
          return this.properties.lengthMeasures(e);
        case w.AreaMeasure:
          return this.properties.areaMeasures(e);
        case w.VolumeMeasure:
          return this.properties.volumeMeasures(e);
        case w.MassMeasure:
          return this.properties.massMeasures(e);
        case w.AngleMeasure:
          return this.properties.angleMeasures(e);
        case w.StringValue:
          return this.properties.stringValues(e);
        case w.IntValue:
          return 2147483648 & e ? e - 4294967296 : e;
        case w.DoubleValue:
          return this.properties.doubleValues(e);
        case w.DateTime:
          return this.properties.dateTimeValues(e);
        case w.Logical:
        case w.Boolean:
          return e;
      }
    }
    getPropertySetNames() {
      const t = new Array(this.properties.propertySetNamesLength());
      for (let e = 0; e < t.length; e++) t[e] = this.properties.propertySetNames(e);
      return t;
    }
    getPropertyDefinitions(t) {
      if (void 0 === t) throw new Error('Must provide propSetName');
      const e = this.getDefinitionIdsFromNames(t);
      if (0 === e.size) throw new Error(`No property set name found matching ${t} `);
      const s = new Map();
      for (const t of e.keys()) {
        const e = this.properties.definitions(t);
        for (let t = 0, i = e.propertiesLength(); t < i; t++) {
          const i = this.properties.propertyNames(e.properties(t).name());
          s.has(i) || s.set(i, { name: i, type: e.properties(t).type() });
        }
      }
      return Array.from(s.values());
    }
    getDefinitionIdsFromNames(t, e) {
      const s = this.getSetNameId(t),
        i = e ? this.getPropertyNameIds(e) : void 0,
        r = this.properties.definitionsLength(),
        n = new Map();
      for (let t = 0; t < r; t++) {
        const e = this.properties.definitions(t);
        if (s === e.name())
          if (void 0 !== i) {
            const s = e.propertiesLength();
            for (let r = 0; r < s; r++) {
              const s = e.properties(r);
              i.has(s.name()) && n.set(t, r);
            }
          } else n.set(t, void 0);
      }
      return n;
    }
    getSetNameId(t) {
      const e = this.properties.propertySetNamesLength();
      for (let s = 0; s < e; s++) if (this.properties.propertySetNames(s) === t) return s;
    }
    getPropertyNameIds(t) {
      const e = this.properties.propertyNamesLength(),
        s = new Set();
      for (let i = 0; i < e; i++) t === this.properties.propertyNames(i) && s.add(i);
      return s;
    }
    getPropertyValues(t) {
      if (void 0 === t) throw new Error('Must provide propertyName');
      const e = this.getPropertyNameIds(t);
      if (void 0 === e) throw new Error(`PropertyName ${t} does not exist`);
      const s = new Set(),
        i = this.properties.propertySetBindingsLength();
      for (let t = 0; t < i; t++) {
        const i = this.properties.propertySetBindings(t),
          r = this.properties.definitions(i.definition()),
          n = r.propertiesLength();
        for (let t = 0; t < n; t++) {
          const n = r.properties(t).name();
          if (e.has(n)) {
            const e = r.properties(t).type();
            s.add(this.getValue(e, i.values(t)));
          }
        }
      }
      return [...s];
    }
    getEntityIdsFromGuids(t) {
      const e = new Map(),
        s = new Qr({});
      let i = 0;
      for (const r of t)
        (22 === r.length
          ? e.set(r, i)
          : 36 === r.length
            ? (s.setMsGuid(r), e.set(s.ifcGuid, i))
            : console.warn('Only IFC GUID and MS GUID is currently supported'),
          i++);
      const r = new pt(),
        n = new Array(t.length);
      let o = 0;
      for (let i = 0, a = this.modelEntities.entitiesLength(); i < a; i++)
        if ((this.modelEntities.entities(i, this.trbEntity), this.trbEntity.type() === p.Guid)) {
          (this.modelEntities.guidIdentifiers(this.trbEntity.identifierIndex(), r),
            s.setFromBufferData(r.bb.bytes().buffer, r.bb_pos));
          const a = s.ifcGuid;
          if (e.has(a) && ((n[e.get(a)] = i), o++, o === t.length)) return n;
        }
      return (n.length !== t.length && console.warn('Not all ids could be converted'), n);
    }
    getEntitiesFromIds(t) {
      if (t) {
        const e = Array(t.length);
        for (let s = 0, i = t.length; s < i; s++) e[s] = this.getEntity(t[s]);
        return e;
      }
      {
        const t = this.modelEntities.entitiesLength(),
          e = Array(t);
        for (let s = 0; s < t; s++) e[s] = this.getEntity(s);
        return e;
      }
    }
    getXRefs() {
      const t = new Array(this.model.xrefsLength()),
        e = new Gt();
      for (let s = 0; s < this.model.xrefsLength(); s++)
        (this.model.xrefs(s, e), (t[s] = { filename: e.filename(), transform: ai.xrefToMatrix4(e, new Je()) }));
      return t;
    }
  }
  const Yr = (t) => new Qr({ data: t.bb.bytes().slice(t.bb_pos, t.bb_pos + 16) });
  class $r {
    modelId;
    messenger;
    texture = new Ft();
    transparency;
    constructor(t, e) {
      ((this.modelId = t), (this.messenger = e));
    }
    async sendModelTextures(t) {
      const e = t.geometry();
      this.transparency = new Array(e.texturesLength());
      for (let t = 0; t < e.texturesLength(); t++) {
        const s = e.textures(t, this.texture),
          i = new Int8Array(s.bytesLength());
        i.set(s.bytesArray());
        const r = await this.messenger.request(
          { type: 3, modelId: this.modelId, textureId: t, image: i, imageFormat: s.type() },
          [i.buffer]
        );
        this.transparency[t] = r.transparent;
      }
    }
    isTransparent(t) {
      return this.transparency[t];
    }
    async sendTexts(t, e) {
      return (await this.messenger.request({ type: 4, modelId: this.modelId, texts: t, styles: e })).textureDesc;
    }
  }
  class Jr extends Cr {
    testFailure;
    constructor(t, e) {
      if ((super(t), (this.testFailure = e), 0 === e)) throw new Error('Testing fail on model load');
    }
    getSize(t) {
      if (1 === this.testFailure) throw ((this.testFailure = void 0), new Error('Testing parsing model'));
      return super.getSize(t);
    }
  }
  class Kr extends Lr {
    hierarchyManager;
    constructor(t, e) {
      (super(t.entities().entitiesLength()), this.state.fill(6), (this.hierarchyManager = e));
    }
    getPickPriorityByHierarchy(t) {
      return this.getValueByHierarchy(
        t,
        (t) => this.getPickPriority(t),
        (t) => this.getPickPriorityByHierarchy(t)
      );
    }
    isSelectedByHierarchy(t) {
      return !!this.getValueByHierarchy(
        t,
        (t) => this.isSelected(t),
        (t) => this.isSelectedByHierarchy(t)
      );
    }
    isVisibleByHierarchy(t) {
      return !this.getValueByHierarchy(
        t,
        (t) => !this.isVisible(t),
        (t) => !this.isVisibleByHierarchy(t)
      );
    }
    isHoveredByHierarchy(t) {
      return !!this.getValueByHierarchy(
        t,
        (t) => this.isHovered(t),
        (t) => this.isHoveredByHierarchy(t)
      );
    }
    getCustomMaterialIdByHierarchy(t) {
      let e = this.getCustomMaterialId(t);
      if (e) return e;
      const s = this.hierarchyManager.getDirectParents(t);
      if (void 0 === s) return e;
      if ('number' == typeof s) return this.getCustomMaterialIdByHierarchy(s);
      for (const t of s) if (((e = this.getCustomMaterialIdByHierarchy(t)), e)) return e;
      return 0;
    }
    getValueByHierarchy(t, e, s) {
      let i = e(t);
      const r = this.hierarchyManager.getDirectParents(t);
      if (void 0 === r) return i;
      if ('number' == typeof r) return Math.max(i, s(r));
      for (const t of r) i = Math.max(i, s(t));
      return i;
    }
  }
  class tn extends Kr {
    history = [];
    currentHistoryIndex = 0;
    trimbimSettings;
    setSettings(t) {
      this.trimbimSettings = t;
    }
    dropRedos() {
      this.currentHistoryIndex < this.history.length &&
        (this.history = this.history.slice(0, this.currentHistoryIndex));
    }
    saveStateSnapshot() {
      this.saveSnapshot(this.state);
    }
    saveCustomMaterialSnapshot() {
      this.saveSnapshot(this.customMaterialIds);
    }
    saveSnapshot(t) {
      this.trimbimSettings &&
        this.trimbimSettings.stateHistorySize &&
        (this.dropRedos(),
        this.history.push(t.slice()),
        this.history.length > this.trimbimSettings.stateHistorySize && this.history.shift(),
        (this.currentHistoryIndex = this.history.length));
    }
    applyState(t) {
      t instanceof Uint8Array ? (this.state = t) : (this.customMaterialIds = t);
    }
    undo() {
      const t = this.history[this.currentHistoryIndex - 1];
      t &&
        (this.currentHistoryIndex--,
        (this.history[this.currentHistoryIndex] = t instanceof Uint8Array ? this.state : this.customMaterialIds),
        this.applyState(t));
    }
    redo() {
      const t = this.history[this.currentHistoryIndex];
      t &&
        ((this.history[this.currentHistoryIndex] = t instanceof Uint8Array ? this.state : this.customMaterialIds),
        this.currentHistoryIndex++,
        this.applyState(t));
    }
  }
  class en {
    textDecoder = new TextDecoder();
    decode(t, e) {
      return (
        (t =
          t instanceof Uint8Array && 'undefined' != typeof SharedArrayBuffer && t.buffer instanceof SharedArrayBuffer
            ? new Uint8Array(t)
            : t),
        this.textDecoder.decode(t, e)
      );
    }
  }
  class sn {
    boundingBoxManager;
    geometryManager;
    geometry;
    entities;
    instance = new ht();
    definition = new at();
    capsule = new ni();
    minBoundingBoxSize = 0.1;
    constructor(t, e, s) {
      ((this.boundingBoxManager = e),
        (this.geometryManager = s),
        (this.geometry = t.geometry()),
        (this.entities = t.entities()));
    }
    collide = (() => {
      const t = new Ht(),
        e = new Ht(),
        s = new ni(),
        i = { collided: !1, normal: new Ht(), depth: 0 };
      return (r, n, o, a) => {
        const h = 0.5 * a;
        (this.capsule.start.set(0, 0, h),
          this.capsule.end.set(0, 0, o - h),
          (this.capsule.radius = h),
          t.copy(r).add(n),
          this.capsule.translate(t),
          s.copy(this.capsule),
          (i.collided = !1));
        const c = this.boundingBoxManager.QueryCapsule(s, this.minBoundingBoxSize);
        for (const t of c) {
          this.collideInstance(t, s) && (i.collided = !0);
        }
        return (
          i.collided &&
            (s.getCenter(i.normal).sub(this.capsule.getCenter(e)), (i.depth = i.normal.length()), i.normal.normalize()),
          i
        );
      };
    })();
    collideInstance = (() => {
      const t = new ni(),
        e = new Je(),
        s = new Je(),
        i = { normal: new Ht(), depth: 0 };
      return (r, n) => (
        this.geometry.instances(r, this.instance),
        this.geometry.definitions(this.instance.definitionId(), this.definition),
        !!this.geometryManager.getIsMesh(this.definition.type()) &&
          !!this.geometryManager.isVisibleByState(r) &&
          (ai.getTransform(this.instance, this.entities, this.geometry, e),
          s.copy(e).invert(),
          t.copy(n).applyMatrix4(s),
          !!this.geometryManager.collide(this.definition, t, i) &&
            (i.normal.transformDirection(e), n.translate(i.normal.multiplyScalar(i.depth)), !0))
      );
    })();
    collideRay = (() => {
      const t = [],
        e = new $e(),
        s = new $e(),
        i = new Je(),
        r = new Je();
      return (n, o) => {
        e.set(n, o);
        const a = this.boundingBoxManager.QueryRay(e, t);
        for (const t of a) {
          if (!this.geometryManager.isVisibleByState(t)) continue;
          if (
            (this.geometry.instances(t, this.instance),
            this.geometry.definitions(this.instance.definitionId(), this.definition),
            !this.geometryManager.getIsMesh(this.definition.type()))
          )
            continue;
          (ai.getTransform(this.instance, this.entities, this.geometry, i),
            r.copy(i).invert(),
            s.copy(e).applyMatrix4(r));
          const n = this.geometryManager.pick(this.definition, void 0, 0, s, void 0, []);
          if (n && n.length) return !0;
        }
        return !1;
      };
    })();
  }
  class rn {
    modelId;
    messenger;
    loadOptions;
    model;
    geometryManager;
    materialManager;
    textureManager;
    boundingBoxManager;
    pickManager;
    layerManager;
    entityState;
    hierarchyManager;
    queryManager;
    collisionManager;
    camera;
    collisionArray;
    constructor(t, e, s, i) {
      ((this.modelId = t), (this.messenger = s), (this.loadOptions = i));
      const r = new M(new Uint8Array(e));
      (this.replaceTextDecoder(r),
        (this.model = Ut.getRootAsModel(r)),
        (this.layerManager = new Os(this.model)),
        (this.boundingBoxManager = i.editing
          ? new Cr(this.model)
          : void 0 !== i.testFailure
            ? new Jr(this.model, i.testFailure)
            : new Gr(this.model)),
        (this.textureManager = new $r(t, s)),
        (this.materialManager = new Is(t, this.textureManager, (t, e) => s.request(t, e))),
        (this.hierarchyManager = new kr(this.model)),
        (this.entityState = new tn(this.model, this.hierarchyManager)));
    }
    replaceTextDecoder(t) {
      if (void 0 === t.text_decoder_) throw new Error('ByteBuffer text_decoder_ can not be replaced');
      t.text_decoder_ = new en();
    }
    async createCaches(t) {
      await this.textureManager.sendModelTextures(this.model);
      const e = this.materialManager.sendModelMaterials(this.model);
      ((this.queryManager = new Xr(this.model, this.boundingBoxManager, this.hierarchyManager)),
        (this.geometryManager = this.loadOptions.editing
          ? new Pr(
              this.modelId,
              this.messenger,
              this.model,
              this.boundingBoxManager,
              this.entityState,
              this.layerManager,
              this.queryManager,
              this.textureManager,
              e
            )
          : new Hr(
              this.modelId,
              this.messenger,
              this.model,
              this.boundingBoxManager,
              this.entityState,
              this.layerManager,
              this.queryManager,
              this.textureManager,
              e
            )),
        this.setSettings(t),
        (this.pickManager = new Or(
          this.model,
          this.boundingBoxManager,
          this.geometryManager,
          this.entityState,
          this.layerManager
        )),
        (this.collisionManager = new sn(this.model, this.boundingBoxManager, this.geometryManager)),
        await this.geometryManager.createGeometryPrototypes());
    }
    updateLoop(t) {
      return (this.geometryManager.updateLoop(t), this.geometryManager.updateFinished);
    }
    pick(t, e) {
      if (this.camera) return this.pickManager.pick(t, e, this.camera.clipPlanes);
    }
    pickSnapped(t, e, s) {
      if (this.camera) return this.pickManager.pickSnapped(t, e, s, this.camera.clipPlanes);
    }
    pickFollowLine(t, e, s) {
      return this.pickManager.pickFollowLine(t, e, s);
    }
    getHierarchyRoots(t) {
      return this.hierarchyManager.getRoots(t);
    }
    getHierarchyOrphans(t, e) {
      return this.hierarchyManager.getOrphans(t, e);
    }
    getEntityIdsWithGeometry() {
      return this.geometryManager.getEntityIdsWithGeometry();
    }
    getHierarchyParents(t, e, s, i) {
      return this.hierarchyManager.getParents(t, e, s, i);
    }
    getHierarchyChildren(t, e, s) {
      return this.hierarchyManager.getChildren(t, e, s);
    }
    areaPick(t, e) {
      if (this.camera) return this.pickManager.areaPick(t, this.camera.clipPlanes, e);
    }
    _setSelection(t) {
      (this.entityState.saveStateSnapshot(),
        this.entityState.clearSelection(),
        this.forEachEntity(t, (t) => this.entityState.setSelected(t, !0)),
        this.geometryManager.forceStateUpdate(t));
    }
    getSelection() {
      const t = [];
      for (let e = 0; e < this.entityState.length; e++) this.entityState.isSelected(e) && t.push(e);
      return t;
    }
    forEachEntity(t, e) {
      if (t) for (let s = 0; s < t.length; s++) e(t[s], s);
      else for (let t = 0; t < this.entityState.length; t++) e(t, t);
    }
    setHovered(t) {
      (this.entityState.resetHovered(),
        this.forEachEntity(t, (t) => this.entityState.setHovered(t, !0)),
        this.geometryManager.forceStateUpdate(t));
    }
    setCustomMaterial(t, e) {
      this.entityState.saveCustomMaterialSnapshot();
      const s = [];
      this.forEachEntity(t, (t) => {
        const i = this.entityState.getCustomMaterialId(t);
        if (i) {
          const t = this.materialManager.getMaterial(i),
            r = Object.assign({}, e);
          (void 0 === r.color && void 0 !== t.color && (r.color = t.color),
            void 0 === r.opacity && void 0 !== t.opacity && (r.opacity = t.opacity),
            void 0 === r.transparent && void 0 !== t.transparent && (r.transparent = t.transparent),
            void 0 === r.side && void 0 !== t.side && (r.side = t.side),
            void 0 === r.textureId && void 0 !== t.textureId && (r.textureId = t.textureId),
            s.push(r));
        } else s.push(e);
      });
      const i = this.materialManager.sendMaterials(s);
      (this.forEachEntity(t, (t, e) => {
        this.entityState.setCustomMaterialId(t, i[e]);
      }),
        this.geometryManager.forceStateUpdate(t));
    }
    getCustomMaterials(t) {
      const e = [];
      return (
        this.forEachEntity(t, (t) => {
          const s = this.entityState.getCustomMaterialId(t);
          e.push(s ? this.materialManager.getMaterial(s) : void 0);
        }),
        e
      );
    }
    getCustomMaterialEntityIds() {
      const t = [];
      for (let e = 0; e < this.entityState.length; e++) this.entityState.getCustomMaterialId(e) && t.push(e);
      return t;
    }
    setVisibility(t, e) {
      (this.entityState.saveStateSnapshot(),
        this.forEachEntity(t, (t) => this.entityState.setVisible(t, e)),
        this.geometryManager.forceStateUpdate(t));
    }
    getVisibility(t) {
      return t.map((t) => this.entityState.isVisible(t));
    }
    setPickPriority(t, e) {
      (this.entityState.saveStateSnapshot(), this.forEachEntity(t, (t) => this.entityState.setPickPriority(t, e)));
    }
    getPickPriorities(t) {
      const e = [];
      return (
        this.forEachEntity(t, (t) => {
          e.push(this.entityState.getPickPriority(t));
        }),
        e
      );
    }
    getEntitiesLength() {
      return this.model.entities().entitiesLength();
    }
    getEntities(t) {
      return this.queryManager.getEntitiesFromIds(t);
    }
    getProducts(t) {
      const e = new Array(t.length);
      for (let s = 0; s < t.length; s++) e[s] = this.getEntityProduct(t[s]);
      return e;
    }
    getLayers() {
      return this.layerManager.getLayers();
    }
    findEntityLayers(t) {
      return ((t = t.concat(this.hierarchyManager.getChildren(t, void 0, !0))), this.layerManager.findEntityLayers(t));
    }
    setLayerVisibilities(t, e) {
      (this.layerManager.setLayerVisibilities(t, e), this.geometryManager.forceUpdate());
    }
    getLayerVisibilities(t) {
      return this.layerManager.getLayerVisibilities(t);
    }
    findLayersByEntities(t) {
      return this.findEntityLayers(t).map((t) => this.layerManager.getLayers()[t]);
    }
    getLayerVisibility(t) {
      return this.layerManager.getLayerVisibilities([this.layerManager.getLayerIndex(t)])[0];
    }
    setLayerVisibility(t, e) {
      (this.layerManager.setLayerVisibilities([this.layerManager.getLayerIndex(t)], e),
        this.geometryManager.forceUpdate());
    }
    getEntityParentId(t, e) {
      if (void 0 === e) return t;
      return this.queryManager.getParents([t], e)[0] ?? t;
    }
    getEntity(t) {
      return this.queryManager.getEntity(t);
    }
    getEntityProduct(t) {
      return this.queryManager.getProduct(this.queryManager.getProductId(t));
    }
    getProperties(t) {
      return this.queryManager.getProperties(t);
    }
    getXRefs() {
      return this.queryManager.getXRefs();
    }
    getGridTags(t) {
      const e = this.boundingBoxManager.getEntityInstanceIds(t),
        s = [];
      if (e) for (const t of e) s.push(...this.geometryManager.getGridTags(t));
      return s;
    }
    getMapConversions() {
      return this.queryManager.getMapConversions();
    }
    getEntityGeometry(t) {
      const e = this.boundingBoxManager.getEntityInstanceIds(t),
        s = new Array();
      for (const t of e) {
        const e = this.geometryManager.getInstanceGeometry(t, 0);
        Xs(e.geometries, (t) => {
          s.push({ transform: e.transform.clone(), indices: t.indices, positions: t.positions, normals: t.normals });
        });
      }
      return s;
    }
    getGeometry(t) {
      const e = new Array(t.length);
      for (let s = 0; s < t.length; s++) e[s] = this.getEntityGeometry(t[s]);
      return e;
    }
    aggregateProperties(t, e) {
      return this.queryManager.aggregateProperties(t, e);
    }
    findEntitiesByClass(t) {
      return this.queryManager.findByClass(t);
    }
    findEntitiesByProperty(t, e, s) {
      return this.queryManager.findByProperty(t, e, s);
    }
    findEntitiesByGeometryType(t) {
      return this.queryManager.findByGeometryType(t);
    }
    findEntitiesByLayer(t) {
      return this.queryManager.findEntitiesByLayer(this.layerManager.getLayerIndex(t));
    }
    setCamera(t) {
      ((this.camera = t), this.geometryManager.setCamera(t));
    }
    setSettings(t) {
      (this.entityState.setSettings(t), this.geometryManager.setSettings(t));
    }
    getBoundingBox() {
      return this.boundingBoxManager.modelBoundingBox;
    }
    getEntitiesBoundingBox(t) {
      const e = new Se();
      return (this.queryManager.getAABBFromIds(t, e), e);
    }
    getBoundingBoxesForConnectIdentifier(t) {
      const e = [];
      return (
        this.forEachEntity(t, (t) => {
          const s = new Se(),
            i = this.boundingBoxManager.getEntityInstanceIds(t);
          (i && i.forEach((t) => s.union(this.boundingBoxManager.getTransformedBoundingBox(t))), e.push(s));
        }),
        e
      );
    }
    resetCustomMaterials(t) {
      if ((this.entityState.saveCustomMaterialSnapshot(), t))
        for (const e of t) this.entityState.setCustomMaterialId(e, 0);
      else this.entityState.resetMaterialIds();
      this.geometryManager.forceUpdate();
    }
    _clearSelection() {
      (this.entityState.saveStateSnapshot(), this.entityState.clearSelection(), this.geometryManager.forceUpdate());
    }
    resetVisibility() {
      (this.entityState.saveStateSnapshot(), this.entityState.resetVisibility(), this.geometryManager.forceUpdate());
    }
    setSelfVisibility(t, e) {
      (this.entityState.saveStateSnapshot(),
        this.forEachEntity(t, (t) => this.entityState.setSelfVisible(t, e)),
        this.geometryManager.forceStateUpdate(t));
    }
    getSelfVisibility(t) {
      return t.map((t) => this.entityState.isSelfVisible(t));
    }
    resetSelfVisibility() {
      (this.entityState.saveStateSnapshot(),
        this.entityState.resetSelfVisibility(),
        this.geometryManager.forceUpdate());
    }
    resetPickPriority() {
      (this.entityState.saveStateSnapshot(), this.entityState.resetPickPriority());
    }
    getPropertySetNames() {
      return this.queryManager.getPropertySetNames();
    }
    getPropertyDefinitions(t) {
      return this.queryManager.getPropertyDefinitions(t);
    }
    getPropertyValues(t) {
      return this.queryManager.getPropertyValues(t);
    }
    guidsToEntityIds(t) {
      return this.queryManager.getEntityIdsFromGuids(t);
    }
    getVisibleEntityIds(t) {
      return this.getEntityIdsByState(
        (e) => (this.entityState.isVisibleByHierarchy(e) && this.entityState.isSelfVisible(e)) === t
      );
    }
    getEntityIdsByPickPriority(t, e) {
      const s = e
        ? (e) => this.entityState.getPickPriorityByHierarchy(e) === t
        : (e) => this.entityState.getPickPriority(e) === t;
      return this.getEntityIdsByState(s);
    }
    getEntityIdsByState(t) {
      const e = [];
      for (let s = 0, i = this.model.entities().entitiesLength(); s < i; s++) t(s) && e.push(s);
      return e;
    }
    setEntityTransform(t, e) {
      this.geometryManager.setEntityTransform(t, e);
    }
    getBuffer() {
      return this.model.bb.bytes().buffer;
    }
    undo() {
      (this.entityState.undo(), this.geometryManager.forceUpdate());
    }
    redo() {
      (this.entityState.redo(), this.geometryManager.forceUpdate());
    }
    setSharedArray(t) {
      this.collisionArray = new Float32Array(t);
    }
    collide(t, e, s, i, r) {
      const n = this.collisionManager.collide(e, s, i, r);
      return (
        this.collisionArray &&
          ((this.collisionArray[1] = +n.collided),
          n.collided && (n.normal.toArray(this.collisionArray, 2), (this.collisionArray[5] = n.depth)),
          (this.collisionArray[0] = t)),
        !!n.collided && n
      );
    }
    collideRay(t, e) {
      return this.collisionManager.collideRay(t, e);
    }
    dispose() {
      this.geometryManager.dispose();
    }
  }
  class nn {
    onRequest;
    nextMessageId = 0;
    callbacks = new Map();
    constructor(t) {
      this.onRequest = t;
    }
    setupPort(t) {
      t.onmessage = this.processMessage;
    }
    request(t, e) {
      return (
        (t.messageId = this.nextMessageId++),
        new Promise(async (s, i) => {
          this.callbacks.set(t.messageId, (t) => {
            t.error ? i(t.error) : s(t);
          });
          (await this.getPort(t)).postMessage(t, e);
        })
      );
    }
    processMessage = (t) => {
      t.data.isResponse ? this.processResponse(t.data) : this.processRequest(t.data);
    };
    processResponse(t) {
      const e = this.callbacks.get(t.messageId);
      (this.callbacks.delete(t.messageId), e(t));
    }
    async processRequest(t) {
      try {
        await this.onRequest(t);
      } catch (e) {
        (console.error(e), (t.error = e.toString()));
      }
      ((t.isResponse = !0), (await this.getPort(t)).postMessage(t));
    }
  }
  class on extends nn {
    messagePort;
    constructor(t, e) {
      (super(e), (this.messagePort = t), this.setupPort(t));
    }
    async getPort(t) {
      return this.messagePort;
    }
  }
  class an {
    it = this;
    messenger;
    setPort(t) {
      this.messenger = new on(t, async (t) => {
        const e = this.it[t.type];
        e ? await e(t) : console.warn('Handler not found for worker message type ' + t.type);
      });
    }
  }
  function hn(t, e) {
    for (let e = 0; e < t.args.length; e++)
      (t.args[e] && t.args[e].elements && (t.args[e] = un(t.args[e])),
        t.args[e] && t.args[e].origin && t.args[e].direction && (t.args[e] = bn(t.args[e])));
    const s = e.get(t.modelId);
    ((t.result = s[t.methodName].apply(s, t.args)), (t.args = void 0));
  }
  function cn(t) {
    return new Ht().copy(t);
  }
  function ln(t) {
    return t ? t.map((t) => new _e(cn(t.normal), t.constant)) : t;
  }
  function dn(t) {
    if (!t) return;
    const e = ln(t.planes);
    return new Ne(e[0], e[1], e[2], e[3], e[4], e[5]);
  }
  function bn(t) {
    return new $e(cn(t.origin), cn(t.direction));
  }
  function un(t) {
    return new Je().copy(t);
  }
  const pn = new (class extends an {
    models = new Map();
    sharedArray;
    constructor() {
      (super(),
        (this.it[6] = async (t) => {
          const e = new rn(t.modelId, t.buffer, this.messenger, t.loadOptions);
          (await e.createCaches(t.trimbimSettings),
            this.models.set(t.modelId, e),
            (t.buffer = void 0),
            (t.boundingBox = e.getBoundingBox()));
        }),
        (this.it[7] = (t) => {
          (this.models.get(t.modelId).dispose(), this.models.delete(t.modelId));
        }),
        (this.it[10] = (t) => {
          if (t.snapTypes) t.hits = this.models.get(t.modelId).pickSnapped(bn(t.ray), dn(t.frustum), t.snapTypes);
          else if (t.ray) {
            const e = this.models.get(t.modelId).pick(bn(t.ray), dn(t.frustum));
            e && (t.hits = [e]);
          } else t.childrenEntityIds = this.models.get(t.modelId).areaPick(dn(t.frustum), t.frustumPickContainedOnly);
        }),
        (this.it[8] = (t) => {
          ((t.camera.frustum = dn(t.camera.frustum)),
            (t.camera.position = cn(t.camera.position)),
            (t.camera.clipPlanes = ln(t.camera.clipPlanes)));
          const e = this.models.get(t.modelId);
          e && (e.setCamera(t.camera), e.setSettings(t.trimbimSettings));
        }),
        (this.it[9] = (t) => {
          t.boundingBoxes = [];
          const e = this.models.get(t.modelId);
          if (t.entityIdGroups)
            for (const s of t.entityIdGroups) {
              const i = e.getEntitiesBoundingBox(s);
              t.boundingBoxes.push(i);
            }
          else {
            const s = [0];
            for (let i = 0, r = e.getEntitiesLength(); i < r; i++) {
              s[0] = i;
              const r = e.getEntitiesBoundingBox(s);
              t.boundingBoxes.push(r);
            }
          }
          t.entityIdGroups = void 0;
        }),
        (this.it[11] = (t) => {
          t.names = this.models.get(t.modelId).getPropertySetNames();
        }),
        (this.it[12] = (t) => {
          t.properties = this.models.get(t.modelId).getPropertyDefinitions(t.setName);
        }),
        (this.it[13] = (t) => {
          t.properties = this.models.get(t.modelId).getPropertyValues(t.propertyName);
        }),
        (this.it[14] = (t) => {
          t.entityIds = this.models.get(t.modelId).guidsToEntityIds(t.guids);
        }),
        (this.it[15] = (t) => {
          (this.models.get(t.modelId).aggregateProperties(t.entityIds, t.aggregations), (t.entityIds = void 0));
        }),
        (this.it[0] = (t) => {
          hn(t, this.models);
        }),
        this.startUpdateLoop());
    }
    startUpdateLoop() {
      const t = () => {
        let e = !0;
        const s = performance.now();
        for (const t of this.models.values()) if (((e = e && t.updateLoop(s)), performance.now() - s > 15)) break;
        setTimeout(t, e ? 100 : 0);
      };
      t();
    }
    setSharedArray(t) {
      this.sharedArray = t;
    }
  })();
  return (
    (self.onmessage = (t) => {
      t.data instanceof MessagePort
        ? pn.setPort(t.data)
        : t.data instanceof SharedArrayBuffer && pn.setSharedArray(t.data);
    }),
    (t.processCallMessage = hn),
    (t.restoreFrustum = dn),
    (t.restoreMatrix4 = un),
    (t.restorePlanes = ln),
    (t.restoreRay = bn),
    (t.restoreVector = cn),
    t
  );
})({});
//# sourceMappingURL=TrimbimWorker.js.map
