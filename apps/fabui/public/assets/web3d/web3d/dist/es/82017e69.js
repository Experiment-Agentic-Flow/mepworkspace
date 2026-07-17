import { c as t, g as e, V as n, l as i, e as r, d as s, n as a, R as o, D as l, M as c } from './cf35673f.js';
const u = '177',
  h = { LEFT: 0, MIDDLE: 1, RIGHT: 2, ROTATE: 0, DOLLY: 1, PAN: 2 },
  d = { ROTATE: 0, PAN: 1, DOLLY_PAN: 2, DOLLY_ROTATE: 3 },
  p = 0,
  m = 1,
  f = 2,
  g = 3,
  v = 0,
  y = 1,
  x = 2,
  _ = 3,
  b = 0,
  S = 1,
  T = 2,
  M = 0,
  w = 1,
  N = 2,
  A = 3,
  C = 4,
  E = 5,
  P = 100,
  I = 101,
  R = 102,
  L = 103,
  D = 104,
  O = 200,
  U = 201,
  z = 202,
  V = 203,
  F = 204,
  k = 205,
  B = 206,
  H = 207,
  G = 208,
  W = 209,
  j = 210,
  q = 211,
  X = 212,
  Y = 213,
  $ = 214,
  Z = 0,
  J = 1,
  K = 2,
  Q = 3,
  tt = 4,
  et = 5,
  nt = 6,
  it = 7,
  rt = 0,
  st = 1,
  at = 2,
  ot = 0,
  lt = 1,
  ct = 2,
  ut = 3,
  ht = 4,
  dt = 5,
  pt = 6,
  mt = 7,
  ft = 'attached',
  gt = 'detached',
  vt = 300,
  yt = 301,
  xt = 302,
  _t = 303,
  bt = 304,
  St = 306,
  Tt = 1e3,
  Mt = 1001,
  wt = 1002,
  Nt = 1003,
  At = 1004,
  Ct = 1004,
  Et = 1005,
  Pt = 1005,
  It = 1006,
  Rt = 1007,
  Lt = 1007,
  Dt = 1008,
  Ot = 1008,
  Ut = 1009,
  zt = 1010,
  Vt = 1011,
  Ft = 1012,
  kt = 1013,
  Bt = 1014,
  Ht = 1015,
  Gt = 1016,
  Wt = 1017,
  jt = 1018,
  qt = 1020,
  Xt = 35902,
  Yt = 1021,
  $t = 1022,
  Zt = 1023,
  Jt = 1026,
  Kt = 1027,
  Qt = 1028,
  te = 1029,
  ee = 1030,
  ne = 1031,
  ie = 1032,
  re = 1033,
  se = 33776,
  ae = 33777,
  oe = 33778,
  le = 33779,
  ce = 35840,
  ue = 35841,
  he = 35842,
  de = 35843,
  pe = 36196,
  me = 37492,
  fe = 37496,
  ge = 37808,
  ve = 37809,
  ye = 37810,
  xe = 37811,
  _e = 37812,
  be = 37813,
  Se = 37814,
  Te = 37815,
  Me = 37816,
  we = 37817,
  Ne = 37818,
  Ae = 37819,
  Ce = 37820,
  Ee = 37821,
  Pe = 36492,
  Ie = 36494,
  Re = 36495,
  Le = 36283,
  De = 36284,
  Oe = 36285,
  Ue = 36286,
  ze = 2200,
  Ve = 2201,
  Fe = 2202,
  ke = 2300,
  Be = 2301,
  He = 2302,
  Ge = 2400,
  We = 2401,
  je = 2402,
  qe = 2500,
  Xe = 2501,
  Ye = 0,
  $e = 1,
  Ze = 2,
  Je = 3200,
  Ke = 3201,
  Qe = 3202,
  tn = 3203,
  en = 0,
  nn = 1,
  rn = '',
  sn = 'srgb',
  an = 'srgb-linear',
  on = 'linear',
  ln = 'srgb',
  cn = 0,
  un = 7680,
  hn = 7681,
  dn = 7682,
  pn = 7683,
  mn = 34055,
  fn = 34056,
  gn = 5386,
  vn = 512,
  yn = 513,
  xn = 514,
  _n = 515,
  bn = 516,
  Sn = 517,
  Tn = 518,
  Mn = 519,
  wn = 512,
  Nn = 513,
  An = 514,
  Cn = 515,
  En = 516,
  Pn = 517,
  In = 518,
  Rn = 519,
  Ln = 35044,
  Dn = 35048,
  On = 35040,
  Un = 35045,
  zn = 35049,
  Vn = 35041,
  Fn = 35046,
  kn = 35050,
  Bn = 35042,
  Hn = '100',
  Gn = '300 es',
  Wn = 2e3,
  jn = 2001,
  qn = { COMPUTE: 'compute', RENDER: 'render' },
  Xn = { PERSPECTIVE: 'perspective', LINEAR: 'linear', FLAT: 'flat' },
  Yn = {
    NORMAL: 'normal',
    CENTROID: 'centroid',
    SAMPLE: 'sample',
    FLAT_FIRST: 'flat first',
    FLAT_EITHER: 'flat either',
  };
class $n {
  addEventListener(t, e) {
    void 0 === this._listeners && (this._listeners = {});
    const n = this._listeners;
    (void 0 === n[t] && (n[t] = []), -1 === n[t].indexOf(e) && n[t].push(e));
  }
  hasEventListener(t, e) {
    const n = this._listeners;
    return void 0 !== n && void 0 !== n[t] && -1 !== n[t].indexOf(e);
  }
  removeEventListener(t, e) {
    const n = this._listeners;
    if (void 0 === n) return;
    const i = n[t];
    if (void 0 !== i) {
      const t = i.indexOf(e);
      -1 !== t && i.splice(t, 1);
    }
  }
  dispatchEvent(t) {
    const e = this._listeners;
    if (void 0 === e) return;
    const n = e[t.type];
    if (void 0 !== n) {
      t.target = this;
      const e = n.slice(0);
      for (let n = 0, i = e.length; n < i; n++) e[n].call(this, t);
      t.target = null;
    }
  }
}
class Zn {
  constructor(t = 0, e = 0, n = 0, i = 1) {
    ((this.isQuaternion = !0), (this._x = t), (this._y = e), (this._z = n), (this._w = i));
  }
  static slerpFlat(t, e, n, i, r, s, a) {
    let o = n[i + 0],
      l = n[i + 1],
      c = n[i + 2],
      u = n[i + 3];
    const h = r[s + 0],
      d = r[s + 1],
      p = r[s + 2],
      m = r[s + 3];
    if (0 === a) return ((t[e + 0] = o), (t[e + 1] = l), (t[e + 2] = c), void (t[e + 3] = u));
    if (1 === a) return ((t[e + 0] = h), (t[e + 1] = d), (t[e + 2] = p), void (t[e + 3] = m));
    if (u !== m || o !== h || l !== d || c !== p) {
      let t = 1 - a;
      const e = o * h + l * d + c * p + u * m,
        n = e >= 0 ? 1 : -1,
        i = 1 - e * e;
      if (i > Number.EPSILON) {
        const r = Math.sqrt(i),
          s = Math.atan2(r, e * n);
        ((t = Math.sin(t * s) / r), (a = Math.sin(a * s) / r));
      }
      const r = a * n;
      if (((o = o * t + h * r), (l = l * t + d * r), (c = c * t + p * r), (u = u * t + m * r), t === 1 - a)) {
        const t = 1 / Math.sqrt(o * o + l * l + c * c + u * u);
        ((o *= t), (l *= t), (c *= t), (u *= t));
      }
    }
    ((t[e] = o), (t[e + 1] = l), (t[e + 2] = c), (t[e + 3] = u));
  }
  static multiplyQuaternionsFlat(t, e, n, i, r, s) {
    const a = n[i],
      o = n[i + 1],
      l = n[i + 2],
      c = n[i + 3],
      u = r[s],
      h = r[s + 1],
      d = r[s + 2],
      p = r[s + 3];
    return (
      (t[e] = a * p + c * u + o * d - l * h),
      (t[e + 1] = o * p + c * h + l * u - a * d),
      (t[e + 2] = l * p + c * d + a * h - o * u),
      (t[e + 3] = c * p - a * u - o * h - l * d),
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
  set(t, e, n, i) {
    return ((this._x = t), (this._y = e), (this._z = n), (this._w = i), this._onChangeCallback(), this);
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._w);
  }
  copy(t) {
    return ((this._x = t.x), (this._y = t.y), (this._z = t.z), (this._w = t.w), this._onChangeCallback(), this);
  }
  setFromEuler(t, e = !0) {
    const n = t._x,
      i = t._y,
      r = t._z,
      s = t._order,
      a = Math.cos,
      o = Math.sin,
      l = a(n / 2),
      c = a(i / 2),
      u = a(r / 2),
      h = o(n / 2),
      d = o(i / 2),
      p = o(r / 2);
    switch (s) {
      case 'XYZ':
        ((this._x = h * c * u + l * d * p),
          (this._y = l * d * u - h * c * p),
          (this._z = l * c * p + h * d * u),
          (this._w = l * c * u - h * d * p));
        break;
      case 'YXZ':
        ((this._x = h * c * u + l * d * p),
          (this._y = l * d * u - h * c * p),
          (this._z = l * c * p - h * d * u),
          (this._w = l * c * u + h * d * p));
        break;
      case 'ZXY':
        ((this._x = h * c * u - l * d * p),
          (this._y = l * d * u + h * c * p),
          (this._z = l * c * p + h * d * u),
          (this._w = l * c * u - h * d * p));
        break;
      case 'ZYX':
        ((this._x = h * c * u - l * d * p),
          (this._y = l * d * u + h * c * p),
          (this._z = l * c * p - h * d * u),
          (this._w = l * c * u + h * d * p));
        break;
      case 'YZX':
        ((this._x = h * c * u + l * d * p),
          (this._y = l * d * u + h * c * p),
          (this._z = l * c * p - h * d * u),
          (this._w = l * c * u - h * d * p));
        break;
      case 'XZY':
        ((this._x = h * c * u - l * d * p),
          (this._y = l * d * u - h * c * p),
          (this._z = l * c * p + h * d * u),
          (this._w = l * c * u + h * d * p));
        break;
      default:
        console.warn('THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + s);
    }
    return (!0 === e && this._onChangeCallback(), this);
  }
  setFromAxisAngle(t, e) {
    const n = e / 2,
      i = Math.sin(n);
    return (
      (this._x = t.x * i),
      (this._y = t.y * i),
      (this._z = t.z * i),
      (this._w = Math.cos(n)),
      this._onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(t) {
    const e = t.elements,
      n = e[0],
      i = e[4],
      r = e[8],
      s = e[1],
      a = e[5],
      o = e[9],
      l = e[2],
      c = e[6],
      u = e[10],
      h = n + a + u;
    if (h > 0) {
      const t = 0.5 / Math.sqrt(h + 1);
      ((this._w = 0.25 / t), (this._x = (c - o) * t), (this._y = (r - l) * t), (this._z = (s - i) * t));
    } else if (n > a && n > u) {
      const t = 2 * Math.sqrt(1 + n - a - u);
      ((this._w = (c - o) / t), (this._x = 0.25 * t), (this._y = (i + s) / t), (this._z = (r + l) / t));
    } else if (a > u) {
      const t = 2 * Math.sqrt(1 + a - n - u);
      ((this._w = (r - l) / t), (this._x = (i + s) / t), (this._y = 0.25 * t), (this._z = (o + c) / t));
    } else {
      const t = 2 * Math.sqrt(1 + u - n - a);
      ((this._w = (s - i) / t), (this._x = (r + l) / t), (this._y = (o + c) / t), (this._z = 0.25 * t));
    }
    return (this._onChangeCallback(), this);
  }
  setFromUnitVectors(t, e) {
    let n = t.dot(e) + 1;
    return (
      n < Number.EPSILON
        ? ((n = 0),
          Math.abs(t.x) > Math.abs(t.z)
            ? ((this._x = -t.y), (this._y = t.x), (this._z = 0), (this._w = n))
            : ((this._x = 0), (this._y = -t.z), (this._z = t.y), (this._w = n)))
        : ((this._x = t.y * e.z - t.z * e.y),
          (this._y = t.z * e.x - t.x * e.z),
          (this._z = t.x * e.y - t.y * e.x),
          (this._w = n)),
      this.normalize()
    );
  }
  angleTo(e) {
    return 2 * Math.acos(Math.abs(t(this.dot(e), -1, 1)));
  }
  rotateTowards(t, e) {
    const n = this.angleTo(t);
    if (0 === n) return this;
    const i = Math.min(1, e / n);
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
    const n = t._x,
      i = t._y,
      r = t._z,
      s = t._w,
      a = e._x,
      o = e._y,
      l = e._z,
      c = e._w;
    return (
      (this._x = n * c + s * a + i * l - r * o),
      (this._y = i * c + s * o + r * a - n * l),
      (this._z = r * c + s * l + n * o - i * a),
      (this._w = s * c - n * a - i * o - r * l),
      this._onChangeCallback(),
      this
    );
  }
  slerp(t, e) {
    if (0 === e) return this;
    if (1 === e) return this.copy(t);
    const n = this._x,
      i = this._y,
      r = this._z,
      s = this._w;
    let a = s * t._w + n * t._x + i * t._y + r * t._z;
    if (
      (a < 0 ? ((this._w = -t._w), (this._x = -t._x), (this._y = -t._y), (this._z = -t._z), (a = -a)) : this.copy(t),
      a >= 1)
    )
      return ((this._w = s), (this._x = n), (this._y = i), (this._z = r), this);
    const o = 1 - a * a;
    if (o <= Number.EPSILON) {
      const t = 1 - e;
      return (
        (this._w = t * s + e * this._w),
        (this._x = t * n + e * this._x),
        (this._y = t * i + e * this._y),
        (this._z = t * r + e * this._z),
        this.normalize(),
        this
      );
    }
    const l = Math.sqrt(o),
      c = Math.atan2(l, a),
      u = Math.sin((1 - e) * c) / l,
      h = Math.sin(e * c) / l;
    return (
      (this._w = s * u + this._w * h),
      (this._x = n * u + this._x * h),
      (this._y = i * u + this._y * h),
      (this._z = r * u + this._z * h),
      this._onChangeCallback(),
      this
    );
  }
  slerpQuaternions(t, e, n) {
    return this.copy(t).slerp(e, n);
  }
  random() {
    const t = 2 * Math.PI * Math.random(),
      e = 2 * Math.PI * Math.random(),
      n = Math.random(),
      i = Math.sqrt(1 - n),
      r = Math.sqrt(n);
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
class Jn {
  constructor(t = 0, e = 0, n = 0) {
    ((Jn.prototype.isVector3 = !0), (this.x = t), (this.y = e), (this.z = n));
  }
  set(t, e, n) {
    return (void 0 === n && (n = this.z), (this.x = t), (this.y = e), (this.z = n), this);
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
    return this.applyQuaternion(Qn.setFromEuler(t));
  }
  applyAxisAngle(t, e) {
    return this.applyQuaternion(Qn.setFromAxisAngle(t, e));
  }
  applyMatrix3(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.elements;
    return (
      (this.x = r[0] * e + r[3] * n + r[6] * i),
      (this.y = r[1] * e + r[4] * n + r[7] * i),
      (this.z = r[2] * e + r[5] * n + r[8] * i),
      this
    );
  }
  applyNormalMatrix(t) {
    return this.applyMatrix3(t).normalize();
  }
  applyMatrix4(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.elements,
      s = 1 / (r[3] * e + r[7] * n + r[11] * i + r[15]);
    return (
      (this.x = (r[0] * e + r[4] * n + r[8] * i + r[12]) * s),
      (this.y = (r[1] * e + r[5] * n + r[9] * i + r[13]) * s),
      (this.z = (r[2] * e + r[6] * n + r[10] * i + r[14]) * s),
      this
    );
  }
  applyQuaternion(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.x,
      s = t.y,
      a = t.z,
      o = t.w,
      l = 2 * (s * i - a * n),
      c = 2 * (a * e - r * i),
      u = 2 * (r * n - s * e);
    return (
      (this.x = e + o * l + s * u - a * c),
      (this.y = n + o * c + a * l - r * u),
      (this.z = i + o * u + r * c - s * l),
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
      n = this.y,
      i = this.z,
      r = t.elements;
    return (
      (this.x = r[0] * e + r[4] * n + r[8] * i),
      (this.y = r[1] * e + r[5] * n + r[9] * i),
      (this.z = r[2] * e + r[6] * n + r[10] * i),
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
    return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), (this.z = Math.min(this.z, t.z)), this);
  }
  max(t) {
    return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), (this.z = Math.max(this.z, t.z)), this);
  }
  clamp(e, n) {
    return ((this.x = t(this.x, e.x, n.x)), (this.y = t(this.y, e.y, n.y)), (this.z = t(this.z, e.z, n.z)), this);
  }
  clampScalar(e, n) {
    return ((this.x = t(this.x, e, n)), (this.y = t(this.y, e, n)), (this.z = t(this.z, e, n)), this);
  }
  clampLength(e, n) {
    const i = this.length();
    return this.divideScalar(i || 1).multiplyScalar(t(i, e, n));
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
  lerpVectors(t, e, n) {
    return ((this.x = t.x + (e.x - t.x) * n), (this.y = t.y + (e.y - t.y) * n), (this.z = t.z + (e.z - t.z) * n), this);
  }
  cross(t) {
    return this.crossVectors(this, t);
  }
  crossVectors(t, e) {
    const n = t.x,
      i = t.y,
      r = t.z,
      s = e.x,
      a = e.y,
      o = e.z;
    return ((this.x = i * o - r * a), (this.y = r * s - n * o), (this.z = n * a - i * s), this);
  }
  projectOnVector(t) {
    const e = t.lengthSq();
    if (0 === e) return this.set(0, 0, 0);
    const n = t.dot(this) / e;
    return this.copy(t).multiplyScalar(n);
  }
  projectOnPlane(t) {
    return (Kn.copy(this).projectOnVector(t), this.sub(Kn));
  }
  reflect(t) {
    return this.sub(Kn.copy(t).multiplyScalar(2 * this.dot(t)));
  }
  angleTo(e) {
    const n = Math.sqrt(this.lengthSq() * e.lengthSq());
    if (0 === n) return Math.PI / 2;
    const i = this.dot(e) / n;
    return Math.acos(t(i, -1, 1));
  }
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  distanceToSquared(t) {
    const e = this.x - t.x,
      n = this.y - t.y,
      i = this.z - t.z;
    return e * e + n * n + i * i;
  }
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
  }
  setFromSpherical(t) {
    return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
  }
  setFromSphericalCoords(t, e, n) {
    const i = Math.sin(e) * t;
    return ((this.x = i * Math.sin(n)), (this.y = Math.cos(e) * t), (this.z = i * Math.cos(n)), this);
  }
  setFromCylindrical(t) {
    return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
  }
  setFromCylindricalCoords(t, e, n) {
    return ((this.x = t * Math.sin(e)), (this.y = n), (this.z = t * Math.cos(e)), this);
  }
  setFromMatrixPosition(t) {
    const e = t.elements;
    return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
  }
  setFromMatrixScale(t) {
    const e = this.setFromMatrixColumn(t, 0).length(),
      n = this.setFromMatrixColumn(t, 1).length(),
      i = this.setFromMatrixColumn(t, 2).length();
    return ((this.x = e), (this.y = n), (this.z = i), this);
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
      n = Math.sqrt(1 - e * e);
    return ((this.x = n * Math.cos(t)), (this.y = e), (this.z = n * Math.sin(t)), this);
  }
  *[Symbol.iterator]() {
    (yield this.x, yield this.y, yield this.z);
  }
}
const Kn = new Jn(),
  Qn = new Zn();
class ti {
  constructor(t, e, n, i, r, s, a, o, l) {
    ((ti.prototype.isMatrix3 = !0),
      (this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
      void 0 !== t && this.set(t, e, n, i, r, s, a, o, l));
  }
  set(t, e, n, i, r, s, a, o, l) {
    const c = this.elements;
    return (
      (c[0] = t),
      (c[1] = i),
      (c[2] = a),
      (c[3] = e),
      (c[4] = r),
      (c[5] = o),
      (c[6] = n),
      (c[7] = s),
      (c[8] = l),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
  }
  copy(t) {
    const e = this.elements,
      n = t.elements;
    return (
      (e[0] = n[0]),
      (e[1] = n[1]),
      (e[2] = n[2]),
      (e[3] = n[3]),
      (e[4] = n[4]),
      (e[5] = n[5]),
      (e[6] = n[6]),
      (e[7] = n[7]),
      (e[8] = n[8]),
      this
    );
  }
  extractBasis(t, e, n) {
    return (t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this);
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
    const n = t.elements,
      i = e.elements,
      r = this.elements,
      s = n[0],
      a = n[3],
      o = n[6],
      l = n[1],
      c = n[4],
      u = n[7],
      h = n[2],
      d = n[5],
      p = n[8],
      m = i[0],
      f = i[3],
      g = i[6],
      v = i[1],
      y = i[4],
      x = i[7],
      _ = i[2],
      b = i[5],
      S = i[8];
    return (
      (r[0] = s * m + a * v + o * _),
      (r[3] = s * f + a * y + o * b),
      (r[6] = s * g + a * x + o * S),
      (r[1] = l * m + c * v + u * _),
      (r[4] = l * f + c * y + u * b),
      (r[7] = l * g + c * x + u * S),
      (r[2] = h * m + d * v + p * _),
      (r[5] = h * f + d * y + p * b),
      (r[8] = h * g + d * x + p * S),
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
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      c = t[8];
    return e * s * c - e * a * l - n * r * c + n * a * o + i * r * l - i * s * o;
  }
  invert() {
    const t = this.elements,
      e = t[0],
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      c = t[8],
      u = c * s - a * l,
      h = a * o - c * r,
      d = l * r - s * o,
      p = e * u + n * h + i * d;
    if (0 === p) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const m = 1 / p;
    return (
      (t[0] = u * m),
      (t[1] = (i * l - c * n) * m),
      (t[2] = (a * n - i * s) * m),
      (t[3] = h * m),
      (t[4] = (c * e - i * o) * m),
      (t[5] = (i * r - a * e) * m),
      (t[6] = d * m),
      (t[7] = (n * o - l * e) * m),
      (t[8] = (s * e - n * r) * m),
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
  setUvTransform(t, e, n, i, r, s, a) {
    const o = Math.cos(r),
      l = Math.sin(r);
    return (
      this.set(n * o, n * l, -n * (o * s + l * a) + s + t, -i * l, i * o, -i * (-l * s + o * a) + a + e, 0, 0, 1),
      this
    );
  }
  scale(t, e) {
    return (this.premultiply(ei.makeScale(t, e)), this);
  }
  rotate(t) {
    return (this.premultiply(ei.makeRotation(-t)), this);
  }
  translate(t, e) {
    return (this.premultiply(ei.makeTranslation(t, e)), this);
  }
  makeTranslation(t, e) {
    return (t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this);
  }
  makeRotation(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, -n, 0, n, e, 0, 0, 0, 1), this);
  }
  makeScale(t, e) {
    return (this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this);
  }
  equals(t) {
    const e = this.elements,
      n = t.elements;
    for (let t = 0; t < 9; t++) if (e[t] !== n[t]) return !1;
    return !0;
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 9; n++) this.elements[n] = t[n + e];
    return this;
  }
  toArray(t = [], e = 0) {
    const n = this.elements;
    return (
      (t[e] = n[0]),
      (t[e + 1] = n[1]),
      (t[e + 2] = n[2]),
      (t[e + 3] = n[3]),
      (t[e + 4] = n[4]),
      (t[e + 5] = n[5]),
      (t[e + 6] = n[6]),
      (t[e + 7] = n[7]),
      (t[e + 8] = n[8]),
      t
    );
  }
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
}
const ei = new ti();
function ni(t) {
  for (let e = t.length - 1; e >= 0; --e) if (t[e] >= 65535) return !0;
  return !1;
}
const ii = {
  Int8Array: Int8Array,
  Uint8Array: Uint8Array,
  Uint8ClampedArray: Uint8ClampedArray,
  Int16Array: Int16Array,
  Uint16Array: Uint16Array,
  Int32Array: Int32Array,
  Uint32Array: Uint32Array,
  Float32Array: Float32Array,
  Float64Array: Float64Array,
};
function ri(t, e) {
  return new ii[t](e);
}
function si(t) {
  return document.createElementNS('http://www.w3.org/1999/xhtml', t);
}
function ai() {
  const t = si('canvas');
  return ((t.style.display = 'block'), t);
}
const oi = {};
function li(t) {
  t in oi || ((oi[t] = !0), console.warn(t));
}
function ci(t, e, n) {
  return new Promise(function (i, r) {
    setTimeout(function s() {
      switch (t.clientWaitSync(e, t.SYNC_FLUSH_COMMANDS_BIT, 0)) {
        case t.WAIT_FAILED:
          r();
          break;
        case t.TIMEOUT_EXPIRED:
          setTimeout(s, n);
          break;
        default:
          i();
      }
    }, n);
  });
}
function ui(t) {
  const e = t.elements;
  ((e[2] = 0.5 * e[2] + 0.5 * e[3]),
    (e[6] = 0.5 * e[6] + 0.5 * e[7]),
    (e[10] = 0.5 * e[10] + 0.5 * e[11]),
    (e[14] = 0.5 * e[14] + 0.5 * e[15]));
}
function hi(t) {
  const e = t.elements;
  -1 === e[11] ? ((e[10] = -e[10] - 1), (e[14] = -e[14])) : ((e[10] = -e[10]), (e[14] = 1 - e[14]));
}
const di = new ti().set(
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
  pi = new ti().set(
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
function mi() {
  const t = {
      enabled: !0,
      workingColorSpace: an,
      spaces: {},
      convert: function (t, e, n) {
        return !1 !== this.enabled && e !== n && e && n
          ? (this.spaces[e].transfer === ln && ((t.r = gi(t.r)), (t.g = gi(t.g)), (t.b = gi(t.b))),
            this.spaces[e].primaries !== this.spaces[n].primaries &&
              (t.applyMatrix3(this.spaces[e].toXYZ), t.applyMatrix3(this.spaces[n].fromXYZ)),
            this.spaces[n].transfer === ln && ((t.r = vi(t.r)), (t.g = vi(t.g)), (t.b = vi(t.b))),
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
        return '' === t ? on : this.spaces[t].transfer;
      },
      getLuminanceCoefficients: function (t, e = this.workingColorSpace) {
        return t.fromArray(this.spaces[e].luminanceCoefficients);
      },
      define: function (t) {
        Object.assign(this.spaces, t);
      },
      _getMatrix: function (t, e, n) {
        return t.copy(this.spaces[e].toXYZ).multiply(this.spaces[n].fromXYZ);
      },
      _getDrawingBufferColorSpace: function (t) {
        return this.spaces[t].outputColorSpaceConfig.drawingBufferColorSpace;
      },
      _getUnpackColorSpace: function (t = this.workingColorSpace) {
        return this.spaces[t].workingColorSpaceConfig.unpackColorSpace;
      },
      fromWorkingColorSpace: function (e, n) {
        return (
          li('THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().'),
          t.workingToColorSpace(e, n)
        );
      },
      toWorkingColorSpace: function (e, n) {
        return (
          li('THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().'),
          t.colorSpaceToWorking(e, n)
        );
      },
    },
    e = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
    n = [0.2126, 0.7152, 0.0722],
    i = [0.3127, 0.329];
  return (
    t.define({
      [an]: {
        primaries: e,
        whitePoint: i,
        transfer: on,
        toXYZ: di,
        fromXYZ: pi,
        luminanceCoefficients: n,
        workingColorSpaceConfig: { unpackColorSpace: sn },
        outputColorSpaceConfig: { drawingBufferColorSpace: sn },
      },
      [sn]: {
        primaries: e,
        whitePoint: i,
        transfer: ln,
        toXYZ: di,
        fromXYZ: pi,
        luminanceCoefficients: n,
        outputColorSpaceConfig: { drawingBufferColorSpace: sn },
      },
    }),
    t
  );
}
const fi = mi();
function gi(t) {
  return t < 0.04045 ? 0.0773993808 * t : Math.pow(0.9478672986 * t + 0.0521327014, 2.4);
}
function vi(t) {
  return t < 0.0031308 ? 12.92 * t : 1.055 * Math.pow(t, 0.41666) - 0.055;
}
let yi;
class xi {
  static getDataURL(t, e = 'image/png') {
    if (/^data:/i.test(t.src)) return t.src;
    if ('undefined' == typeof HTMLCanvasElement) return t.src;
    let n;
    if (t instanceof HTMLCanvasElement) n = t;
    else {
      (void 0 === yi && (yi = si('canvas')), (yi.width = t.width), (yi.height = t.height));
      const e = yi.getContext('2d');
      (t instanceof ImageData ? e.putImageData(t, 0, 0) : e.drawImage(t, 0, 0, t.width, t.height), (n = yi));
    }
    return n.toDataURL(e);
  }
  static sRGBToLinear(t) {
    if (
      ('undefined' != typeof HTMLImageElement && t instanceof HTMLImageElement) ||
      ('undefined' != typeof HTMLCanvasElement && t instanceof HTMLCanvasElement) ||
      ('undefined' != typeof ImageBitmap && t instanceof ImageBitmap)
    ) {
      const e = si('canvas');
      ((e.width = t.width), (e.height = t.height));
      const n = e.getContext('2d');
      n.drawImage(t, 0, 0, t.width, t.height);
      const i = n.getImageData(0, 0, t.width, t.height),
        r = i.data;
      for (let t = 0; t < r.length; t++) r[t] = 255 * gi(r[t] / 255);
      return (n.putImageData(i, 0, 0), e);
    }
    if (t.data) {
      const e = t.data.slice(0);
      for (let t = 0; t < e.length; t++)
        e instanceof Uint8Array || e instanceof Uint8ClampedArray
          ? (e[t] = Math.floor(255 * gi(e[t] / 255)))
          : (e[t] = gi(e[t]));
      return { data: e, width: t.width, height: t.height };
    }
    return (
      console.warn('THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.'),
      t
    );
  }
}
let _i = 0;
class bi {
  constructor(t = null) {
    ((this.isSource = !0),
      Object.defineProperty(this, 'id', { value: _i++ }),
      (this.uuid = e()),
      (this.data = t),
      (this.dataReady = !0),
      (this.version = 0));
  }
  getSize(t) {
    const e = this.data;
    return (
      e instanceof HTMLVideoElement
        ? t.set(e.videoWidth, e.videoHeight)
        : null !== e
          ? t.set(e.width, e.height, e.depth || 0)
          : t.set(0, 0, 0),
      t
    );
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    if (!e && void 0 !== t.images[this.uuid]) return t.images[this.uuid];
    const n = { uuid: this.uuid, url: '' },
      i = this.data;
    if (null !== i) {
      let t;
      if (Array.isArray(i)) {
        t = [];
        for (let e = 0, n = i.length; e < n; e++) i[e].isDataTexture ? t.push(Si(i[e].image)) : t.push(Si(i[e]));
      } else t = Si(i);
      n.url = t;
    }
    return (e || (t.images[this.uuid] = n), n);
  }
}
function Si(t) {
  return ('undefined' != typeof HTMLImageElement && t instanceof HTMLImageElement) ||
    ('undefined' != typeof HTMLCanvasElement && t instanceof HTMLCanvasElement) ||
    ('undefined' != typeof ImageBitmap && t instanceof ImageBitmap)
    ? xi.getDataURL(t)
    : t.data
      ? { data: Array.from(t.data), width: t.width, height: t.height, type: t.data.constructor.name }
      : (console.warn('THREE.Texture: Unable to serialize Texture.'), {});
}
let Ti = 0;
const Mi = new Jn();
class wi extends $n {
  constructor(
    t = wi.DEFAULT_IMAGE,
    i = wi.DEFAULT_MAPPING,
    r = 1001,
    s = 1001,
    a = 1006,
    o = 1008,
    l = 1023,
    c = 1009,
    u = wi.DEFAULT_ANISOTROPY,
    h = ''
  ) {
    (super(),
      (this.isTexture = !0),
      Object.defineProperty(this, 'id', { value: Ti++ }),
      (this.uuid = e()),
      (this.name = ''),
      (this.source = new bi(t)),
      (this.mipmaps = []),
      (this.mapping = i),
      (this.channel = 0),
      (this.wrapS = r),
      (this.wrapT = s),
      (this.magFilter = a),
      (this.minFilter = o),
      (this.anisotropy = u),
      (this.format = l),
      (this.internalFormat = null),
      (this.type = c),
      (this.offset = new n(0, 0)),
      (this.repeat = new n(1, 1)),
      (this.center = new n(0, 0)),
      (this.rotation = 0),
      (this.matrixAutoUpdate = !0),
      (this.matrix = new ti()),
      (this.generateMipmaps = !0),
      (this.premultiplyAlpha = !1),
      (this.flipY = !0),
      (this.unpackAlignment = 4),
      (this.colorSpace = h),
      (this.userData = {}),
      (this.updateRanges = []),
      (this.version = 0),
      (this.onUpdate = null),
      (this.renderTarget = null),
      (this.isRenderTargetTexture = !1),
      (this.isArrayTexture = !!(t && t.depth && t.depth > 1)),
      (this.pmremVersion = 0));
  }
  get width() {
    return this.source.getSize(Mi).x;
  }
  get height() {
    return this.source.getSize(Mi).y;
  }
  get depth() {
    return this.source.getSize(Mi).z;
  }
  get image() {
    return this.source.data;
  }
  set image(t = null) {
    this.source.data = t;
  }
  updateMatrix() {
    this.matrix.setUvTransform(
      this.offset.x,
      this.offset.y,
      this.repeat.x,
      this.repeat.y,
      this.rotation,
      this.center.x,
      this.center.y
    );
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    return (
      (this.name = t.name),
      (this.source = t.source),
      (this.mipmaps = t.mipmaps.slice(0)),
      (this.mapping = t.mapping),
      (this.channel = t.channel),
      (this.wrapS = t.wrapS),
      (this.wrapT = t.wrapT),
      (this.magFilter = t.magFilter),
      (this.minFilter = t.minFilter),
      (this.anisotropy = t.anisotropy),
      (this.format = t.format),
      (this.internalFormat = t.internalFormat),
      (this.type = t.type),
      this.offset.copy(t.offset),
      this.repeat.copy(t.repeat),
      this.center.copy(t.center),
      (this.rotation = t.rotation),
      (this.matrixAutoUpdate = t.matrixAutoUpdate),
      this.matrix.copy(t.matrix),
      (this.generateMipmaps = t.generateMipmaps),
      (this.premultiplyAlpha = t.premultiplyAlpha),
      (this.flipY = t.flipY),
      (this.unpackAlignment = t.unpackAlignment),
      (this.colorSpace = t.colorSpace),
      (this.renderTarget = t.renderTarget),
      (this.isRenderTargetTexture = t.isRenderTargetTexture),
      (this.isArrayTexture = t.isArrayTexture),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      (this.needsUpdate = !0),
      this
    );
  }
  setValues(t) {
    for (const e in t) {
      const n = t[e];
      if (void 0 === n) {
        console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);
        continue;
      }
      const i = this[e];
      void 0 !== i
        ? (i && n && i.isVector2 && n.isVector2) ||
          (i && n && i.isVector3 && n.isVector3) ||
          (i && n && i.isMatrix3 && n.isMatrix3)
          ? i.copy(n)
          : (this[e] = n)
        : console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);
    }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    if (!e && void 0 !== t.textures[this.uuid]) return t.textures[this.uuid];
    const n = {
      metadata: { version: 4.7, type: 'Texture', generator: 'Texture.toJSON' },
      uuid: this.uuid,
      name: this.name,
      image: this.source.toJSON(t).uuid,
      mapping: this.mapping,
      channel: this.channel,
      repeat: [this.repeat.x, this.repeat.y],
      offset: [this.offset.x, this.offset.y],
      center: [this.center.x, this.center.y],
      rotation: this.rotation,
      wrap: [this.wrapS, this.wrapT],
      format: this.format,
      internalFormat: this.internalFormat,
      type: this.type,
      colorSpace: this.colorSpace,
      minFilter: this.minFilter,
      magFilter: this.magFilter,
      anisotropy: this.anisotropy,
      flipY: this.flipY,
      generateMipmaps: this.generateMipmaps,
      premultiplyAlpha: this.premultiplyAlpha,
      unpackAlignment: this.unpackAlignment,
    };
    return (Object.keys(this.userData).length > 0 && (n.userData = this.userData), e || (t.textures[this.uuid] = n), n);
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  transformUv(t) {
    if (this.mapping !== vt) return t;
    if ((t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1))
      switch (this.wrapS) {
        case Tt:
          t.x = t.x - Math.floor(t.x);
          break;
        case Mt:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case wt:
          1 === Math.abs(Math.floor(t.x) % 2) ? (t.x = Math.ceil(t.x) - t.x) : (t.x = t.x - Math.floor(t.x));
      }
    if (t.y < 0 || t.y > 1)
      switch (this.wrapT) {
        case Tt:
          t.y = t.y - Math.floor(t.y);
          break;
        case Mt:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case wt:
          1 === Math.abs(Math.floor(t.y) % 2) ? (t.y = Math.ceil(t.y) - t.y) : (t.y = t.y - Math.floor(t.y));
      }
    return (this.flipY && (t.y = 1 - t.y), t);
  }
  set needsUpdate(t) {
    !0 === t && (this.version++, (this.source.needsUpdate = !0));
  }
  set needsPMREMUpdate(t) {
    !0 === t && this.pmremVersion++;
  }
}
((wi.DEFAULT_IMAGE = null), (wi.DEFAULT_MAPPING = vt), (wi.DEFAULT_ANISOTROPY = 1));
class Ni {
  constructor(t = 0, e = 0, n = 0, i = 1) {
    ((Ni.prototype.isVector4 = !0), (this.x = t), (this.y = e), (this.z = n), (this.w = i));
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
  set(t, e, n, i) {
    return ((this.x = t), (this.y = e), (this.z = n), (this.w = i), this);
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
      n = this.y,
      i = this.z,
      r = this.w,
      s = t.elements;
    return (
      (this.x = s[0] * e + s[4] * n + s[8] * i + s[12] * r),
      (this.y = s[1] * e + s[5] * n + s[9] * i + s[13] * r),
      (this.z = s[2] * e + s[6] * n + s[10] * i + s[14] * r),
      (this.w = s[3] * e + s[7] * n + s[11] * i + s[15] * r),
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
    let e, n, i, r;
    const s = 0.01,
      a = 0.1,
      o = t.elements,
      l = o[0],
      c = o[4],
      u = o[8],
      h = o[1],
      d = o[5],
      p = o[9],
      m = o[2],
      f = o[6],
      g = o[10];
    if (Math.abs(c - h) < s && Math.abs(u - m) < s && Math.abs(p - f) < s) {
      if (Math.abs(c + h) < a && Math.abs(u + m) < a && Math.abs(p + f) < a && Math.abs(l + d + g - 3) < a)
        return (this.set(1, 0, 0, 0), this);
      e = Math.PI;
      const t = (l + 1) / 2,
        o = (d + 1) / 2,
        v = (g + 1) / 2,
        y = (c + h) / 4,
        x = (u + m) / 4,
        _ = (p + f) / 4;
      return (
        t > o && t > v
          ? t < s
            ? ((n = 0), (i = 0.707106781), (r = 0.707106781))
            : ((n = Math.sqrt(t)), (i = y / n), (r = x / n))
          : o > v
            ? o < s
              ? ((n = 0.707106781), (i = 0), (r = 0.707106781))
              : ((i = Math.sqrt(o)), (n = y / i), (r = _ / i))
            : v < s
              ? ((n = 0.707106781), (i = 0.707106781), (r = 0))
              : ((r = Math.sqrt(v)), (n = x / r), (i = _ / r)),
        this.set(n, i, r, e),
        this
      );
    }
    let v = Math.sqrt((f - p) * (f - p) + (u - m) * (u - m) + (h - c) * (h - c));
    return (
      Math.abs(v) < 0.001 && (v = 1),
      (this.x = (f - p) / v),
      (this.y = (u - m) / v),
      (this.z = (h - c) / v),
      (this.w = Math.acos((l + d + g - 1) / 2)),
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
  clamp(e, n) {
    return (
      (this.x = t(this.x, e.x, n.x)),
      (this.y = t(this.y, e.y, n.y)),
      (this.z = t(this.z, e.z, n.z)),
      (this.w = t(this.w, e.w, n.w)),
      this
    );
  }
  clampScalar(e, n) {
    return (
      (this.x = t(this.x, e, n)),
      (this.y = t(this.y, e, n)),
      (this.z = t(this.z, e, n)),
      (this.w = t(this.w, e, n)),
      this
    );
  }
  clampLength(e, n) {
    const i = this.length();
    return this.divideScalar(i || 1).multiplyScalar(t(i, e, n));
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
  lerpVectors(t, e, n) {
    return (
      (this.x = t.x + (e.x - t.x) * n),
      (this.y = t.y + (e.y - t.y) * n),
      (this.z = t.z + (e.z - t.z) * n),
      (this.w = t.w + (e.w - t.w) * n),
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
class Ai extends $n {
  constructor(t = 1, e = 1, n = {}) {
    (super(),
      (n = Object.assign(
        {
          generateMipmaps: !1,
          internalFormat: null,
          minFilter: It,
          depthBuffer: !0,
          stencilBuffer: !1,
          resolveDepthBuffer: !0,
          resolveStencilBuffer: !0,
          depthTexture: null,
          samples: 0,
          count: 1,
          depth: 1,
          multiview: !1,
        },
        n
      )),
      (this.isRenderTarget = !0),
      (this.width = t),
      (this.height = e),
      (this.depth = n.depth),
      (this.scissor = new Ni(0, 0, t, e)),
      (this.scissorTest = !1),
      (this.viewport = new Ni(0, 0, t, e)));
    const i = { width: t, height: e, depth: n.depth },
      r = new wi(i);
    this.textures = [];
    const s = n.count;
    for (let t = 0; t < s; t++)
      ((this.textures[t] = r.clone()),
        (this.textures[t].isRenderTargetTexture = !0),
        (this.textures[t].renderTarget = this));
    (this._setTextureOptions(n),
      (this.depthBuffer = n.depthBuffer),
      (this.stencilBuffer = n.stencilBuffer),
      (this.resolveDepthBuffer = n.resolveDepthBuffer),
      (this.resolveStencilBuffer = n.resolveStencilBuffer),
      (this._depthTexture = null),
      (this.depthTexture = n.depthTexture),
      (this.samples = n.samples),
      (this.multiview = n.multiview));
  }
  _setTextureOptions(t = {}) {
    const e = { minFilter: It, generateMipmaps: !1, flipY: !1, internalFormat: null };
    (void 0 !== t.mapping && (e.mapping = t.mapping),
      void 0 !== t.wrapS && (e.wrapS = t.wrapS),
      void 0 !== t.wrapT && (e.wrapT = t.wrapT),
      void 0 !== t.wrapR && (e.wrapR = t.wrapR),
      void 0 !== t.magFilter && (e.magFilter = t.magFilter),
      void 0 !== t.minFilter && (e.minFilter = t.minFilter),
      void 0 !== t.format && (e.format = t.format),
      void 0 !== t.type && (e.type = t.type),
      void 0 !== t.anisotropy && (e.anisotropy = t.anisotropy),
      void 0 !== t.colorSpace && (e.colorSpace = t.colorSpace),
      void 0 !== t.flipY && (e.flipY = t.flipY),
      void 0 !== t.generateMipmaps && (e.generateMipmaps = t.generateMipmaps),
      void 0 !== t.internalFormat && (e.internalFormat = t.internalFormat));
    for (let t = 0; t < this.textures.length; t++) {
      this.textures[t].setValues(e);
    }
  }
  get texture() {
    return this.textures[0];
  }
  set texture(t) {
    this.textures[0] = t;
  }
  set depthTexture(t) {
    (null !== this._depthTexture && (this._depthTexture.renderTarget = null),
      null !== t && (t.renderTarget = this),
      (this._depthTexture = t));
  }
  get depthTexture() {
    return this._depthTexture;
  }
  setSize(t, e, n = 1) {
    if (this.width !== t || this.height !== e || this.depth !== n) {
      ((this.width = t), (this.height = e), (this.depth = n));
      for (let i = 0, r = this.textures.length; i < r; i++)
        ((this.textures[i].image.width = t),
          (this.textures[i].image.height = e),
          (this.textures[i].image.depth = n),
          (this.textures[i].isArrayTexture = this.textures[i].image.depth > 1));
      this.dispose();
    }
    (this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e));
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.width = t.width),
      (this.height = t.height),
      (this.depth = t.depth),
      this.scissor.copy(t.scissor),
      (this.scissorTest = t.scissorTest),
      this.viewport.copy(t.viewport),
      (this.textures.length = 0));
    for (let e = 0, n = t.textures.length; e < n; e++) {
      ((this.textures[e] = t.textures[e].clone()),
        (this.textures[e].isRenderTargetTexture = !0),
        (this.textures[e].renderTarget = this));
      const n = Object.assign({}, t.textures[e].image);
      this.textures[e].source = new bi(n);
    }
    return (
      (this.depthBuffer = t.depthBuffer),
      (this.stencilBuffer = t.stencilBuffer),
      (this.resolveDepthBuffer = t.resolveDepthBuffer),
      (this.resolveStencilBuffer = t.resolveStencilBuffer),
      null !== t.depthTexture && (this.depthTexture = t.depthTexture.clone()),
      (this.samples = t.samples),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
}
class Ci extends Ai {
  constructor(t = 1, e = 1, n = {}) {
    (super(t, e, n), (this.isWebGLRenderTarget = !0));
  }
}
class Ei extends wi {
  constructor(t = null, e = 1, n = 1, i = 1) {
    (super(null),
      (this.isDataArrayTexture = !0),
      (this.image = { data: t, width: e, height: n, depth: i }),
      (this.magFilter = Nt),
      (this.minFilter = Nt),
      (this.wrapR = Mt),
      (this.generateMipmaps = !1),
      (this.flipY = !1),
      (this.unpackAlignment = 1),
      (this.layerUpdates = new Set()));
  }
  addLayerUpdate(t) {
    this.layerUpdates.add(t);
  }
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}
class Pi {
  constructor(t = new Jn(1 / 0, 1 / 0, 1 / 0), e = new Jn(-1 / 0, -1 / 0, -1 / 0)) {
    ((this.isBox3 = !0), (this.min = t), (this.max = e));
  }
  set(t, e) {
    return (this.min.copy(t), this.max.copy(e), this);
  }
  setFromArray(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e += 3) this.expandByPoint(Ri.fromArray(t, e));
    return this;
  }
  setFromBufferAttribute(t) {
    this.makeEmpty();
    for (let e = 0, n = t.count; e < n; e++) this.expandByPoint(Ri.fromBufferAttribute(t, e));
    return this;
  }
  setFromPoints(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e++) this.expandByPoint(t[e]);
    return this;
  }
  setFromCenterAndSize(t, e) {
    const n = Ri.copy(e).multiplyScalar(0.5);
    return (this.min.copy(t).sub(n), this.max.copy(t).add(n), this);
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
    const n = t.geometry;
    if (void 0 !== n) {
      const i = n.getAttribute('position');
      if (!0 === e && void 0 !== i && !0 !== t.isInstancedMesh)
        for (let e = 0, n = i.count; e < n; e++)
          (!0 === t.isMesh ? t.getVertexPosition(e, Ri) : Ri.fromBufferAttribute(i, e),
            Ri.applyMatrix4(t.matrixWorld),
            this.expandByPoint(Ri));
      else
        (void 0 !== t.boundingBox
          ? (null === t.boundingBox && t.computeBoundingBox(), Li.copy(t.boundingBox))
          : (null === n.boundingBox && n.computeBoundingBox(), Li.copy(n.boundingBox)),
          Li.applyMatrix4(t.matrixWorld),
          this.union(Li));
    }
    const i = t.children;
    for (let t = 0, n = i.length; t < n; t++) this.expandByObject(i[t], e);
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
    return (this.clampPoint(t.center, Ri), Ri.distanceToSquared(t.center) <= t.radius * t.radius);
  }
  intersectsPlane(t) {
    let e, n;
    return (
      t.normal.x > 0
        ? ((e = t.normal.x * this.min.x), (n = t.normal.x * this.max.x))
        : ((e = t.normal.x * this.max.x), (n = t.normal.x * this.min.x)),
      t.normal.y > 0
        ? ((e += t.normal.y * this.min.y), (n += t.normal.y * this.max.y))
        : ((e += t.normal.y * this.max.y), (n += t.normal.y * this.min.y)),
      t.normal.z > 0
        ? ((e += t.normal.z * this.min.z), (n += t.normal.z * this.max.z))
        : ((e += t.normal.z * this.max.z), (n += t.normal.z * this.min.z)),
      e <= -t.constant && n >= -t.constant
    );
  }
  intersectsTriangle(t) {
    if (this.isEmpty()) return !1;
    (this.getCenter(ki),
      Bi.subVectors(this.max, ki),
      Di.subVectors(t.a, ki),
      Oi.subVectors(t.b, ki),
      Ui.subVectors(t.c, ki),
      zi.subVectors(Oi, Di),
      Vi.subVectors(Ui, Oi),
      Fi.subVectors(Di, Ui));
    let e = [
      0,
      -zi.z,
      zi.y,
      0,
      -Vi.z,
      Vi.y,
      0,
      -Fi.z,
      Fi.y,
      zi.z,
      0,
      -zi.x,
      Vi.z,
      0,
      -Vi.x,
      Fi.z,
      0,
      -Fi.x,
      -zi.y,
      zi.x,
      0,
      -Vi.y,
      Vi.x,
      0,
      -Fi.y,
      Fi.x,
      0,
    ];
    return (
      !!Wi(e, Di, Oi, Ui, Bi) &&
      ((e = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
      !!Wi(e, Di, Oi, Ui, Bi) && (Hi.crossVectors(zi, Vi), (e = [Hi.x, Hi.y, Hi.z]), Wi(e, Di, Oi, Ui, Bi)))
    );
  }
  clampPoint(t, e) {
    return e.copy(t).clamp(this.min, this.max);
  }
  distanceToPoint(t) {
    return this.clampPoint(t, Ri).distanceTo(t);
  }
  getBoundingSphere(t) {
    return (
      this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), (t.radius = 0.5 * this.getSize(Ri).length())),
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
        (Ii[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t),
        Ii[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t),
        Ii[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t),
        Ii[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t),
        Ii[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t),
        Ii[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t),
        Ii[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t),
        Ii[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t),
        this.setFromPoints(Ii)),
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
const Ii = [new Jn(), new Jn(), new Jn(), new Jn(), new Jn(), new Jn(), new Jn(), new Jn()],
  Ri = new Jn(),
  Li = new Pi(),
  Di = new Jn(),
  Oi = new Jn(),
  Ui = new Jn(),
  zi = new Jn(),
  Vi = new Jn(),
  Fi = new Jn(),
  ki = new Jn(),
  Bi = new Jn(),
  Hi = new Jn(),
  Gi = new Jn();
function Wi(t, e, n, i, r) {
  for (let s = 0, a = t.length - 3; s <= a; s += 3) {
    Gi.fromArray(t, s);
    const a = r.x * Math.abs(Gi.x) + r.y * Math.abs(Gi.y) + r.z * Math.abs(Gi.z),
      o = e.dot(Gi),
      l = n.dot(Gi),
      c = i.dot(Gi);
    if (Math.max(-Math.max(o, l, c), Math.min(o, l, c)) > a) return !1;
  }
  return !0;
}
const ji = new Pi(),
  qi = new Jn(),
  Xi = new Jn();
class Yi {
  constructor(t = new Jn(), e = -1) {
    ((this.isSphere = !0), (this.center = t), (this.radius = e));
  }
  set(t, e) {
    return (this.center.copy(t), (this.radius = e), this);
  }
  setFromPoints(t, e) {
    const n = this.center;
    void 0 !== e ? n.copy(e) : ji.setFromPoints(t).getCenter(n);
    let i = 0;
    for (let e = 0, r = t.length; e < r; e++) i = Math.max(i, n.distanceToSquared(t[e]));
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
    const n = this.center.distanceToSquared(t);
    return (
      e.copy(t),
      n > this.radius * this.radius && (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)),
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
    qi.subVectors(t, this.center);
    const e = qi.lengthSq();
    if (e > this.radius * this.radius) {
      const t = Math.sqrt(e),
        n = 0.5 * (t - this.radius);
      (this.center.addScaledVector(qi, n / t), (this.radius += n));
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
            : (Xi.subVectors(t.center, this.center).setLength(t.radius),
              this.expandByPoint(qi.copy(t.center).add(Xi)),
              this.expandByPoint(qi.copy(t.center).sub(Xi))),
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
const $i = new Jn(),
  Zi = new Jn(),
  Ji = new Jn(),
  Ki = new Jn(),
  Qi = new Jn(),
  tr = new Jn(),
  er = new Jn();
class nr {
  constructor(t = new Jn(), e = new Jn(0, 0, -1)) {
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
    return (this.origin.copy(this.at(t, $i)), this);
  }
  closestPointToPoint(t, e) {
    e.subVectors(t, this.origin);
    const n = e.dot(this.direction);
    return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
  }
  distanceToPoint(t) {
    return Math.sqrt(this.distanceSqToPoint(t));
  }
  distanceSqToPoint(t) {
    const e = $i.subVectors(t, this.origin).dot(this.direction);
    return e < 0
      ? this.origin.distanceToSquared(t)
      : ($i.copy(this.origin).addScaledVector(this.direction, e), $i.distanceToSquared(t));
  }
  distanceSqToSegment(t, e, n, i) {
    (Zi.copy(t).add(e).multiplyScalar(0.5), Ji.copy(e).sub(t).normalize(), Ki.copy(this.origin).sub(Zi));
    const r = 0.5 * t.distanceTo(e),
      s = -this.direction.dot(Ji),
      a = Ki.dot(this.direction),
      o = -Ki.dot(Ji),
      l = Ki.lengthSq(),
      c = Math.abs(1 - s * s);
    let u, h, d, p;
    if (c > 0)
      if (((u = s * o - a), (h = s * a - o), (p = r * c), u >= 0))
        if (h >= -p)
          if (h <= p) {
            const t = 1 / c;
            ((u *= t), (h *= t), (d = u * (u + s * h + 2 * a) + h * (s * u + h + 2 * o) + l));
          } else ((h = r), (u = Math.max(0, -(s * h + a))), (d = -u * u + h * (h + 2 * o) + l));
        else ((h = -r), (u = Math.max(0, -(s * h + a))), (d = -u * u + h * (h + 2 * o) + l));
      else
        h <= -p
          ? ((u = Math.max(0, -(-s * r + a))),
            (h = u > 0 ? -r : Math.min(Math.max(-r, -o), r)),
            (d = -u * u + h * (h + 2 * o) + l))
          : h <= p
            ? ((u = 0), (h = Math.min(Math.max(-r, -o), r)), (d = h * (h + 2 * o) + l))
            : ((u = Math.max(0, -(s * r + a))),
              (h = u > 0 ? r : Math.min(Math.max(-r, -o), r)),
              (d = -u * u + h * (h + 2 * o) + l));
    else ((h = s > 0 ? -r : r), (u = Math.max(0, -(s * h + a))), (d = -u * u + h * (h + 2 * o) + l));
    return (n && n.copy(this.origin).addScaledVector(this.direction, u), i && i.copy(Zi).addScaledVector(Ji, h), d);
  }
  intersectSphere(t, e) {
    $i.subVectors(t.center, this.origin);
    const n = $i.dot(this.direction),
      i = $i.dot($i) - n * n,
      r = t.radius * t.radius;
    if (i > r) return null;
    const s = Math.sqrt(r - i),
      a = n - s,
      o = n + s;
    return o < 0 ? null : a < 0 ? this.at(o, e) : this.at(a, e);
  }
  intersectsSphere(t) {
    return !(t.radius < 0) && this.distanceSqToPoint(t.center) <= t.radius * t.radius;
  }
  distanceToPlane(t) {
    const e = t.normal.dot(this.direction);
    if (0 === e) return 0 === t.distanceToPoint(this.origin) ? 0 : null;
    const n = -(this.origin.dot(t.normal) + t.constant) / e;
    return n >= 0 ? n : null;
  }
  intersectPlane(t, e) {
    const n = this.distanceToPlane(t);
    return null === n ? null : this.at(n, e);
  }
  intersectsPlane(t) {
    const e = t.distanceToPoint(this.origin);
    if (0 === e) return !0;
    return t.normal.dot(this.direction) * e < 0;
  }
  intersectBox(t, e) {
    let n, i, r, s, a, o;
    const l = 1 / this.direction.x,
      c = 1 / this.direction.y,
      u = 1 / this.direction.z,
      h = this.origin;
    return (
      l >= 0
        ? ((n = (t.min.x - h.x) * l), (i = (t.max.x - h.x) * l))
        : ((n = (t.max.x - h.x) * l), (i = (t.min.x - h.x) * l)),
      c >= 0
        ? ((r = (t.min.y - h.y) * c), (s = (t.max.y - h.y) * c))
        : ((r = (t.max.y - h.y) * c), (s = (t.min.y - h.y) * c)),
      n > s || r > i
        ? null
        : ((r > n || isNaN(n)) && (n = r),
          (s < i || isNaN(i)) && (i = s),
          u >= 0
            ? ((a = (t.min.z - h.z) * u), (o = (t.max.z - h.z) * u))
            : ((a = (t.max.z - h.z) * u), (o = (t.min.z - h.z) * u)),
          n > o || a > i
            ? null
            : ((a > n || n != n) && (n = a), (o < i || i != i) && (i = o), i < 0 ? null : this.at(n >= 0 ? n : i, e)))
    );
  }
  intersectsBox(t) {
    return null !== this.intersectBox(t, $i);
  }
  intersectTriangle(t, e, n, i, r) {
    (Qi.subVectors(e, t), tr.subVectors(n, t), er.crossVectors(Qi, tr));
    let s,
      a = this.direction.dot(er);
    if (a > 0) {
      if (i) return null;
      s = 1;
    } else {
      if (!(a < 0)) return null;
      ((s = -1), (a = -a));
    }
    Ki.subVectors(this.origin, t);
    const o = s * this.direction.dot(tr.crossVectors(Ki, tr));
    if (o < 0) return null;
    const l = s * this.direction.dot(Qi.cross(Ki));
    if (l < 0) return null;
    if (o + l > a) return null;
    const c = -s * Ki.dot(er);
    return c < 0 ? null : this.at(c / a, r);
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
class ir {
  constructor(t, e, n, i, r, s, a, o, l, c, u, h, d, p, m, f) {
    ((ir.prototype.isMatrix4 = !0),
      (this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      void 0 !== t && this.set(t, e, n, i, r, s, a, o, l, c, u, h, d, p, m, f));
  }
  set(t, e, n, i, r, s, a, o, l, c, u, h, d, p, m, f) {
    const g = this.elements;
    return (
      (g[0] = t),
      (g[4] = e),
      (g[8] = n),
      (g[12] = i),
      (g[1] = r),
      (g[5] = s),
      (g[9] = a),
      (g[13] = o),
      (g[2] = l),
      (g[6] = c),
      (g[10] = u),
      (g[14] = h),
      (g[3] = d),
      (g[7] = p),
      (g[11] = m),
      (g[15] = f),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  clone() {
    return new ir().fromArray(this.elements);
  }
  copy(t) {
    const e = this.elements,
      n = t.elements;
    return (
      (e[0] = n[0]),
      (e[1] = n[1]),
      (e[2] = n[2]),
      (e[3] = n[3]),
      (e[4] = n[4]),
      (e[5] = n[5]),
      (e[6] = n[6]),
      (e[7] = n[7]),
      (e[8] = n[8]),
      (e[9] = n[9]),
      (e[10] = n[10]),
      (e[11] = n[11]),
      (e[12] = n[12]),
      (e[13] = n[13]),
      (e[14] = n[14]),
      (e[15] = n[15]),
      this
    );
  }
  copyPosition(t) {
    const e = this.elements,
      n = t.elements;
    return ((e[12] = n[12]), (e[13] = n[13]), (e[14] = n[14]), this);
  }
  setFromMatrix3(t) {
    const e = t.elements;
    return (this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this);
  }
  extractBasis(t, e, n) {
    return (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
  }
  makeBasis(t, e, n) {
    return (this.set(t.x, e.x, n.x, 0, t.y, e.y, n.y, 0, t.z, e.z, n.z, 0, 0, 0, 0, 1), this);
  }
  extractRotation(t) {
    const e = this.elements,
      n = t.elements,
      i = 1 / rr.setFromMatrixColumn(t, 0).length(),
      r = 1 / rr.setFromMatrixColumn(t, 1).length(),
      s = 1 / rr.setFromMatrixColumn(t, 2).length();
    return (
      (e[0] = n[0] * i),
      (e[1] = n[1] * i),
      (e[2] = n[2] * i),
      (e[3] = 0),
      (e[4] = n[4] * r),
      (e[5] = n[5] * r),
      (e[6] = n[6] * r),
      (e[7] = 0),
      (e[8] = n[8] * s),
      (e[9] = n[9] * s),
      (e[10] = n[10] * s),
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
      n = t.x,
      i = t.y,
      r = t.z,
      s = Math.cos(n),
      a = Math.sin(n),
      o = Math.cos(i),
      l = Math.sin(i),
      c = Math.cos(r),
      u = Math.sin(r);
    if ('XYZ' === t.order) {
      const t = s * c,
        n = s * u,
        i = a * c,
        r = a * u;
      ((e[0] = o * c),
        (e[4] = -o * u),
        (e[8] = l),
        (e[1] = n + i * l),
        (e[5] = t - r * l),
        (e[9] = -a * o),
        (e[2] = r - t * l),
        (e[6] = i + n * l),
        (e[10] = s * o));
    } else if ('YXZ' === t.order) {
      const t = o * c,
        n = o * u,
        i = l * c,
        r = l * u;
      ((e[0] = t + r * a),
        (e[4] = i * a - n),
        (e[8] = s * l),
        (e[1] = s * u),
        (e[5] = s * c),
        (e[9] = -a),
        (e[2] = n * a - i),
        (e[6] = r + t * a),
        (e[10] = s * o));
    } else if ('ZXY' === t.order) {
      const t = o * c,
        n = o * u,
        i = l * c,
        r = l * u;
      ((e[0] = t - r * a),
        (e[4] = -s * u),
        (e[8] = i + n * a),
        (e[1] = n + i * a),
        (e[5] = s * c),
        (e[9] = r - t * a),
        (e[2] = -s * l),
        (e[6] = a),
        (e[10] = s * o));
    } else if ('ZYX' === t.order) {
      const t = s * c,
        n = s * u,
        i = a * c,
        r = a * u;
      ((e[0] = o * c),
        (e[4] = i * l - n),
        (e[8] = t * l + r),
        (e[1] = o * u),
        (e[5] = r * l + t),
        (e[9] = n * l - i),
        (e[2] = -l),
        (e[6] = a * o),
        (e[10] = s * o));
    } else if ('YZX' === t.order) {
      const t = s * o,
        n = s * l,
        i = a * o,
        r = a * l;
      ((e[0] = o * c),
        (e[4] = r - t * u),
        (e[8] = i * u + n),
        (e[1] = u),
        (e[5] = s * c),
        (e[9] = -a * c),
        (e[2] = -l * c),
        (e[6] = n * u + i),
        (e[10] = t - r * u));
    } else if ('XZY' === t.order) {
      const t = s * o,
        n = s * l,
        i = a * o,
        r = a * l;
      ((e[0] = o * c),
        (e[4] = -u),
        (e[8] = l * c),
        (e[1] = t * u + r),
        (e[5] = s * c),
        (e[9] = n * u - i),
        (e[2] = i * u - n),
        (e[6] = a * c),
        (e[10] = r * u + t));
    }
    return ((e[3] = 0), (e[7] = 0), (e[11] = 0), (e[12] = 0), (e[13] = 0), (e[14] = 0), (e[15] = 1), this);
  }
  makeRotationFromQuaternion(t) {
    return this.compose(ar, t, or);
  }
  lookAt(t, e, n) {
    const i = this.elements;
    return (
      ur.subVectors(t, e),
      0 === ur.lengthSq() && (ur.z = 1),
      ur.normalize(),
      lr.crossVectors(n, ur),
      0 === lr.lengthSq() &&
        (1 === Math.abs(n.z) ? (ur.x += 1e-4) : (ur.z += 1e-4), ur.normalize(), lr.crossVectors(n, ur)),
      lr.normalize(),
      cr.crossVectors(ur, lr),
      (i[0] = lr.x),
      (i[4] = cr.x),
      (i[8] = ur.x),
      (i[1] = lr.y),
      (i[5] = cr.y),
      (i[9] = ur.y),
      (i[2] = lr.z),
      (i[6] = cr.z),
      (i[10] = ur.z),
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
    const n = t.elements,
      i = e.elements,
      r = this.elements,
      s = n[0],
      a = n[4],
      o = n[8],
      l = n[12],
      c = n[1],
      u = n[5],
      h = n[9],
      d = n[13],
      p = n[2],
      m = n[6],
      f = n[10],
      g = n[14],
      v = n[3],
      y = n[7],
      x = n[11],
      _ = n[15],
      b = i[0],
      S = i[4],
      T = i[8],
      M = i[12],
      w = i[1],
      N = i[5],
      A = i[9],
      C = i[13],
      E = i[2],
      P = i[6],
      I = i[10],
      R = i[14],
      L = i[3],
      D = i[7],
      O = i[11],
      U = i[15];
    return (
      (r[0] = s * b + a * w + o * E + l * L),
      (r[4] = s * S + a * N + o * P + l * D),
      (r[8] = s * T + a * A + o * I + l * O),
      (r[12] = s * M + a * C + o * R + l * U),
      (r[1] = c * b + u * w + h * E + d * L),
      (r[5] = c * S + u * N + h * P + d * D),
      (r[9] = c * T + u * A + h * I + d * O),
      (r[13] = c * M + u * C + h * R + d * U),
      (r[2] = p * b + m * w + f * E + g * L),
      (r[6] = p * S + m * N + f * P + g * D),
      (r[10] = p * T + m * A + f * I + g * O),
      (r[14] = p * M + m * C + f * R + g * U),
      (r[3] = v * b + y * w + x * E + _ * L),
      (r[7] = v * S + y * N + x * P + _ * D),
      (r[11] = v * T + y * A + x * I + _ * O),
      (r[15] = v * M + y * C + x * R + _ * U),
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
      n = t[4],
      i = t[8],
      r = t[12],
      s = t[1],
      a = t[5],
      o = t[9],
      l = t[13],
      c = t[2],
      u = t[6],
      h = t[10],
      d = t[14];
    return (
      t[3] * (+r * o * u - i * l * u - r * a * h + n * l * h + i * a * d - n * o * d) +
      t[7] * (+e * o * d - e * l * h + r * s * h - i * s * d + i * l * c - r * o * c) +
      t[11] * (+e * l * u - e * a * d - r * s * u + n * s * d + r * a * c - n * l * c) +
      t[15] * (-i * a * c - e * o * u + e * a * h + i * s * u - n * s * h + n * o * c)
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
  setPosition(t, e, n) {
    const i = this.elements;
    return (
      t.isVector3 ? ((i[12] = t.x), (i[13] = t.y), (i[14] = t.z)) : ((i[12] = t), (i[13] = e), (i[14] = n)),
      this
    );
  }
  invert() {
    const t = this.elements,
      e = t[0],
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      c = t[8],
      u = t[9],
      h = t[10],
      d = t[11],
      p = t[12],
      m = t[13],
      f = t[14],
      g = t[15],
      v = u * f * l - m * h * l + m * o * d - a * f * d - u * o * g + a * h * g,
      y = p * h * l - c * f * l - p * o * d + s * f * d + c * o * g - s * h * g,
      x = c * m * l - p * u * l + p * a * d - s * m * d - c * a * g + s * u * g,
      _ = p * u * o - c * m * o - p * a * h + s * m * h + c * a * f - s * u * f,
      b = e * v + n * y + i * x + r * _;
    if (0 === b) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const S = 1 / b;
    return (
      (t[0] = v * S),
      (t[1] = (m * h * r - u * f * r - m * i * d + n * f * d + u * i * g - n * h * g) * S),
      (t[2] = (a * f * r - m * o * r + m * i * l - n * f * l - a * i * g + n * o * g) * S),
      (t[3] = (u * o * r - a * h * r - u * i * l + n * h * l + a * i * d - n * o * d) * S),
      (t[4] = y * S),
      (t[5] = (c * f * r - p * h * r + p * i * d - e * f * d - c * i * g + e * h * g) * S),
      (t[6] = (p * o * r - s * f * r - p * i * l + e * f * l + s * i * g - e * o * g) * S),
      (t[7] = (s * h * r - c * o * r + c * i * l - e * h * l - s * i * d + e * o * d) * S),
      (t[8] = x * S),
      (t[9] = (p * u * r - c * m * r - p * n * d + e * m * d + c * n * g - e * u * g) * S),
      (t[10] = (s * m * r - p * a * r + p * n * l - e * m * l - s * n * g + e * a * g) * S),
      (t[11] = (c * a * r - s * u * r - c * n * l + e * u * l + s * n * d - e * a * d) * S),
      (t[12] = _ * S),
      (t[13] = (c * m * i - p * u * i + p * n * h - e * m * h - c * n * f + e * u * f) * S),
      (t[14] = (p * a * i - s * m * i - p * n * o + e * m * o + s * n * f - e * a * f) * S),
      (t[15] = (s * u * i - c * a * i + c * n * o - e * u * o - s * n * h + e * a * h) * S),
      this
    );
  }
  scale(t) {
    const e = this.elements,
      n = t.x,
      i = t.y,
      r = t.z;
    return (
      (e[0] *= n),
      (e[4] *= i),
      (e[8] *= r),
      (e[1] *= n),
      (e[5] *= i),
      (e[9] *= r),
      (e[2] *= n),
      (e[6] *= i),
      (e[10] *= r),
      (e[3] *= n),
      (e[7] *= i),
      (e[11] *= r),
      this
    );
  }
  getMaxScaleOnAxis() {
    const t = this.elements,
      e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
      n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
      i = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
    return Math.sqrt(Math.max(e, n, i));
  }
  makeTranslation(t, e, n) {
    return (
      t.isVector3
        ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1)
        : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, n, 0, 0, 0, 1),
      this
    );
  }
  makeRotationX(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(1, 0, 0, 0, 0, e, -n, 0, 0, n, e, 0, 0, 0, 0, 1), this);
  }
  makeRotationY(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, 0, n, 0, 0, 1, 0, 0, -n, 0, e, 0, 0, 0, 0, 1), this);
  }
  makeRotationZ(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, -n, 0, 0, n, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  makeRotationAxis(t, e) {
    const n = Math.cos(e),
      i = Math.sin(e),
      r = 1 - n,
      s = t.x,
      a = t.y,
      o = t.z,
      l = r * s,
      c = r * a;
    return (
      this.set(
        l * s + n,
        l * a - i * o,
        l * o + i * a,
        0,
        l * a + i * o,
        c * a + n,
        c * o - i * s,
        0,
        l * o - i * a,
        c * o + i * s,
        r * o * o + n,
        0,
        0,
        0,
        0,
        1
      ),
      this
    );
  }
  makeScale(t, e, n) {
    return (this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this);
  }
  makeShear(t, e, n, i, r, s) {
    return (this.set(1, n, r, 0, t, 1, s, 0, e, i, 1, 0, 0, 0, 0, 1), this);
  }
  compose(t, e, n) {
    const i = this.elements,
      r = e._x,
      s = e._y,
      a = e._z,
      o = e._w,
      l = r + r,
      c = s + s,
      u = a + a,
      h = r * l,
      d = r * c,
      p = r * u,
      m = s * c,
      f = s * u,
      g = a * u,
      v = o * l,
      y = o * c,
      x = o * u,
      _ = n.x,
      b = n.y,
      S = n.z;
    return (
      (i[0] = (1 - (m + g)) * _),
      (i[1] = (d + x) * _),
      (i[2] = (p - y) * _),
      (i[3] = 0),
      (i[4] = (d - x) * b),
      (i[5] = (1 - (h + g)) * b),
      (i[6] = (f + v) * b),
      (i[7] = 0),
      (i[8] = (p + y) * S),
      (i[9] = (f - v) * S),
      (i[10] = (1 - (h + m)) * S),
      (i[11] = 0),
      (i[12] = t.x),
      (i[13] = t.y),
      (i[14] = t.z),
      (i[15] = 1),
      this
    );
  }
  decompose(t, e, n) {
    const i = this.elements;
    let r = rr.set(i[0], i[1], i[2]).length();
    const s = rr.set(i[4], i[5], i[6]).length(),
      a = rr.set(i[8], i[9], i[10]).length();
    (this.determinant() < 0 && (r = -r), (t.x = i[12]), (t.y = i[13]), (t.z = i[14]), sr.copy(this));
    const o = 1 / r,
      l = 1 / s,
      c = 1 / a;
    return (
      (sr.elements[0] *= o),
      (sr.elements[1] *= o),
      (sr.elements[2] *= o),
      (sr.elements[4] *= l),
      (sr.elements[5] *= l),
      (sr.elements[6] *= l),
      (sr.elements[8] *= c),
      (sr.elements[9] *= c),
      (sr.elements[10] *= c),
      e.setFromRotationMatrix(sr),
      (n.x = r),
      (n.y = s),
      (n.z = a),
      this
    );
  }
  makePerspective(t, e, n, i, r, s, a = 2e3) {
    const o = this.elements,
      l = (2 * r) / (e - t),
      c = (2 * r) / (n - i),
      u = (e + t) / (e - t),
      h = (n + i) / (n - i);
    let d, p;
    if (a === Wn) ((d = -(s + r) / (s - r)), (p = (-2 * s * r) / (s - r)));
    else {
      if (a !== jn) throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + a);
      ((d = -s / (s - r)), (p = (-s * r) / (s - r)));
    }
    return (
      (o[0] = l),
      (o[4] = 0),
      (o[8] = u),
      (o[12] = 0),
      (o[1] = 0),
      (o[5] = c),
      (o[9] = h),
      (o[13] = 0),
      (o[2] = 0),
      (o[6] = 0),
      (o[10] = d),
      (o[14] = p),
      (o[3] = 0),
      (o[7] = 0),
      (o[11] = -1),
      (o[15] = 0),
      this
    );
  }
  makeOrthographic(t, e, n, i, r, s, a = 2e3) {
    const o = this.elements,
      l = 1 / (e - t),
      c = 1 / (n - i),
      u = 1 / (s - r),
      h = (e + t) * l,
      d = (n + i) * c;
    let p, m;
    if (a === Wn) ((p = (s + r) * u), (m = -2 * u));
    else {
      if (a !== jn) throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + a);
      ((p = r * u), (m = -1 * u));
    }
    return (
      (o[0] = 2 * l),
      (o[4] = 0),
      (o[8] = 0),
      (o[12] = -h),
      (o[1] = 0),
      (o[5] = 2 * c),
      (o[9] = 0),
      (o[13] = -d),
      (o[2] = 0),
      (o[6] = 0),
      (o[10] = m),
      (o[14] = -p),
      (o[3] = 0),
      (o[7] = 0),
      (o[11] = 0),
      (o[15] = 1),
      this
    );
  }
  equals(t) {
    const e = this.elements,
      n = t.elements;
    for (let t = 0; t < 16; t++) if (e[t] !== n[t]) return !1;
    return !0;
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 16; n++) this.elements[n] = t[n + e];
    return this;
  }
  toArray(t = [], e = 0) {
    const n = this.elements;
    return (
      (t[e] = n[0]),
      (t[e + 1] = n[1]),
      (t[e + 2] = n[2]),
      (t[e + 3] = n[3]),
      (t[e + 4] = n[4]),
      (t[e + 5] = n[5]),
      (t[e + 6] = n[6]),
      (t[e + 7] = n[7]),
      (t[e + 8] = n[8]),
      (t[e + 9] = n[9]),
      (t[e + 10] = n[10]),
      (t[e + 11] = n[11]),
      (t[e + 12] = n[12]),
      (t[e + 13] = n[13]),
      (t[e + 14] = n[14]),
      (t[e + 15] = n[15]),
      t
    );
  }
}
const rr = new Jn(),
  sr = new ir(),
  ar = new Jn(0, 0, 0),
  or = new Jn(1, 1, 1),
  lr = new Jn(),
  cr = new Jn(),
  ur = new Jn(),
  hr = new ir(),
  dr = new Zn();
class pr {
  constructor(t = 0, e = 0, n = 0, i = pr.DEFAULT_ORDER) {
    ((this.isEuler = !0), (this._x = t), (this._y = e), (this._z = n), (this._order = i));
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
  get order() {
    return this._order;
  }
  set order(t) {
    ((this._order = t), this._onChangeCallback());
  }
  set(t, e, n, i = this._order) {
    return ((this._x = t), (this._y = e), (this._z = n), (this._order = i), this._onChangeCallback(), this);
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._order);
  }
  copy(t) {
    return (
      (this._x = t._x),
      (this._y = t._y),
      (this._z = t._z),
      (this._order = t._order),
      this._onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(e, n = this._order, i = !0) {
    const r = e.elements,
      s = r[0],
      a = r[4],
      o = r[8],
      l = r[1],
      c = r[5],
      u = r[9],
      h = r[2],
      d = r[6],
      p = r[10];
    switch (n) {
      case 'XYZ':
        ((this._y = Math.asin(t(o, -1, 1))),
          Math.abs(o) < 0.9999999
            ? ((this._x = Math.atan2(-u, p)), (this._z = Math.atan2(-a, s)))
            : ((this._x = Math.atan2(d, c)), (this._z = 0)));
        break;
      case 'YXZ':
        ((this._x = Math.asin(-t(u, -1, 1))),
          Math.abs(u) < 0.9999999
            ? ((this._y = Math.atan2(o, p)), (this._z = Math.atan2(l, c)))
            : ((this._y = Math.atan2(-h, s)), (this._z = 0)));
        break;
      case 'ZXY':
        ((this._x = Math.asin(t(d, -1, 1))),
          Math.abs(d) < 0.9999999
            ? ((this._y = Math.atan2(-h, p)), (this._z = Math.atan2(-a, c)))
            : ((this._y = 0), (this._z = Math.atan2(l, s))));
        break;
      case 'ZYX':
        ((this._y = Math.asin(-t(h, -1, 1))),
          Math.abs(h) < 0.9999999
            ? ((this._x = Math.atan2(d, p)), (this._z = Math.atan2(l, s)))
            : ((this._x = 0), (this._z = Math.atan2(-a, c))));
        break;
      case 'YZX':
        ((this._z = Math.asin(t(l, -1, 1))),
          Math.abs(l) < 0.9999999
            ? ((this._x = Math.atan2(-u, c)), (this._y = Math.atan2(-h, s)))
            : ((this._x = 0), (this._y = Math.atan2(o, p))));
        break;
      case 'XZY':
        ((this._z = Math.asin(-t(a, -1, 1))),
          Math.abs(a) < 0.9999999
            ? ((this._x = Math.atan2(d, c)), (this._y = Math.atan2(o, s)))
            : ((this._x = Math.atan2(-u, p)), (this._y = 0)));
        break;
      default:
        console.warn('THREE.Euler: .setFromRotationMatrix() encountered an unknown order: ' + n);
    }
    return ((this._order = n), !0 === i && this._onChangeCallback(), this);
  }
  setFromQuaternion(t, e, n) {
    return (hr.makeRotationFromQuaternion(t), this.setFromRotationMatrix(hr, e, n));
  }
  setFromVector3(t, e = this._order) {
    return this.set(t.x, t.y, t.z, e);
  }
  reorder(t) {
    return (dr.setFromEuler(this), this.setFromQuaternion(dr, t));
  }
  equals(t) {
    return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
  }
  fromArray(t) {
    return (
      (this._x = t[0]),
      (this._y = t[1]),
      (this._z = t[2]),
      void 0 !== t[3] && (this._order = t[3]),
      this._onChangeCallback(),
      this
    );
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._order), t);
  }
  _onChange(t) {
    return ((this._onChangeCallback = t), this);
  }
  _onChangeCallback() {}
  *[Symbol.iterator]() {
    (yield this._x, yield this._y, yield this._z, yield this._order);
  }
}
pr.DEFAULT_ORDER = 'XYZ';
class mr {
  constructor() {
    this.mask = 1;
  }
  set(t) {
    this.mask = (1 << t) >>> 0;
  }
  enable(t) {
    this.mask |= 1 << t;
  }
  enableAll() {
    this.mask = -1;
  }
  toggle(t) {
    this.mask ^= 1 << t;
  }
  disable(t) {
    this.mask &= ~(1 << t);
  }
  disableAll() {
    this.mask = 0;
  }
  test(t) {
    return 0 !== (this.mask & t.mask);
  }
  isEnabled(t) {
    return !!(this.mask & (1 << t));
  }
}
let fr = 0;
const gr = new Jn(),
  vr = new Zn(),
  yr = new ir(),
  xr = new Jn(),
  _r = new Jn(),
  br = new Jn(),
  Sr = new Zn(),
  Tr = new Jn(1, 0, 0),
  Mr = new Jn(0, 1, 0),
  wr = new Jn(0, 0, 1),
  Nr = { type: 'added' },
  Ar = { type: 'removed' },
  Cr = { type: 'childadded', child: null },
  Er = { type: 'childremoved', child: null };
class Pr extends $n {
  constructor() {
    (super(),
      (this.isObject3D = !0),
      Object.defineProperty(this, 'id', { value: fr++ }),
      (this.uuid = e()),
      (this.name = ''),
      (this.type = 'Object3D'),
      (this.parent = null),
      (this.children = []),
      (this.up = Pr.DEFAULT_UP.clone()));
    const t = new Jn(),
      n = new pr(),
      i = new Zn(),
      r = new Jn(1, 1, 1);
    (n._onChange(function () {
      i.setFromEuler(n, !1);
    }),
      i._onChange(function () {
        n.setFromQuaternion(i, void 0, !1);
      }),
      Object.defineProperties(this, {
        position: { configurable: !0, enumerable: !0, value: t },
        rotation: { configurable: !0, enumerable: !0, value: n },
        quaternion: { configurable: !0, enumerable: !0, value: i },
        scale: { configurable: !0, enumerable: !0, value: r },
        modelViewMatrix: { value: new ir() },
        normalMatrix: { value: new ti() },
      }),
      (this.matrix = new ir()),
      (this.matrixWorld = new ir()),
      (this.matrixAutoUpdate = Pr.DEFAULT_MATRIX_AUTO_UPDATE),
      (this.matrixWorldAutoUpdate = Pr.DEFAULT_MATRIX_WORLD_AUTO_UPDATE),
      (this.matrixWorldNeedsUpdate = !1),
      (this.layers = new mr()),
      (this.visible = !0),
      (this.castShadow = !1),
      (this.receiveShadow = !1),
      (this.frustumCulled = !0),
      (this.renderOrder = 0),
      (this.animations = []),
      (this.customDepthMaterial = void 0),
      (this.customDistanceMaterial = void 0),
      (this.userData = {}));
  }
  onBeforeShadow() {}
  onAfterShadow() {}
  onBeforeRender() {}
  onAfterRender() {}
  applyMatrix4(t) {
    (this.matrixAutoUpdate && this.updateMatrix(),
      this.matrix.premultiply(t),
      this.matrix.decompose(this.position, this.quaternion, this.scale));
  }
  applyQuaternion(t) {
    return (this.quaternion.premultiply(t), this);
  }
  setRotationFromAxisAngle(t, e) {
    this.quaternion.setFromAxisAngle(t, e);
  }
  setRotationFromEuler(t) {
    this.quaternion.setFromEuler(t, !0);
  }
  setRotationFromMatrix(t) {
    this.quaternion.setFromRotationMatrix(t);
  }
  setRotationFromQuaternion(t) {
    this.quaternion.copy(t);
  }
  rotateOnAxis(t, e) {
    return (vr.setFromAxisAngle(t, e), this.quaternion.multiply(vr), this);
  }
  rotateOnWorldAxis(t, e) {
    return (vr.setFromAxisAngle(t, e), this.quaternion.premultiply(vr), this);
  }
  rotateX(t) {
    return this.rotateOnAxis(Tr, t);
  }
  rotateY(t) {
    return this.rotateOnAxis(Mr, t);
  }
  rotateZ(t) {
    return this.rotateOnAxis(wr, t);
  }
  translateOnAxis(t, e) {
    return (gr.copy(t).applyQuaternion(this.quaternion), this.position.add(gr.multiplyScalar(e)), this);
  }
  translateX(t) {
    return this.translateOnAxis(Tr, t);
  }
  translateY(t) {
    return this.translateOnAxis(Mr, t);
  }
  translateZ(t) {
    return this.translateOnAxis(wr, t);
  }
  localToWorld(t) {
    return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld));
  }
  worldToLocal(t) {
    return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(yr.copy(this.matrixWorld).invert()));
  }
  lookAt(t, e, n) {
    t.isVector3 ? xr.copy(t) : xr.set(t, e, n);
    const i = this.parent;
    (this.updateWorldMatrix(!0, !1),
      _r.setFromMatrixPosition(this.matrixWorld),
      this.isCamera || this.isLight ? yr.lookAt(_r, xr, this.up) : yr.lookAt(xr, _r, this.up),
      this.quaternion.setFromRotationMatrix(yr),
      i && (yr.extractRotation(i.matrixWorld), vr.setFromRotationMatrix(yr), this.quaternion.premultiply(vr.invert())));
  }
  add(t) {
    if (arguments.length > 1) {
      for (let t = 0; t < arguments.length; t++) this.add(arguments[t]);
      return this;
    }
    return t === this
      ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t), this)
      : (t && t.isObject3D
          ? (t.removeFromParent(),
            (t.parent = this),
            this.children.push(t),
            t.dispatchEvent(Nr),
            (Cr.child = t),
            this.dispatchEvent(Cr),
            (Cr.child = null))
          : console.error('THREE.Object3D.add: object not an instance of THREE.Object3D.', t),
        this);
  }
  remove(t) {
    if (arguments.length > 1) {
      for (let t = 0; t < arguments.length; t++) this.remove(arguments[t]);
      return this;
    }
    const e = this.children.indexOf(t);
    return (
      -1 !== e &&
        ((t.parent = null),
        this.children.splice(e, 1),
        t.dispatchEvent(Ar),
        (Er.child = t),
        this.dispatchEvent(Er),
        (Er.child = null)),
      this
    );
  }
  removeFromParent() {
    const t = this.parent;
    return (null !== t && t.remove(this), this);
  }
  clear() {
    return this.remove(...this.children);
  }
  attach(t) {
    return (
      this.updateWorldMatrix(!0, !1),
      yr.copy(this.matrixWorld).invert(),
      null !== t.parent && (t.parent.updateWorldMatrix(!0, !1), yr.multiply(t.parent.matrixWorld)),
      t.applyMatrix4(yr),
      t.removeFromParent(),
      (t.parent = this),
      this.children.push(t),
      t.updateWorldMatrix(!1, !0),
      t.dispatchEvent(Nr),
      (Cr.child = t),
      this.dispatchEvent(Cr),
      (Cr.child = null),
      this
    );
  }
  getObjectById(t) {
    return this.getObjectByProperty('id', t);
  }
  getObjectByName(t) {
    return this.getObjectByProperty('name', t);
  }
  getObjectByProperty(t, e) {
    if (this[t] === e) return this;
    for (let n = 0, i = this.children.length; n < i; n++) {
      const i = this.children[n].getObjectByProperty(t, e);
      if (void 0 !== i) return i;
    }
  }
  getObjectsByProperty(t, e, n = []) {
    this[t] === e && n.push(this);
    const i = this.children;
    for (let r = 0, s = i.length; r < s; r++) i[r].getObjectsByProperty(t, e, n);
    return n;
  }
  getWorldPosition(t) {
    return (this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld));
  }
  getWorldQuaternion(t) {
    return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(_r, t, br), t);
  }
  getWorldScale(t) {
    return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(_r, Sr, t), t);
  }
  getWorldDirection(t) {
    this.updateWorldMatrix(!0, !1);
    const e = this.matrixWorld.elements;
    return t.set(e[8], e[9], e[10]).normalize();
  }
  raycast() {}
  traverse(t) {
    t(this);
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) e[n].traverse(t);
  }
  traverseVisible(t) {
    if (!1 === this.visible) return;
    t(this);
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) e[n].traverseVisible(t);
  }
  traverseAncestors(t) {
    const e = this.parent;
    null !== e && (t(e), e.traverseAncestors(t));
  }
  updateMatrix() {
    (this.matrix.compose(this.position, this.quaternion, this.scale), (this.matrixWorldNeedsUpdate = !0));
  }
  updateMatrixWorld(t) {
    (this.matrixAutoUpdate && this.updateMatrix(),
      (this.matrixWorldNeedsUpdate || t) &&
        (!0 === this.matrixWorldAutoUpdate &&
          (null === this.parent
            ? this.matrixWorld.copy(this.matrix)
            : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
        (this.matrixWorldNeedsUpdate = !1),
        (t = !0)));
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) {
      e[n].updateMatrixWorld(t);
    }
  }
  updateWorldMatrix(t, e) {
    const n = this.parent;
    if (
      (!0 === t && null !== n && n.updateWorldMatrix(!0, !1),
      this.matrixAutoUpdate && this.updateMatrix(),
      !0 === this.matrixWorldAutoUpdate &&
        (null === this.parent
          ? this.matrixWorld.copy(this.matrix)
          : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
      !0 === e)
    ) {
      const t = this.children;
      for (let e = 0, n = t.length; e < n; e++) {
        t[e].updateWorldMatrix(!1, !0);
      }
    }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t,
      n = {};
    e &&
      ((t = {
        geometries: {},
        materials: {},
        textures: {},
        images: {},
        shapes: {},
        skeletons: {},
        animations: {},
        nodes: {},
      }),
      (n.metadata = { version: 4.7, type: 'Object', generator: 'Object3D.toJSON' }));
    const i = {};
    function r(e, n) {
      return (void 0 === e[n.uuid] && (e[n.uuid] = n.toJSON(t)), n.uuid);
    }
    if (
      ((i.uuid = this.uuid),
      (i.type = this.type),
      '' !== this.name && (i.name = this.name),
      !0 === this.castShadow && (i.castShadow = !0),
      !0 === this.receiveShadow && (i.receiveShadow = !0),
      !1 === this.visible && (i.visible = !1),
      !1 === this.frustumCulled && (i.frustumCulled = !1),
      0 !== this.renderOrder && (i.renderOrder = this.renderOrder),
      Object.keys(this.userData).length > 0 && (i.userData = this.userData),
      (i.layers = this.layers.mask),
      (i.matrix = this.matrix.toArray()),
      (i.up = this.up.toArray()),
      !1 === this.matrixAutoUpdate && (i.matrixAutoUpdate = !1),
      this.isInstancedMesh &&
        ((i.type = 'InstancedMesh'),
        (i.count = this.count),
        (i.instanceMatrix = this.instanceMatrix.toJSON()),
        null !== this.instanceColor && (i.instanceColor = this.instanceColor.toJSON())),
      this.isBatchedMesh &&
        ((i.type = 'BatchedMesh'),
        (i.perObjectFrustumCulled = this.perObjectFrustumCulled),
        (i.sortObjects = this.sortObjects),
        (i.drawRanges = this._drawRanges),
        (i.reservedRanges = this._reservedRanges),
        (i.geometryInfo = this._geometryInfo.map((t) => ({
          ...t,
          boundingBox: t.boundingBox ? t.boundingBox.toJSON() : void 0,
          boundingSphere: t.boundingSphere ? t.boundingSphere.toJSON() : void 0,
        }))),
        (i.instanceInfo = this._instanceInfo.map((t) => ({ ...t }))),
        (i.availableInstanceIds = this._availableInstanceIds.slice()),
        (i.availableGeometryIds = this._availableGeometryIds.slice()),
        (i.nextIndexStart = this._nextIndexStart),
        (i.nextVertexStart = this._nextVertexStart),
        (i.geometryCount = this._geometryCount),
        (i.maxInstanceCount = this._maxInstanceCount),
        (i.maxVertexCount = this._maxVertexCount),
        (i.maxIndexCount = this._maxIndexCount),
        (i.geometryInitialized = this._geometryInitialized),
        (i.matricesTexture = this._matricesTexture.toJSON(t)),
        (i.indirectTexture = this._indirectTexture.toJSON(t)),
        null !== this._colorsTexture && (i.colorsTexture = this._colorsTexture.toJSON(t)),
        null !== this.boundingSphere && (i.boundingSphere = this.boundingSphere.toJSON()),
        null !== this.boundingBox && (i.boundingBox = this.boundingBox.toJSON())),
      this.isScene)
    )
      (this.background &&
        (this.background.isColor
          ? (i.background = this.background.toJSON())
          : this.background.isTexture && (i.background = this.background.toJSON(t).uuid)),
        this.environment &&
          this.environment.isTexture &&
          !0 !== this.environment.isRenderTargetTexture &&
          (i.environment = this.environment.toJSON(t).uuid));
    else if (this.isMesh || this.isLine || this.isPoints) {
      i.geometry = r(t.geometries, this.geometry);
      const e = this.geometry.parameters;
      if (void 0 !== e && void 0 !== e.shapes) {
        const n = e.shapes;
        if (Array.isArray(n))
          for (let e = 0, i = n.length; e < i; e++) {
            const i = n[e];
            r(t.shapes, i);
          }
        else r(t.shapes, n);
      }
    }
    if (
      (this.isSkinnedMesh &&
        ((i.bindMode = this.bindMode),
        (i.bindMatrix = this.bindMatrix.toArray()),
        void 0 !== this.skeleton && (r(t.skeletons, this.skeleton), (i.skeleton = this.skeleton.uuid))),
      void 0 !== this.material)
    )
      if (Array.isArray(this.material)) {
        const e = [];
        for (let n = 0, i = this.material.length; n < i; n++) e.push(r(t.materials, this.material[n]));
        i.material = e;
      } else i.material = r(t.materials, this.material);
    if (this.children.length > 0) {
      i.children = [];
      for (let e = 0; e < this.children.length; e++) i.children.push(this.children[e].toJSON(t).object);
    }
    if (this.animations.length > 0) {
      i.animations = [];
      for (let e = 0; e < this.animations.length; e++) {
        const n = this.animations[e];
        i.animations.push(r(t.animations, n));
      }
    }
    if (e) {
      const e = s(t.geometries),
        i = s(t.materials),
        r = s(t.textures),
        a = s(t.images),
        o = s(t.shapes),
        l = s(t.skeletons),
        c = s(t.animations),
        u = s(t.nodes);
      (e.length > 0 && (n.geometries = e),
        i.length > 0 && (n.materials = i),
        r.length > 0 && (n.textures = r),
        a.length > 0 && (n.images = a),
        o.length > 0 && (n.shapes = o),
        l.length > 0 && (n.skeletons = l),
        c.length > 0 && (n.animations = c),
        u.length > 0 && (n.nodes = u));
    }
    return ((n.object = i), n);
    function s(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
  }
  clone(t) {
    return new this.constructor().copy(this, t);
  }
  copy(t, e = !0) {
    if (
      ((this.name = t.name),
      this.up.copy(t.up),
      this.position.copy(t.position),
      (this.rotation.order = t.rotation.order),
      this.quaternion.copy(t.quaternion),
      this.scale.copy(t.scale),
      this.matrix.copy(t.matrix),
      this.matrixWorld.copy(t.matrixWorld),
      (this.matrixAutoUpdate = t.matrixAutoUpdate),
      (this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate),
      (this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate),
      (this.layers.mask = t.layers.mask),
      (this.visible = t.visible),
      (this.castShadow = t.castShadow),
      (this.receiveShadow = t.receiveShadow),
      (this.frustumCulled = t.frustumCulled),
      (this.renderOrder = t.renderOrder),
      (this.animations = t.animations.slice()),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      !0 === e)
    )
      for (let e = 0; e < t.children.length; e++) {
        const n = t.children[e];
        this.add(n.clone());
      }
    return this;
  }
}
((Pr.DEFAULT_UP = new Jn(0, 1, 0)), (Pr.DEFAULT_MATRIX_AUTO_UPDATE = !0), (Pr.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0));
const Ir = new Jn(),
  Rr = new Jn(),
  Lr = new Jn(),
  Dr = new Jn(),
  Or = new Jn(),
  Ur = new Jn(),
  zr = new Jn(),
  Vr = new Jn(),
  Fr = new Jn(),
  kr = new Jn(),
  Br = new Ni(),
  Hr = new Ni(),
  Gr = new Ni();
class Wr {
  constructor(t = new Jn(), e = new Jn(), n = new Jn()) {
    ((this.a = t), (this.b = e), (this.c = n));
  }
  static getNormal(t, e, n, i) {
    (i.subVectors(n, e), Ir.subVectors(t, e), i.cross(Ir));
    const r = i.lengthSq();
    return r > 0 ? i.multiplyScalar(1 / Math.sqrt(r)) : i.set(0, 0, 0);
  }
  static getBarycoord(t, e, n, i, r) {
    (Ir.subVectors(i, e), Rr.subVectors(n, e), Lr.subVectors(t, e));
    const s = Ir.dot(Ir),
      a = Ir.dot(Rr),
      o = Ir.dot(Lr),
      l = Rr.dot(Rr),
      c = Rr.dot(Lr),
      u = s * l - a * a;
    if (0 === u) return (r.set(0, 0, 0), null);
    const h = 1 / u,
      d = (l * o - a * c) * h,
      p = (s * c - a * o) * h;
    return r.set(1 - d - p, p, d);
  }
  static containsPoint(t, e, n, i) {
    return null !== this.getBarycoord(t, e, n, i, Dr) && Dr.x >= 0 && Dr.y >= 0 && Dr.x + Dr.y <= 1;
  }
  static getInterpolation(t, e, n, i, r, s, a, o) {
    return null === this.getBarycoord(t, e, n, i, Dr)
      ? ((o.x = 0), (o.y = 0), 'z' in o && (o.z = 0), 'w' in o && (o.w = 0), null)
      : (o.setScalar(0), o.addScaledVector(r, Dr.x), o.addScaledVector(s, Dr.y), o.addScaledVector(a, Dr.z), o);
  }
  static getInterpolatedAttribute(t, e, n, i, r, s) {
    return (
      Br.setScalar(0),
      Hr.setScalar(0),
      Gr.setScalar(0),
      Br.fromBufferAttribute(t, e),
      Hr.fromBufferAttribute(t, n),
      Gr.fromBufferAttribute(t, i),
      s.setScalar(0),
      s.addScaledVector(Br, r.x),
      s.addScaledVector(Hr, r.y),
      s.addScaledVector(Gr, r.z),
      s
    );
  }
  static isFrontFacing(t, e, n, i) {
    return (Ir.subVectors(n, e), Rr.subVectors(t, e), Ir.cross(Rr).dot(i) < 0);
  }
  set(t, e, n) {
    return (this.a.copy(t), this.b.copy(e), this.c.copy(n), this);
  }
  setFromPointsAndIndices(t, e, n, i) {
    return (this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[i]), this);
  }
  setFromAttributeAndIndices(t, e, n, i) {
    return (this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, i), this);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    return (this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this);
  }
  getArea() {
    return (Ir.subVectors(this.c, this.b), Rr.subVectors(this.a, this.b), 0.5 * Ir.cross(Rr).length());
  }
  getMidpoint(t) {
    return t
      .addVectors(this.a, this.b)
      .add(this.c)
      .multiplyScalar(1 / 3);
  }
  getNormal(t) {
    return Wr.getNormal(this.a, this.b, this.c, t);
  }
  getPlane(t) {
    return t.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  getBarycoord(t, e) {
    return Wr.getBarycoord(t, this.a, this.b, this.c, e);
  }
  getInterpolation(t, e, n, i, r) {
    return Wr.getInterpolation(t, this.a, this.b, this.c, e, n, i, r);
  }
  containsPoint(t) {
    return Wr.containsPoint(t, this.a, this.b, this.c);
  }
  isFrontFacing(t) {
    return Wr.isFrontFacing(this.a, this.b, this.c, t);
  }
  intersectsBox(t) {
    return t.intersectsTriangle(this);
  }
  closestPointToPoint(t, e) {
    const n = this.a,
      i = this.b,
      r = this.c;
    let s, a;
    (Or.subVectors(i, n), Ur.subVectors(r, n), Vr.subVectors(t, n));
    const o = Or.dot(Vr),
      l = Ur.dot(Vr);
    if (o <= 0 && l <= 0) return e.copy(n);
    Fr.subVectors(t, i);
    const c = Or.dot(Fr),
      u = Ur.dot(Fr);
    if (c >= 0 && u <= c) return e.copy(i);
    const h = o * u - c * l;
    if (h <= 0 && o >= 0 && c <= 0) return ((s = o / (o - c)), e.copy(n).addScaledVector(Or, s));
    kr.subVectors(t, r);
    const d = Or.dot(kr),
      p = Ur.dot(kr);
    if (p >= 0 && d <= p) return e.copy(r);
    const m = d * l - o * p;
    if (m <= 0 && l >= 0 && p <= 0) return ((a = l / (l - p)), e.copy(n).addScaledVector(Ur, a));
    const f = c * p - d * u;
    if (f <= 0 && u - c >= 0 && d - p >= 0)
      return (zr.subVectors(r, i), (a = (u - c) / (u - c + (d - p))), e.copy(i).addScaledVector(zr, a));
    const g = 1 / (f + m + h);
    return ((s = m * g), (a = h * g), e.copy(n).addScaledVector(Or, s).addScaledVector(Ur, a));
  }
  equals(t) {
    return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
  }
}
const jr = {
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
  qr = { h: 0, s: 0, l: 0 },
  Xr = { h: 0, s: 0, l: 0 };
function Yr(t, e, n) {
  return (
    n < 0 && (n += 1),
    n > 1 && (n -= 1),
    n < 1 / 6 ? t + 6 * (e - t) * n : n < 0.5 ? e : n < 2 / 3 ? t + 6 * (e - t) * (2 / 3 - n) : t
  );
}
class $r {
  constructor(t, e, n) {
    return ((this.isColor = !0), (this.r = 1), (this.g = 1), (this.b = 1), this.set(t, e, n));
  }
  set(t, e, n) {
    if (void 0 === e && void 0 === n) {
      const e = t;
      e && e.isColor ? this.copy(e) : 'number' == typeof e ? this.setHex(e) : 'string' == typeof e && this.setStyle(e);
    } else this.setRGB(t, e, n);
    return this;
  }
  setScalar(t) {
    return ((this.r = t), (this.g = t), (this.b = t), this);
  }
  setHex(t, e = sn) {
    return (
      (t = Math.floor(t)),
      (this.r = ((t >> 16) & 255) / 255),
      (this.g = ((t >> 8) & 255) / 255),
      (this.b = (255 & t) / 255),
      fi.colorSpaceToWorking(this, e),
      this
    );
  }
  setRGB(t, e, n, i = fi.workingColorSpace) {
    return ((this.r = t), (this.g = e), (this.b = n), fi.colorSpaceToWorking(this, i), this);
  }
  setHSL(e, n, i, s = fi.workingColorSpace) {
    if (((e = r(e, 1)), (n = t(n, 0, 1)), (i = t(i, 0, 1)), 0 === n)) this.r = this.g = this.b = i;
    else {
      const t = i <= 0.5 ? i * (1 + n) : i + n - i * n,
        r = 2 * i - t;
      ((this.r = Yr(r, t, e + 1 / 3)), (this.g = Yr(r, t, e)), (this.b = Yr(r, t, e - 1 / 3)));
    }
    return (fi.colorSpaceToWorking(this, s), this);
  }
  setStyle(t, e = sn) {
    function n(e) {
      void 0 !== e && parseFloat(e) < 1 && console.warn('THREE.Color: Alpha component of ' + t + ' will be ignored.');
    }
    let i;
    if ((i = /^(\w+)\(([^\)]*)\)/.exec(t))) {
      let r;
      const s = i[1],
        a = i[2];
      switch (s) {
        case 'rgb':
        case 'rgba':
          if ((r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (
              n(r[4]),
              this.setRGB(
                Math.min(255, parseInt(r[1], 10)) / 255,
                Math.min(255, parseInt(r[2], 10)) / 255,
                Math.min(255, parseInt(r[3], 10)) / 255,
                e
              )
            );
          if ((r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (
              n(r[4]),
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
          if ((r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e));
          break;
        default:
          console.warn('THREE.Color: Unknown color model ' + t);
      }
    } else if ((i = /^\#([A-Fa-f\d]+)$/.exec(t))) {
      const n = i[1],
        r = n.length;
      if (3 === r)
        return this.setRGB(
          parseInt(n.charAt(0), 16) / 15,
          parseInt(n.charAt(1), 16) / 15,
          parseInt(n.charAt(2), 16) / 15,
          e
        );
      if (6 === r) return this.setHex(parseInt(n, 16), e);
      console.warn('THREE.Color: Invalid hex color ' + t);
    } else if (t && t.length > 0) return this.setColorName(t, e);
    return this;
  }
  setColorName(t, e = sn) {
    const n = jr[t.toLowerCase()];
    return (void 0 !== n ? this.setHex(n, e) : console.warn('THREE.Color: Unknown color ' + t), this);
  }
  clone() {
    return new this.constructor(this.r, this.g, this.b);
  }
  copy(t) {
    return ((this.r = t.r), (this.g = t.g), (this.b = t.b), this);
  }
  copySRGBToLinear(t) {
    return ((this.r = gi(t.r)), (this.g = gi(t.g)), (this.b = gi(t.b)), this);
  }
  copyLinearToSRGB(t) {
    return ((this.r = vi(t.r)), (this.g = vi(t.g)), (this.b = vi(t.b)), this);
  }
  convertSRGBToLinear() {
    return (this.copySRGBToLinear(this), this);
  }
  convertLinearToSRGB() {
    return (this.copyLinearToSRGB(this), this);
  }
  getHex(e = sn) {
    return (
      fi.workingToColorSpace(Zr.copy(this), e),
      65536 * Math.round(t(255 * Zr.r, 0, 255)) +
        256 * Math.round(t(255 * Zr.g, 0, 255)) +
        Math.round(t(255 * Zr.b, 0, 255))
    );
  }
  getHexString(t = sn) {
    return ('000000' + this.getHex(t).toString(16)).slice(-6);
  }
  getHSL(t, e = fi.workingColorSpace) {
    fi.workingToColorSpace(Zr.copy(this), e);
    const n = Zr.r,
      i = Zr.g,
      r = Zr.b,
      s = Math.max(n, i, r),
      a = Math.min(n, i, r);
    let o, l;
    const c = (a + s) / 2;
    if (a === s) ((o = 0), (l = 0));
    else {
      const t = s - a;
      switch (((l = c <= 0.5 ? t / (s + a) : t / (2 - s - a)), s)) {
        case n:
          o = (i - r) / t + (i < r ? 6 : 0);
          break;
        case i:
          o = (r - n) / t + 2;
          break;
        case r:
          o = (n - i) / t + 4;
      }
      o /= 6;
    }
    return ((t.h = o), (t.s = l), (t.l = c), t);
  }
  getRGB(t, e = fi.workingColorSpace) {
    return (fi.workingToColorSpace(Zr.copy(this), e), (t.r = Zr.r), (t.g = Zr.g), (t.b = Zr.b), t);
  }
  getStyle(t = sn) {
    fi.workingToColorSpace(Zr.copy(this), t);
    const e = Zr.r,
      n = Zr.g,
      i = Zr.b;
    return t !== sn
      ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`
      : `rgb(${Math.round(255 * e)},${Math.round(255 * n)},${Math.round(255 * i)})`;
  }
  offsetHSL(t, e, n) {
    return (this.getHSL(qr), this.setHSL(qr.h + t, qr.s + e, qr.l + n));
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
  lerpColors(t, e, n) {
    return ((this.r = t.r + (e.r - t.r) * n), (this.g = t.g + (e.g - t.g) * n), (this.b = t.b + (e.b - t.b) * n), this);
  }
  lerpHSL(t, e) {
    (this.getHSL(qr), t.getHSL(Xr));
    const n = i(qr.h, Xr.h, e),
      r = i(qr.s, Xr.s, e),
      s = i(qr.l, Xr.l, e);
    return (this.setHSL(n, r, s), this);
  }
  setFromVector3(t) {
    return ((this.r = t.x), (this.g = t.y), (this.b = t.z), this);
  }
  applyMatrix3(t) {
    const e = this.r,
      n = this.g,
      i = this.b,
      r = t.elements;
    return (
      (this.r = r[0] * e + r[3] * n + r[6] * i),
      (this.g = r[1] * e + r[4] * n + r[7] * i),
      (this.b = r[2] * e + r[5] * n + r[8] * i),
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
const Zr = new $r();
$r.NAMES = jr;
let Jr = 0;
class Kr extends $n {
  constructor() {
    (super(),
      (this.isMaterial = !0),
      Object.defineProperty(this, 'id', { value: Jr++ }),
      (this.uuid = e()),
      (this.name = ''),
      (this.type = 'Material'),
      (this.blending = 1),
      (this.side = 0),
      (this.vertexColors = !1),
      (this.opacity = 1),
      (this.transparent = !1),
      (this.alphaHash = !1),
      (this.blendSrc = 204),
      (this.blendDst = 205),
      (this.blendEquation = 100),
      (this.blendSrcAlpha = null),
      (this.blendDstAlpha = null),
      (this.blendEquationAlpha = null),
      (this.blendColor = new $r(0, 0, 0)),
      (this.blendAlpha = 0),
      (this.depthFunc = 3),
      (this.depthTest = !0),
      (this.depthWrite = !0),
      (this.stencilWriteMask = 255),
      (this.stencilFunc = 519),
      (this.stencilRef = 0),
      (this.stencilFuncMask = 255),
      (this.stencilFail = un),
      (this.stencilZFail = un),
      (this.stencilZPass = un),
      (this.stencilWrite = !1),
      (this.clippingPlanes = null),
      (this.clipIntersection = !1),
      (this.clipShadows = !1),
      (this.shadowSide = null),
      (this.colorWrite = !0),
      (this.precision = null),
      (this.polygonOffset = !1),
      (this.polygonOffsetFactor = 0),
      (this.polygonOffsetUnits = 0),
      (this.dithering = !1),
      (this.alphaToCoverage = !1),
      (this.premultipliedAlpha = !1),
      (this.forceSinglePass = !1),
      (this.allowOverride = !0),
      (this.visible = !0),
      (this.toneMapped = !0),
      (this.userData = {}),
      (this.version = 0),
      (this._alphaTest = 0));
  }
  get alphaTest() {
    return this._alphaTest;
  }
  set alphaTest(t) {
    (this._alphaTest > 0 != t > 0 && this.version++, (this._alphaTest = t));
  }
  onBeforeRender() {}
  onBeforeCompile() {}
  customProgramCacheKey() {
    return this.onBeforeCompile.toString();
  }
  setValues(t) {
    if (void 0 !== t)
      for (const e in t) {
        const n = t[e];
        if (void 0 === n) {
          console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);
          continue;
        }
        const i = this[e];
        void 0 !== i
          ? i && i.isColor
            ? i.set(n)
            : i && i.isVector3 && n && n.isVector3
              ? i.copy(n)
              : (this[e] = n)
          : console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);
      }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    e && (t = { textures: {}, images: {} });
    const n = { metadata: { version: 4.7, type: 'Material', generator: 'Material.toJSON' } };
    function i(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (
      ((n.uuid = this.uuid),
      (n.type = this.type),
      '' !== this.name && (n.name = this.name),
      this.color && this.color.isColor && (n.color = this.color.getHex()),
      void 0 !== this.roughness && (n.roughness = this.roughness),
      void 0 !== this.metalness && (n.metalness = this.metalness),
      void 0 !== this.sheen && (n.sheen = this.sheen),
      this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()),
      void 0 !== this.sheenRoughness && (n.sheenRoughness = this.sheenRoughness),
      this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()),
      void 0 !== this.emissiveIntensity &&
        1 !== this.emissiveIntensity &&
        (n.emissiveIntensity = this.emissiveIntensity),
      this.specular && this.specular.isColor && (n.specular = this.specular.getHex()),
      void 0 !== this.specularIntensity && (n.specularIntensity = this.specularIntensity),
      this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()),
      void 0 !== this.shininess && (n.shininess = this.shininess),
      void 0 !== this.clearcoat && (n.clearcoat = this.clearcoat),
      void 0 !== this.clearcoatRoughness && (n.clearcoatRoughness = this.clearcoatRoughness),
      this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid),
      this.clearcoatRoughnessMap &&
        this.clearcoatRoughnessMap.isTexture &&
        (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid),
      this.clearcoatNormalMap &&
        this.clearcoatNormalMap.isTexture &&
        ((n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid),
        (n.clearcoatNormalScale = this.clearcoatNormalScale.toArray())),
      void 0 !== this.dispersion && (n.dispersion = this.dispersion),
      void 0 !== this.iridescence && (n.iridescence = this.iridescence),
      void 0 !== this.iridescenceIOR && (n.iridescenceIOR = this.iridescenceIOR),
      void 0 !== this.iridescenceThicknessRange && (n.iridescenceThicknessRange = this.iridescenceThicknessRange),
      this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid),
      this.iridescenceThicknessMap &&
        this.iridescenceThicknessMap.isTexture &&
        (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid),
      void 0 !== this.anisotropy && (n.anisotropy = this.anisotropy),
      void 0 !== this.anisotropyRotation && (n.anisotropyRotation = this.anisotropyRotation),
      this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid),
      this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid),
      this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid),
      this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid),
      this.lightMap &&
        this.lightMap.isTexture &&
        ((n.lightMap = this.lightMap.toJSON(t).uuid), (n.lightMapIntensity = this.lightMapIntensity)),
      this.aoMap &&
        this.aoMap.isTexture &&
        ((n.aoMap = this.aoMap.toJSON(t).uuid), (n.aoMapIntensity = this.aoMapIntensity)),
      this.bumpMap &&
        this.bumpMap.isTexture &&
        ((n.bumpMap = this.bumpMap.toJSON(t).uuid), (n.bumpScale = this.bumpScale)),
      this.normalMap &&
        this.normalMap.isTexture &&
        ((n.normalMap = this.normalMap.toJSON(t).uuid),
        (n.normalMapType = this.normalMapType),
        (n.normalScale = this.normalScale.toArray())),
      this.displacementMap &&
        this.displacementMap.isTexture &&
        ((n.displacementMap = this.displacementMap.toJSON(t).uuid),
        (n.displacementScale = this.displacementScale),
        (n.displacementBias = this.displacementBias)),
      this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid),
      this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid),
      this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid),
      this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid),
      this.specularIntensityMap &&
        this.specularIntensityMap.isTexture &&
        (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid),
      this.specularColorMap &&
        this.specularColorMap.isTexture &&
        (n.specularColorMap = this.specularColorMap.toJSON(t).uuid),
      this.envMap &&
        this.envMap.isTexture &&
        ((n.envMap = this.envMap.toJSON(t).uuid), void 0 !== this.combine && (n.combine = this.combine)),
      void 0 !== this.envMapRotation && (n.envMapRotation = this.envMapRotation.toArray()),
      void 0 !== this.envMapIntensity && (n.envMapIntensity = this.envMapIntensity),
      void 0 !== this.reflectivity && (n.reflectivity = this.reflectivity),
      void 0 !== this.refractionRatio && (n.refractionRatio = this.refractionRatio),
      this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid),
      void 0 !== this.transmission && (n.transmission = this.transmission),
      this.transmissionMap &&
        this.transmissionMap.isTexture &&
        (n.transmissionMap = this.transmissionMap.toJSON(t).uuid),
      void 0 !== this.thickness && (n.thickness = this.thickness),
      this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid),
      void 0 !== this.attenuationDistance &&
        this.attenuationDistance !== 1 / 0 &&
        (n.attenuationDistance = this.attenuationDistance),
      void 0 !== this.attenuationColor && (n.attenuationColor = this.attenuationColor.getHex()),
      void 0 !== this.size && (n.size = this.size),
      null !== this.shadowSide && (n.shadowSide = this.shadowSide),
      void 0 !== this.sizeAttenuation && (n.sizeAttenuation = this.sizeAttenuation),
      1 !== this.blending && (n.blending = this.blending),
      0 !== this.side && (n.side = this.side),
      !0 === this.vertexColors && (n.vertexColors = !0),
      this.opacity < 1 && (n.opacity = this.opacity),
      !0 === this.transparent && (n.transparent = !0),
      204 !== this.blendSrc && (n.blendSrc = this.blendSrc),
      205 !== this.blendDst && (n.blendDst = this.blendDst),
      100 !== this.blendEquation && (n.blendEquation = this.blendEquation),
      null !== this.blendSrcAlpha && (n.blendSrcAlpha = this.blendSrcAlpha),
      null !== this.blendDstAlpha && (n.blendDstAlpha = this.blendDstAlpha),
      null !== this.blendEquationAlpha && (n.blendEquationAlpha = this.blendEquationAlpha),
      this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()),
      0 !== this.blendAlpha && (n.blendAlpha = this.blendAlpha),
      3 !== this.depthFunc && (n.depthFunc = this.depthFunc),
      !1 === this.depthTest && (n.depthTest = this.depthTest),
      !1 === this.depthWrite && (n.depthWrite = this.depthWrite),
      !1 === this.colorWrite && (n.colorWrite = this.colorWrite),
      255 !== this.stencilWriteMask && (n.stencilWriteMask = this.stencilWriteMask),
      519 !== this.stencilFunc && (n.stencilFunc = this.stencilFunc),
      0 !== this.stencilRef && (n.stencilRef = this.stencilRef),
      255 !== this.stencilFuncMask && (n.stencilFuncMask = this.stencilFuncMask),
      this.stencilFail !== un && (n.stencilFail = this.stencilFail),
      this.stencilZFail !== un && (n.stencilZFail = this.stencilZFail),
      this.stencilZPass !== un && (n.stencilZPass = this.stencilZPass),
      !0 === this.stencilWrite && (n.stencilWrite = this.stencilWrite),
      void 0 !== this.rotation && 0 !== this.rotation && (n.rotation = this.rotation),
      !0 === this.polygonOffset && (n.polygonOffset = !0),
      0 !== this.polygonOffsetFactor && (n.polygonOffsetFactor = this.polygonOffsetFactor),
      0 !== this.polygonOffsetUnits && (n.polygonOffsetUnits = this.polygonOffsetUnits),
      void 0 !== this.linewidth && 1 !== this.linewidth && (n.linewidth = this.linewidth),
      void 0 !== this.dashSize && (n.dashSize = this.dashSize),
      void 0 !== this.gapSize && (n.gapSize = this.gapSize),
      void 0 !== this.scale && (n.scale = this.scale),
      !0 === this.dithering && (n.dithering = !0),
      this.alphaTest > 0 && (n.alphaTest = this.alphaTest),
      !0 === this.alphaHash && (n.alphaHash = !0),
      !0 === this.alphaToCoverage && (n.alphaToCoverage = !0),
      !0 === this.premultipliedAlpha && (n.premultipliedAlpha = !0),
      !0 === this.forceSinglePass && (n.forceSinglePass = !0),
      !0 === this.wireframe && (n.wireframe = !0),
      this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth),
      'round' !== this.wireframeLinecap && (n.wireframeLinecap = this.wireframeLinecap),
      'round' !== this.wireframeLinejoin && (n.wireframeLinejoin = this.wireframeLinejoin),
      !0 === this.flatShading && (n.flatShading = !0),
      !1 === this.visible && (n.visible = !1),
      !1 === this.toneMapped && (n.toneMapped = !1),
      !1 === this.fog && (n.fog = !1),
      Object.keys(this.userData).length > 0 && (n.userData = this.userData),
      e)
    ) {
      const e = i(t.textures),
        r = i(t.images);
      (e.length > 0 && (n.textures = e), r.length > 0 && (n.images = r));
    }
    return n;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.name = t.name),
      (this.blending = t.blending),
      (this.side = t.side),
      (this.vertexColors = t.vertexColors),
      (this.opacity = t.opacity),
      (this.transparent = t.transparent),
      (this.blendSrc = t.blendSrc),
      (this.blendDst = t.blendDst),
      (this.blendEquation = t.blendEquation),
      (this.blendSrcAlpha = t.blendSrcAlpha),
      (this.blendDstAlpha = t.blendDstAlpha),
      (this.blendEquationAlpha = t.blendEquationAlpha),
      this.blendColor.copy(t.blendColor),
      (this.blendAlpha = t.blendAlpha),
      (this.depthFunc = t.depthFunc),
      (this.depthTest = t.depthTest),
      (this.depthWrite = t.depthWrite),
      (this.stencilWriteMask = t.stencilWriteMask),
      (this.stencilFunc = t.stencilFunc),
      (this.stencilRef = t.stencilRef),
      (this.stencilFuncMask = t.stencilFuncMask),
      (this.stencilFail = t.stencilFail),
      (this.stencilZFail = t.stencilZFail),
      (this.stencilZPass = t.stencilZPass),
      (this.stencilWrite = t.stencilWrite));
    const e = t.clippingPlanes;
    let n = null;
    if (null !== e) {
      const t = e.length;
      n = new Array(t);
      for (let i = 0; i !== t; ++i) n[i] = e[i].clone();
    }
    return (
      (this.clippingPlanes = n),
      (this.clipIntersection = t.clipIntersection),
      (this.clipShadows = t.clipShadows),
      (this.shadowSide = t.shadowSide),
      (this.colorWrite = t.colorWrite),
      (this.precision = t.precision),
      (this.polygonOffset = t.polygonOffset),
      (this.polygonOffsetFactor = t.polygonOffsetFactor),
      (this.polygonOffsetUnits = t.polygonOffsetUnits),
      (this.dithering = t.dithering),
      (this.alphaTest = t.alphaTest),
      (this.alphaHash = t.alphaHash),
      (this.alphaToCoverage = t.alphaToCoverage),
      (this.premultipliedAlpha = t.premultipliedAlpha),
      (this.forceSinglePass = t.forceSinglePass),
      (this.visible = t.visible),
      (this.toneMapped = t.toneMapped),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
}
class Qr extends Kr {
  constructor(t) {
    (super(),
      (this.isMeshBasicMaterial = !0),
      (this.type = 'MeshBasicMaterial'),
      (this.color = new $r(16777215)),
      (this.map = null),
      (this.lightMap = null),
      (this.lightMapIntensity = 1),
      (this.aoMap = null),
      (this.aoMapIntensity = 1),
      (this.specularMap = null),
      (this.alphaMap = null),
      (this.envMap = null),
      (this.envMapRotation = new pr()),
      (this.combine = 0),
      (this.reflectivity = 1),
      (this.refractionRatio = 0.98),
      (this.wireframe = !1),
      (this.wireframeLinewidth = 1),
      (this.wireframeLinecap = 'round'),
      (this.wireframeLinejoin = 'round'),
      (this.fog = !0),
      this.setValues(t));
  }
  copy(t) {
    return (
      super.copy(t),
      this.color.copy(t.color),
      (this.map = t.map),
      (this.lightMap = t.lightMap),
      (this.lightMapIntensity = t.lightMapIntensity),
      (this.aoMap = t.aoMap),
      (this.aoMapIntensity = t.aoMapIntensity),
      (this.specularMap = t.specularMap),
      (this.alphaMap = t.alphaMap),
      (this.envMap = t.envMap),
      this.envMapRotation.copy(t.envMapRotation),
      (this.combine = t.combine),
      (this.reflectivity = t.reflectivity),
      (this.refractionRatio = t.refractionRatio),
      (this.wireframe = t.wireframe),
      (this.wireframeLinewidth = t.wireframeLinewidth),
      (this.wireframeLinecap = t.wireframeLinecap),
      (this.wireframeLinejoin = t.wireframeLinejoin),
      (this.fog = t.fog),
      this
    );
  }
}
const ts = es();
function es() {
  const t = new ArrayBuffer(4),
    e = new Float32Array(t),
    n = new Uint32Array(t),
    i = new Uint32Array(512),
    r = new Uint32Array(512);
  for (let t = 0; t < 256; ++t) {
    const e = t - 127;
    e < -27
      ? ((i[t] = 0), (i[256 | t] = 32768), (r[t] = 24), (r[256 | t] = 24))
      : e < -14
        ? ((i[t] = 1024 >> (-e - 14)),
          (i[256 | t] = (1024 >> (-e - 14)) | 32768),
          (r[t] = -e - 1),
          (r[256 | t] = -e - 1))
        : e <= 15
          ? ((i[t] = (e + 15) << 10), (i[256 | t] = ((e + 15) << 10) | 32768), (r[t] = 13), (r[256 | t] = 13))
          : e < 128
            ? ((i[t] = 31744), (i[256 | t] = 64512), (r[t] = 24), (r[256 | t] = 24))
            : ((i[t] = 31744), (i[256 | t] = 64512), (r[t] = 13), (r[256 | t] = 13));
  }
  const s = new Uint32Array(2048),
    a = new Uint32Array(64),
    o = new Uint32Array(64);
  for (let t = 1; t < 1024; ++t) {
    let e = t << 13,
      n = 0;
    for (; !(8388608 & e); ) ((e <<= 1), (n -= 8388608));
    ((e &= -8388609), (n += 947912704), (s[t] = e | n));
  }
  for (let t = 1024; t < 2048; ++t) s[t] = 939524096 + ((t - 1024) << 13);
  for (let t = 1; t < 31; ++t) a[t] = t << 23;
  ((a[31] = 1199570944), (a[32] = 2147483648));
  for (let t = 33; t < 63; ++t) a[t] = 2147483648 + ((t - 32) << 23);
  a[63] = 3347054592;
  for (let t = 1; t < 64; ++t) 32 !== t && (o[t] = 1024);
  return {
    floatView: e,
    uint32View: n,
    baseTable: i,
    shiftTable: r,
    mantissaTable: s,
    exponentTable: a,
    offsetTable: o,
  };
}
function ns(e) {
  (Math.abs(e) > 65504 && console.warn('THREE.DataUtils.toHalfFloat(): Value out of range.'),
    (e = t(e, -65504, 65504)),
    (ts.floatView[0] = e));
  const n = ts.uint32View[0],
    i = (n >> 23) & 511;
  return ts.baseTable[i] + ((8388607 & n) >> ts.shiftTable[i]);
}
function is(t) {
  const e = t >> 10;
  return ((ts.uint32View[0] = ts.mantissaTable[ts.offsetTable[e] + (1023 & t)] + ts.exponentTable[e]), ts.floatView[0]);
}
class rs {
  static toHalfFloat(t) {
    return ns(t);
  }
  static fromHalfFloat(t) {
    return is(t);
  }
}
const ss = new Jn(),
  as = new n();
let os = 0;
class ls {
  constructor(t, e, n = !1) {
    if (Array.isArray(t)) throw new TypeError('THREE.BufferAttribute: array should be a Typed Array.');
    ((this.isBufferAttribute = !0),
      Object.defineProperty(this, 'id', { value: os++ }),
      (this.name = ''),
      (this.array = t),
      (this.itemSize = e),
      (this.count = void 0 !== t ? t.length / e : 0),
      (this.normalized = n),
      (this.usage = Ln),
      (this.updateRanges = []),
      (this.gpuType = Ht),
      (this.version = 0));
  }
  onUploadCallback() {}
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  setUsage(t) {
    return ((this.usage = t), this);
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(t) {
    return (
      (this.name = t.name),
      (this.array = new t.array.constructor(t.array)),
      (this.itemSize = t.itemSize),
      (this.count = t.count),
      (this.normalized = t.normalized),
      (this.usage = t.usage),
      (this.gpuType = t.gpuType),
      this
    );
  }
  copyAt(t, e, n) {
    ((t *= this.itemSize), (n *= e.itemSize));
    for (let i = 0, r = this.itemSize; i < r; i++) this.array[t + i] = e.array[n + i];
    return this;
  }
  copyArray(t) {
    return (this.array.set(t), this);
  }
  applyMatrix3(t) {
    if (2 === this.itemSize)
      for (let e = 0, n = this.count; e < n; e++)
        (as.fromBufferAttribute(this, e), as.applyMatrix3(t), this.setXY(e, as.x, as.y));
    else if (3 === this.itemSize)
      for (let e = 0, n = this.count; e < n; e++)
        (ss.fromBufferAttribute(this, e), ss.applyMatrix3(t), this.setXYZ(e, ss.x, ss.y, ss.z));
    return this;
  }
  applyMatrix4(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (ss.fromBufferAttribute(this, e), ss.applyMatrix4(t), this.setXYZ(e, ss.x, ss.y, ss.z));
    return this;
  }
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (ss.fromBufferAttribute(this, e), ss.applyNormalMatrix(t), this.setXYZ(e, ss.x, ss.y, ss.z));
    return this;
  }
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (ss.fromBufferAttribute(this, e), ss.transformDirection(t), this.setXYZ(e, ss.x, ss.y, ss.z));
    return this;
  }
  set(t, e = 0) {
    return (this.array.set(t, e), this);
  }
  getComponent(t, e) {
    let n = this.array[t * this.itemSize + e];
    return (this.normalized && (n = s(n, this.array)), n);
  }
  setComponent(t, e, n) {
    return (this.normalized && (n = a(n, this.array)), (this.array[t * this.itemSize + e] = n), this);
  }
  getX(t) {
    let e = this.array[t * this.itemSize];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setX(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize] = e), this);
  }
  getY(t) {
    let e = this.array[t * this.itemSize + 1];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setY(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 1] = e), this);
  }
  getZ(t) {
    let e = this.array[t * this.itemSize + 2];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setZ(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 2] = e), this);
  }
  getW(t) {
    let e = this.array[t * this.itemSize + 3];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setW(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 3] = e), this);
  }
  setXY(t, e, n) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      this
    );
  }
  setXYZ(t, e, n, i) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      (this.array[t + 2] = i),
      this
    );
  }
  setXYZW(t, e, n, i, r) {
    return (
      (t *= this.itemSize),
      this.normalized &&
        ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array)), (r = a(r, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      (this.array[t + 2] = i),
      (this.array[t + 3] = r),
      this
    );
  }
  onUpload(t) {
    return ((this.onUploadCallback = t), this);
  }
  clone() {
    return new this.constructor(this.array, this.itemSize).copy(this);
  }
  toJSON() {
    const t = {
      itemSize: this.itemSize,
      type: this.array.constructor.name,
      array: Array.from(this.array),
      normalized: this.normalized,
    };
    return ('' !== this.name && (t.name = this.name), this.usage !== Ln && (t.usage = this.usage), t);
  }
}
class cs extends ls {
  constructor(t, e, n) {
    super(new Int8Array(t), e, n);
  }
}
class us extends ls {
  constructor(t, e, n) {
    super(new Uint8Array(t), e, n);
  }
}
class hs extends ls {
  constructor(t, e, n) {
    super(new Uint8ClampedArray(t), e, n);
  }
}
class ds extends ls {
  constructor(t, e, n) {
    super(new Int16Array(t), e, n);
  }
}
class ps extends ls {
  constructor(t, e, n) {
    super(new Uint16Array(t), e, n);
  }
}
class ms extends ls {
  constructor(t, e, n) {
    super(new Int32Array(t), e, n);
  }
}
class fs extends ls {
  constructor(t, e, n) {
    super(new Uint32Array(t), e, n);
  }
}
class gs extends ls {
  constructor(t, e, n) {
    (super(new Uint16Array(t), e, n), (this.isFloat16BufferAttribute = !0));
  }
  getX(t) {
    let e = is(this.array[t * this.itemSize]);
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setX(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize] = ns(e)), this);
  }
  getY(t) {
    let e = is(this.array[t * this.itemSize + 1]);
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setY(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 1] = ns(e)), this);
  }
  getZ(t) {
    let e = is(this.array[t * this.itemSize + 2]);
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setZ(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 2] = ns(e)), this);
  }
  getW(t) {
    let e = is(this.array[t * this.itemSize + 3]);
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setW(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.array[t * this.itemSize + 3] = ns(e)), this);
  }
  setXY(t, e, n) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array))),
      (this.array[t + 0] = ns(e)),
      (this.array[t + 1] = ns(n)),
      this
    );
  }
  setXYZ(t, e, n, i) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array))),
      (this.array[t + 0] = ns(e)),
      (this.array[t + 1] = ns(n)),
      (this.array[t + 2] = ns(i)),
      this
    );
  }
  setXYZW(t, e, n, i, r) {
    return (
      (t *= this.itemSize),
      this.normalized &&
        ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array)), (r = a(r, this.array))),
      (this.array[t + 0] = ns(e)),
      (this.array[t + 1] = ns(n)),
      (this.array[t + 2] = ns(i)),
      (this.array[t + 3] = ns(r)),
      this
    );
  }
}
class vs extends ls {
  constructor(t, e, n) {
    super(new Float32Array(t), e, n);
  }
}
let ys = 0;
const xs = new ir(),
  _s = new Pr(),
  bs = new Jn(),
  Ss = new Pi(),
  Ts = new Pi(),
  Ms = new Jn();
class ws extends $n {
  constructor() {
    (super(),
      (this.isBufferGeometry = !0),
      Object.defineProperty(this, 'id', { value: ys++ }),
      (this.uuid = e()),
      (this.name = ''),
      (this.type = 'BufferGeometry'),
      (this.index = null),
      (this.indirect = null),
      (this.attributes = {}),
      (this.morphAttributes = {}),
      (this.morphTargetsRelative = !1),
      (this.groups = []),
      (this.boundingBox = null),
      (this.boundingSphere = null),
      (this.drawRange = { start: 0, count: 1 / 0 }),
      (this.userData = {}));
  }
  getIndex() {
    return this.index;
  }
  setIndex(t) {
    return (Array.isArray(t) ? (this.index = new (ni(t) ? fs : ps)(t, 1)) : (this.index = t), this);
  }
  setIndirect(t) {
    return ((this.indirect = t), this);
  }
  getIndirect() {
    return this.indirect;
  }
  getAttribute(t) {
    return this.attributes[t];
  }
  setAttribute(t, e) {
    return ((this.attributes[t] = e), this);
  }
  deleteAttribute(t) {
    return (delete this.attributes[t], this);
  }
  hasAttribute(t) {
    return void 0 !== this.attributes[t];
  }
  addGroup(t, e, n = 0) {
    this.groups.push({ start: t, count: e, materialIndex: n });
  }
  clearGroups() {
    this.groups = [];
  }
  setDrawRange(t, e) {
    ((this.drawRange.start = t), (this.drawRange.count = e));
  }
  applyMatrix4(t) {
    const e = this.attributes.position;
    void 0 !== e && (e.applyMatrix4(t), (e.needsUpdate = !0));
    const n = this.attributes.normal;
    if (void 0 !== n) {
      const e = new ti().getNormalMatrix(t);
      (n.applyNormalMatrix(e), (n.needsUpdate = !0));
    }
    const i = this.attributes.tangent;
    return (
      void 0 !== i && (i.transformDirection(t), (i.needsUpdate = !0)),
      null !== this.boundingBox && this.computeBoundingBox(),
      null !== this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  applyQuaternion(t) {
    return (xs.makeRotationFromQuaternion(t), this.applyMatrix4(xs), this);
  }
  rotateX(t) {
    return (xs.makeRotationX(t), this.applyMatrix4(xs), this);
  }
  rotateY(t) {
    return (xs.makeRotationY(t), this.applyMatrix4(xs), this);
  }
  rotateZ(t) {
    return (xs.makeRotationZ(t), this.applyMatrix4(xs), this);
  }
  translate(t, e, n) {
    return (xs.makeTranslation(t, e, n), this.applyMatrix4(xs), this);
  }
  scale(t, e, n) {
    return (xs.makeScale(t, e, n), this.applyMatrix4(xs), this);
  }
  lookAt(t) {
    return (_s.lookAt(t), _s.updateMatrix(), this.applyMatrix4(_s.matrix), this);
  }
  center() {
    return (this.computeBoundingBox(), this.boundingBox.getCenter(bs).negate(), this.translate(bs.x, bs.y, bs.z), this);
  }
  setFromPoints(t) {
    const e = this.getAttribute('position');
    if (void 0 === e) {
      const e = [];
      for (let n = 0, i = t.length; n < i; n++) {
        const i = t[n];
        e.push(i.x, i.y, i.z || 0);
      }
      this.setAttribute('position', new vs(e, 3));
    } else {
      const n = Math.min(t.length, e.count);
      for (let i = 0; i < n; i++) {
        const n = t[i];
        e.setXYZ(i, n.x, n.y, n.z || 0);
      }
      (t.length > e.count &&
        console.warn(
          'THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.'
        ),
        (e.needsUpdate = !0));
    }
    return this;
  }
  computeBoundingBox() {
    null === this.boundingBox && (this.boundingBox = new Pi());
    const t = this.attributes.position,
      e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute)
      return (
        console.error(
          'THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.',
          this
        ),
        void this.boundingBox.set(new Jn(-1 / 0, -1 / 0, -1 / 0), new Jn(1 / 0, 1 / 0, 1 / 0))
      );
    if (void 0 !== t) {
      if ((this.boundingBox.setFromBufferAttribute(t), e))
        for (let t = 0, n = e.length; t < n; t++) {
          const n = e[t];
          (Ss.setFromBufferAttribute(n),
            this.morphTargetsRelative
              ? (Ms.addVectors(this.boundingBox.min, Ss.min),
                this.boundingBox.expandByPoint(Ms),
                Ms.addVectors(this.boundingBox.max, Ss.max),
                this.boundingBox.expandByPoint(Ms))
              : (this.boundingBox.expandByPoint(Ss.min), this.boundingBox.expandByPoint(Ss.max)));
        }
    } else this.boundingBox.makeEmpty();
    (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) &&
      console.error(
        'THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',
        this
      );
  }
  computeBoundingSphere() {
    null === this.boundingSphere && (this.boundingSphere = new Yi());
    const t = this.attributes.position,
      e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute)
      return (
        console.error(
          'THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.',
          this
        ),
        void this.boundingSphere.set(new Jn(), 1 / 0)
      );
    if (t) {
      const n = this.boundingSphere.center;
      if ((Ss.setFromBufferAttribute(t), e))
        for (let t = 0, n = e.length; t < n; t++) {
          const n = e[t];
          (Ts.setFromBufferAttribute(n),
            this.morphTargetsRelative
              ? (Ms.addVectors(Ss.min, Ts.min),
                Ss.expandByPoint(Ms),
                Ms.addVectors(Ss.max, Ts.max),
                Ss.expandByPoint(Ms))
              : (Ss.expandByPoint(Ts.min), Ss.expandByPoint(Ts.max)));
        }
      Ss.getCenter(n);
      let i = 0;
      for (let e = 0, r = t.count; e < r; e++)
        (Ms.fromBufferAttribute(t, e), (i = Math.max(i, n.distanceToSquared(Ms))));
      if (e)
        for (let r = 0, s = e.length; r < s; r++) {
          const s = e[r],
            a = this.morphTargetsRelative;
          for (let e = 0, r = s.count; e < r; e++)
            (Ms.fromBufferAttribute(s, e),
              a && (bs.fromBufferAttribute(t, e), Ms.add(bs)),
              (i = Math.max(i, n.distanceToSquared(Ms))));
        }
      ((this.boundingSphere.radius = Math.sqrt(i)),
        isNaN(this.boundingSphere.radius) &&
          console.error(
            'THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',
            this
          ));
    }
  }
  computeTangents() {
    const t = this.index,
      e = this.attributes;
    if (null === t || void 0 === e.position || void 0 === e.normal || void 0 === e.uv)
      return void console.error(
        'THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)'
      );
    const i = e.position,
      r = e.normal,
      s = e.uv;
    !1 === this.hasAttribute('tangent') && this.setAttribute('tangent', new ls(new Float32Array(4 * i.count), 4));
    const a = this.getAttribute('tangent'),
      o = [],
      l = [];
    for (let t = 0; t < i.count; t++) ((o[t] = new Jn()), (l[t] = new Jn()));
    const c = new Jn(),
      u = new Jn(),
      h = new Jn(),
      d = new n(),
      p = new n(),
      m = new n(),
      f = new Jn(),
      g = new Jn();
    function v(t, e, n) {
      (c.fromBufferAttribute(i, t),
        u.fromBufferAttribute(i, e),
        h.fromBufferAttribute(i, n),
        d.fromBufferAttribute(s, t),
        p.fromBufferAttribute(s, e),
        m.fromBufferAttribute(s, n),
        u.sub(c),
        h.sub(c),
        p.sub(d),
        m.sub(d));
      const r = 1 / (p.x * m.y - m.x * p.y);
      isFinite(r) &&
        (f.copy(u).multiplyScalar(m.y).addScaledVector(h, -p.y).multiplyScalar(r),
        g.copy(h).multiplyScalar(p.x).addScaledVector(u, -m.x).multiplyScalar(r),
        o[t].add(f),
        o[e].add(f),
        o[n].add(f),
        l[t].add(g),
        l[e].add(g),
        l[n].add(g));
    }
    let y = this.groups;
    0 === y.length && (y = [{ start: 0, count: t.count }]);
    for (let e = 0, n = y.length; e < n; ++e) {
      const n = y[e],
        i = n.start;
      for (let e = i, r = i + n.count; e < r; e += 3) v(t.getX(e + 0), t.getX(e + 1), t.getX(e + 2));
    }
    const x = new Jn(),
      _ = new Jn(),
      b = new Jn(),
      S = new Jn();
    function T(t) {
      (b.fromBufferAttribute(r, t), S.copy(b));
      const e = o[t];
      (x.copy(e), x.sub(b.multiplyScalar(b.dot(e))).normalize(), _.crossVectors(S, e));
      const n = _.dot(l[t]) < 0 ? -1 : 1;
      a.setXYZW(t, x.x, x.y, x.z, n);
    }
    for (let e = 0, n = y.length; e < n; ++e) {
      const n = y[e],
        i = n.start;
      for (let e = i, r = i + n.count; e < r; e += 3) (T(t.getX(e + 0)), T(t.getX(e + 1)), T(t.getX(e + 2)));
    }
  }
  computeVertexNormals() {
    const t = this.index,
      e = this.getAttribute('position');
    if (void 0 !== e) {
      let n = this.getAttribute('normal');
      if (void 0 === n) ((n = new ls(new Float32Array(3 * e.count), 3)), this.setAttribute('normal', n));
      else for (let t = 0, e = n.count; t < e; t++) n.setXYZ(t, 0, 0, 0);
      const i = new Jn(),
        r = new Jn(),
        s = new Jn(),
        a = new Jn(),
        o = new Jn(),
        l = new Jn(),
        c = new Jn(),
        u = new Jn();
      if (t)
        for (let h = 0, d = t.count; h < d; h += 3) {
          const d = t.getX(h + 0),
            p = t.getX(h + 1),
            m = t.getX(h + 2);
          (i.fromBufferAttribute(e, d),
            r.fromBufferAttribute(e, p),
            s.fromBufferAttribute(e, m),
            c.subVectors(s, r),
            u.subVectors(i, r),
            c.cross(u),
            a.fromBufferAttribute(n, d),
            o.fromBufferAttribute(n, p),
            l.fromBufferAttribute(n, m),
            a.add(c),
            o.add(c),
            l.add(c),
            n.setXYZ(d, a.x, a.y, a.z),
            n.setXYZ(p, o.x, o.y, o.z),
            n.setXYZ(m, l.x, l.y, l.z));
        }
      else
        for (let t = 0, a = e.count; t < a; t += 3)
          (i.fromBufferAttribute(e, t + 0),
            r.fromBufferAttribute(e, t + 1),
            s.fromBufferAttribute(e, t + 2),
            c.subVectors(s, r),
            u.subVectors(i, r),
            c.cross(u),
            n.setXYZ(t + 0, c.x, c.y, c.z),
            n.setXYZ(t + 1, c.x, c.y, c.z),
            n.setXYZ(t + 2, c.x, c.y, c.z));
      (this.normalizeNormals(), (n.needsUpdate = !0));
    }
  }
  normalizeNormals() {
    const t = this.attributes.normal;
    for (let e = 0, n = t.count; e < n; e++)
      (Ms.fromBufferAttribute(t, e), Ms.normalize(), t.setXYZ(e, Ms.x, Ms.y, Ms.z));
  }
  toNonIndexed() {
    function t(t, e) {
      const n = t.array,
        i = t.itemSize,
        r = t.normalized,
        s = new n.constructor(e.length * i);
      let a = 0,
        o = 0;
      for (let r = 0, l = e.length; r < l; r++) {
        a = t.isInterleavedBufferAttribute ? e[r] * t.data.stride + t.offset : e[r] * i;
        for (let t = 0; t < i; t++) s[o++] = n[a++];
      }
      return new ls(s, i, r);
    }
    if (null === this.index)
      return (console.warn('THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.'), this);
    const e = new ws(),
      n = this.index.array,
      i = this.attributes;
    for (const r in i) {
      const s = t(i[r], n);
      e.setAttribute(r, s);
    }
    const r = this.morphAttributes;
    for (const i in r) {
      const s = [],
        a = r[i];
      for (let e = 0, i = a.length; e < i; e++) {
        const i = t(a[e], n);
        s.push(i);
      }
      e.morphAttributes[i] = s;
    }
    e.morphTargetsRelative = this.morphTargetsRelative;
    const s = this.groups;
    for (let t = 0, n = s.length; t < n; t++) {
      const n = s[t];
      e.addGroup(n.start, n.count, n.materialIndex);
    }
    return e;
  }
  toJSON() {
    const t = { metadata: { version: 4.7, type: 'BufferGeometry', generator: 'BufferGeometry.toJSON' } };
    if (
      ((t.uuid = this.uuid),
      (t.type = this.type),
      '' !== this.name && (t.name = this.name),
      Object.keys(this.userData).length > 0 && (t.userData = this.userData),
      void 0 !== this.parameters)
    ) {
      const e = this.parameters;
      for (const n in e) void 0 !== e[n] && (t[n] = e[n]);
      return t;
    }
    t.data = { attributes: {} };
    const e = this.index;
    null !== e && (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
    const n = this.attributes;
    for (const e in n) {
      const i = n[e];
      t.data.attributes[e] = i.toJSON(t.data);
    }
    const i = {};
    let r = !1;
    for (const e in this.morphAttributes) {
      const n = this.morphAttributes[e],
        s = [];
      for (let e = 0, i = n.length; e < i; e++) {
        const i = n[e];
        s.push(i.toJSON(t.data));
      }
      s.length > 0 && ((i[e] = s), (r = !0));
    }
    r && ((t.data.morphAttributes = i), (t.data.morphTargetsRelative = this.morphTargetsRelative));
    const s = this.groups;
    s.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(s)));
    const a = this.boundingSphere;
    return (null !== a && (t.data.boundingSphere = a.toJSON()), t);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.index = null),
      (this.attributes = {}),
      (this.morphAttributes = {}),
      (this.groups = []),
      (this.boundingBox = null),
      (this.boundingSphere = null));
    const e = {};
    this.name = t.name;
    const n = t.index;
    null !== n && this.setIndex(n.clone());
    const i = t.attributes;
    for (const t in i) {
      const n = i[t];
      this.setAttribute(t, n.clone(e));
    }
    const r = t.morphAttributes;
    for (const t in r) {
      const n = [],
        i = r[t];
      for (let t = 0, r = i.length; t < r; t++) n.push(i[t].clone(e));
      this.morphAttributes[t] = n;
    }
    this.morphTargetsRelative = t.morphTargetsRelative;
    const s = t.groups;
    for (let t = 0, e = s.length; t < e; t++) {
      const e = s[t];
      this.addGroup(e.start, e.count, e.materialIndex);
    }
    const a = t.boundingBox;
    null !== a && (this.boundingBox = a.clone());
    const o = t.boundingSphere;
    return (
      null !== o && (this.boundingSphere = o.clone()),
      (this.drawRange.start = t.drawRange.start),
      (this.drawRange.count = t.drawRange.count),
      (this.userData = t.userData),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
}
const Ns = new ir(),
  As = new nr(),
  Cs = new Yi(),
  Es = new Jn(),
  Ps = new Jn(),
  Is = new Jn(),
  Rs = new Jn(),
  Ls = new Jn(),
  Ds = new Jn(),
  Os = new Jn(),
  Us = new Jn();
class zs extends Pr {
  constructor(t = new ws(), e = new Qr()) {
    (super(),
      (this.isMesh = !0),
      (this.type = 'Mesh'),
      (this.geometry = t),
      (this.material = e),
      (this.morphTargetDictionary = void 0),
      (this.morphTargetInfluences = void 0),
      (this.count = 1),
      this.updateMorphTargets());
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      void 0 !== t.morphTargetInfluences && (this.morphTargetInfluences = t.morphTargetInfluences.slice()),
      void 0 !== t.morphTargetDictionary && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)),
      (this.material = Array.isArray(t.material) ? t.material.slice() : t.material),
      (this.geometry = t.geometry),
      this
    );
  }
  updateMorphTargets() {
    const t = this.geometry.morphAttributes,
      e = Object.keys(t);
    if (e.length > 0) {
      const n = t[e[0]];
      if (void 0 !== n) {
        ((this.morphTargetInfluences = []), (this.morphTargetDictionary = {}));
        for (let t = 0, e = n.length; t < e; t++) {
          const e = n[t].name || String(t);
          (this.morphTargetInfluences.push(0), (this.morphTargetDictionary[e] = t));
        }
      }
    }
  }
  getVertexPosition(t, e) {
    const n = this.geometry,
      i = n.attributes.position,
      r = n.morphAttributes.position,
      s = n.morphTargetsRelative;
    e.fromBufferAttribute(i, t);
    const a = this.morphTargetInfluences;
    if (r && a) {
      Ds.set(0, 0, 0);
      for (let n = 0, i = r.length; n < i; n++) {
        const i = a[n],
          o = r[n];
        0 !== i && (Ls.fromBufferAttribute(o, t), s ? Ds.addScaledVector(Ls, i) : Ds.addScaledVector(Ls.sub(e), i));
      }
      e.add(Ds);
    }
    return e;
  }
  raycast(t, e) {
    const n = this.geometry,
      i = this.material,
      r = this.matrixWorld;
    if (void 0 !== i) {
      if (
        (null === n.boundingSphere && n.computeBoundingSphere(),
        Cs.copy(n.boundingSphere),
        Cs.applyMatrix4(r),
        As.copy(t.ray).recast(t.near),
        !1 === Cs.containsPoint(As.origin))
      ) {
        if (null === As.intersectSphere(Cs, Es)) return;
        if (As.origin.distanceToSquared(Es) > (t.far - t.near) ** 2) return;
      }
      (Ns.copy(r).invert(),
        As.copy(t.ray).applyMatrix4(Ns),
        (null !== n.boundingBox && !1 === As.intersectsBox(n.boundingBox)) || this._computeIntersections(t, e, As));
    }
  }
  _computeIntersections(t, e, n) {
    let i;
    const r = this.geometry,
      s = this.material,
      a = r.index,
      o = r.attributes.position,
      l = r.attributes.uv,
      c = r.attributes.uv1,
      u = r.attributes.normal,
      h = r.groups,
      d = r.drawRange;
    if (null !== a)
      if (Array.isArray(s))
        for (let r = 0, o = h.length; r < o; r++) {
          const o = h[r],
            p = s[o.materialIndex];
          for (
            let r = Math.max(o.start, d.start), s = Math.min(a.count, Math.min(o.start + o.count, d.start + d.count));
            r < s;
            r += 3
          ) {
            ((i = Vs(this, p, t, n, l, c, u, a.getX(r), a.getX(r + 1), a.getX(r + 2))),
              i && ((i.faceIndex = Math.floor(r / 3)), (i.face.materialIndex = o.materialIndex), e.push(i)));
          }
        }
      else {
        for (let r = Math.max(0, d.start), o = Math.min(a.count, d.start + d.count); r < o; r += 3) {
          ((i = Vs(this, s, t, n, l, c, u, a.getX(r), a.getX(r + 1), a.getX(r + 2))),
            i && ((i.faceIndex = Math.floor(r / 3)), e.push(i)));
        }
      }
    else if (void 0 !== o)
      if (Array.isArray(s))
        for (let r = 0, a = h.length; r < a; r++) {
          const a = h[r],
            p = s[a.materialIndex];
          for (
            let r = Math.max(a.start, d.start), s = Math.min(o.count, Math.min(a.start + a.count, d.start + d.count));
            r < s;
            r += 3
          ) {
            ((i = Vs(this, p, t, n, l, c, u, r, r + 1, r + 2)),
              i && ((i.faceIndex = Math.floor(r / 3)), (i.face.materialIndex = a.materialIndex), e.push(i)));
          }
        }
      else {
        for (let r = Math.max(0, d.start), a = Math.min(o.count, d.start + d.count); r < a; r += 3) {
          ((i = Vs(this, s, t, n, l, c, u, r, r + 1, r + 2)), i && ((i.faceIndex = Math.floor(r / 3)), e.push(i)));
        }
      }
  }
}
function Vs(t, e, i, r, s, a, o, l, c, u) {
  (t.getVertexPosition(l, Ps), t.getVertexPosition(c, Is), t.getVertexPosition(u, Rs));
  const h = (function (t, e, n, i, r, s, a, o) {
    let l;
    if (
      ((l = 1 === e.side ? i.intersectTriangle(a, s, r, !0, o) : i.intersectTriangle(r, s, a, 0 === e.side, o)),
      null === l)
    )
      return null;
    (Us.copy(o), Us.applyMatrix4(t.matrixWorld));
    const c = n.ray.origin.distanceTo(Us);
    return c < n.near || c > n.far ? null : { distance: c, point: Us.clone(), object: t };
  })(t, e, i, r, Ps, Is, Rs, Os);
  if (h) {
    const t = new Jn();
    (Wr.getBarycoord(Os, Ps, Is, Rs, t),
      s && (h.uv = Wr.getInterpolatedAttribute(s, l, c, u, t, new n())),
      a && (h.uv1 = Wr.getInterpolatedAttribute(a, l, c, u, t, new n())),
      o &&
        ((h.normal = Wr.getInterpolatedAttribute(o, l, c, u, t, new Jn())),
        h.normal.dot(r.direction) > 0 && h.normal.multiplyScalar(-1)));
    const e = { a: l, b: c, c: u, normal: new Jn(), materialIndex: 0 };
    (Wr.getNormal(Ps, Is, Rs, e.normal), (h.face = e), (h.barycoord = t));
  }
  return h;
}
class Fs extends ws {
  constructor(t = 1, e = 1, n = 1, i = 1, r = 1, s = 1) {
    (super(),
      (this.type = 'BoxGeometry'),
      (this.parameters = { width: t, height: e, depth: n, widthSegments: i, heightSegments: r, depthSegments: s }));
    const a = this;
    ((i = Math.floor(i)), (r = Math.floor(r)), (s = Math.floor(s)));
    const o = [],
      l = [],
      c = [],
      u = [];
    let h = 0,
      d = 0;
    function p(t, e, n, i, r, s, p, m, f, g, v) {
      const y = s / f,
        x = p / g,
        _ = s / 2,
        b = p / 2,
        S = m / 2,
        T = f + 1,
        M = g + 1;
      let w = 0,
        N = 0;
      const A = new Jn();
      for (let s = 0; s < M; s++) {
        const a = s * x - b;
        for (let o = 0; o < T; o++) {
          const h = o * y - _;
          ((A[t] = h * i),
            (A[e] = a * r),
            (A[n] = S),
            l.push(A.x, A.y, A.z),
            (A[t] = 0),
            (A[e] = 0),
            (A[n] = m > 0 ? 1 : -1),
            c.push(A.x, A.y, A.z),
            u.push(o / f),
            u.push(1 - s / g),
            (w += 1));
        }
      }
      for (let t = 0; t < g; t++)
        for (let e = 0; e < f; e++) {
          const n = h + e + T * t,
            i = h + e + T * (t + 1),
            r = h + (e + 1) + T * (t + 1),
            s = h + (e + 1) + T * t;
          (o.push(n, i, s), o.push(i, r, s), (N += 6));
        }
      (a.addGroup(d, N, v), (d += N), (h += w));
    }
    (p('z', 'y', 'x', -1, -1, n, e, t, s, r, 0),
      p('z', 'y', 'x', 1, -1, n, e, -t, s, r, 1),
      p('x', 'z', 'y', 1, 1, t, n, e, i, s, 2),
      p('x', 'z', 'y', 1, -1, t, n, -e, i, s, 3),
      p('x', 'y', 'z', 1, -1, t, e, n, i, r, 4),
      p('x', 'y', 'z', -1, -1, t, e, -n, i, r, 5),
      this.setIndex(o),
      this.setAttribute('position', new vs(l, 3)),
      this.setAttribute('normal', new vs(c, 3)),
      this.setAttribute('uv', new vs(u, 2)));
  }
  copy(t) {
    return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
  }
  static fromJSON(t) {
    return new Fs(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
  }
}
function ks(t) {
  const e = {};
  for (const n in t) {
    e[n] = {};
    for (const i in t[n]) {
      const r = t[n][i];
      r &&
      (r.isColor ||
        r.isMatrix3 ||
        r.isMatrix4 ||
        r.isVector2 ||
        r.isVector3 ||
        r.isVector4 ||
        r.isTexture ||
        r.isQuaternion)
        ? r.isRenderTargetTexture
          ? (console.warn(
              'UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().'
            ),
            (e[n][i] = null))
          : (e[n][i] = r.clone())
        : Array.isArray(r)
          ? (e[n][i] = r.slice())
          : (e[n][i] = r);
    }
  }
  return e;
}
function Bs(t) {
  const e = {};
  for (let n = 0; n < t.length; n++) {
    const i = ks(t[n]);
    for (const t in i) e[t] = i[t];
  }
  return e;
}
function Hs(t) {
  const e = t.getRenderTarget();
  return null === e ? t.outputColorSpace : !0 === e.isXRRenderTarget ? e.texture.colorSpace : fi.workingColorSpace;
}
const Gs = { clone: ks, merge: Bs };
class Ws extends Kr {
  constructor(t) {
    (super(),
      (this.isShaderMaterial = !0),
      (this.type = 'ShaderMaterial'),
      (this.defines = {}),
      (this.uniforms = {}),
      (this.uniformsGroups = []),
      (this.vertexShader =
        '\nvoid main() {\n\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}\n'),
      (this.fragmentShader = '\nvoid main() {\n\tgl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );\n}\n'),
      (this.linewidth = 1),
      (this.wireframe = !1),
      (this.wireframeLinewidth = 1),
      (this.fog = !1),
      (this.lights = !1),
      (this.clipping = !1),
      (this.forceSinglePass = !0),
      (this.extensions = { clipCullDistance: !1, multiDraw: !1 }),
      (this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }),
      (this.index0AttributeName = void 0),
      (this.uniformsNeedUpdate = !1),
      (this.glslVersion = null),
      void 0 !== t && this.setValues(t));
  }
  copy(t) {
    return (
      super.copy(t),
      (this.fragmentShader = t.fragmentShader),
      (this.vertexShader = t.vertexShader),
      (this.uniforms = ks(t.uniforms)),
      (this.uniformsGroups = (function (t) {
        const e = [];
        for (let n = 0; n < t.length; n++) e.push(t[n].clone());
        return e;
      })(t.uniformsGroups)),
      (this.defines = Object.assign({}, t.defines)),
      (this.wireframe = t.wireframe),
      (this.wireframeLinewidth = t.wireframeLinewidth),
      (this.fog = t.fog),
      (this.lights = t.lights),
      (this.clipping = t.clipping),
      (this.extensions = Object.assign({}, t.extensions)),
      (this.glslVersion = t.glslVersion),
      this
    );
  }
  toJSON(t) {
    const e = super.toJSON(t);
    ((e.glslVersion = this.glslVersion), (e.uniforms = {}));
    for (const n in this.uniforms) {
      const i = this.uniforms[n].value;
      i && i.isTexture
        ? (e.uniforms[n] = { type: 't', value: i.toJSON(t).uuid })
        : i && i.isColor
          ? (e.uniforms[n] = { type: 'c', value: i.getHex() })
          : i && i.isVector2
            ? (e.uniforms[n] = { type: 'v2', value: i.toArray() })
            : i && i.isVector3
              ? (e.uniforms[n] = { type: 'v3', value: i.toArray() })
              : i && i.isVector4
                ? (e.uniforms[n] = { type: 'v4', value: i.toArray() })
                : i && i.isMatrix3
                  ? (e.uniforms[n] = { type: 'm3', value: i.toArray() })
                  : i && i.isMatrix4
                    ? (e.uniforms[n] = { type: 'm4', value: i.toArray() })
                    : (e.uniforms[n] = { value: i });
    }
    (Object.keys(this.defines).length > 0 && (e.defines = this.defines),
      (e.vertexShader = this.vertexShader),
      (e.fragmentShader = this.fragmentShader),
      (e.lights = this.lights),
      (e.clipping = this.clipping));
    const n = {};
    for (const t in this.extensions) !0 === this.extensions[t] && (n[t] = !0);
    return (Object.keys(n).length > 0 && (e.extensions = n), e);
  }
}
class js extends Pr {
  constructor() {
    (super(),
      (this.isCamera = !0),
      (this.type = 'Camera'),
      (this.matrixWorldInverse = new ir()),
      (this.projectionMatrix = new ir()),
      (this.projectionMatrixInverse = new ir()),
      (this.coordinateSystem = Wn));
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      this.matrixWorldInverse.copy(t.matrixWorldInverse),
      this.projectionMatrix.copy(t.projectionMatrix),
      this.projectionMatrixInverse.copy(t.projectionMatrixInverse),
      (this.coordinateSystem = t.coordinateSystem),
      this
    );
  }
  getWorldDirection(t) {
    return super.getWorldDirection(t).negate();
  }
  updateMatrixWorld(t) {
    (super.updateMatrixWorld(t), this.matrixWorldInverse.copy(this.matrixWorld).invert());
  }
  updateWorldMatrix(t, e) {
    (super.updateWorldMatrix(t, e), this.matrixWorldInverse.copy(this.matrixWorld).invert());
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
const qs = new Jn(),
  Xs = new n(),
  Ys = new n();
class $s extends js {
  constructor(t = 50, e = 1, n = 0.1, i = 2e3) {
    (super(),
      (this.isPerspectiveCamera = !0),
      (this.type = 'PerspectiveCamera'),
      (this.fov = t),
      (this.zoom = 1),
      (this.near = n),
      (this.far = i),
      (this.focus = 10),
      (this.aspect = e),
      (this.view = null),
      (this.filmGauge = 35),
      (this.filmOffset = 0),
      this.updateProjectionMatrix());
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      (this.fov = t.fov),
      (this.zoom = t.zoom),
      (this.near = t.near),
      (this.far = t.far),
      (this.focus = t.focus),
      (this.aspect = t.aspect),
      (this.view = null === t.view ? null : Object.assign({}, t.view)),
      (this.filmGauge = t.filmGauge),
      (this.filmOffset = t.filmOffset),
      this
    );
  }
  setFocalLength(t) {
    const e = (0.5 * this.getFilmHeight()) / t;
    ((this.fov = 2 * o * Math.atan(e)), this.updateProjectionMatrix());
  }
  getFocalLength() {
    const t = Math.tan(0.5 * l * this.fov);
    return (0.5 * this.getFilmHeight()) / t;
  }
  getEffectiveFOV() {
    return 2 * o * Math.atan(Math.tan(0.5 * l * this.fov) / this.zoom);
  }
  getFilmWidth() {
    return this.filmGauge * Math.min(this.aspect, 1);
  }
  getFilmHeight() {
    return this.filmGauge / Math.max(this.aspect, 1);
  }
  getViewBounds(t, e, n) {
    (qs.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse),
      e.set(qs.x, qs.y).multiplyScalar(-t / qs.z),
      qs.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse),
      n.set(qs.x, qs.y).multiplyScalar(-t / qs.z));
  }
  getViewSize(t, e) {
    return (this.getViewBounds(t, Xs, Ys), e.subVectors(Ys, Xs));
  }
  setViewOffset(t, e, n, i, r, s) {
    ((this.aspect = t / e),
      null === this.view &&
        (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
      (this.view.enabled = !0),
      (this.view.fullWidth = t),
      (this.view.fullHeight = e),
      (this.view.offsetX = n),
      (this.view.offsetY = i),
      (this.view.width = r),
      (this.view.height = s),
      this.updateProjectionMatrix());
  }
  clearViewOffset() {
    (null !== this.view && (this.view.enabled = !1), this.updateProjectionMatrix());
  }
  updateProjectionMatrix() {
    const t = this.near;
    let e = (t * Math.tan(0.5 * l * this.fov)) / this.zoom,
      n = 2 * e,
      i = this.aspect * n,
      r = -0.5 * i;
    const s = this.view;
    if (null !== this.view && this.view.enabled) {
      const t = s.fullWidth,
        a = s.fullHeight;
      ((r += (s.offsetX * i) / t), (e -= (s.offsetY * n) / a), (i *= s.width / t), (n *= s.height / a));
    }
    const a = this.filmOffset;
    (0 !== a && (r += (t * a) / this.getFilmWidth()),
      this.projectionMatrix.makePerspective(r, r + i, e, e - n, t, this.far, this.coordinateSystem),
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert());
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return (
      (e.object.fov = this.fov),
      (e.object.zoom = this.zoom),
      (e.object.near = this.near),
      (e.object.far = this.far),
      (e.object.focus = this.focus),
      (e.object.aspect = this.aspect),
      null !== this.view && (e.object.view = Object.assign({}, this.view)),
      (e.object.filmGauge = this.filmGauge),
      (e.object.filmOffset = this.filmOffset),
      e
    );
  }
}
const Zs = -90;
class Js extends Pr {
  constructor(t, e, n) {
    (super(),
      (this.type = 'CubeCamera'),
      (this.renderTarget = n),
      (this.coordinateSystem = null),
      (this.activeMipmapLevel = 0));
    const i = new $s(Zs, 1, t, e);
    ((i.layers = this.layers), this.add(i));
    const r = new $s(Zs, 1, t, e);
    ((r.layers = this.layers), this.add(r));
    const s = new $s(Zs, 1, t, e);
    ((s.layers = this.layers), this.add(s));
    const a = new $s(Zs, 1, t, e);
    ((a.layers = this.layers), this.add(a));
    const o = new $s(Zs, 1, t, e);
    ((o.layers = this.layers), this.add(o));
    const l = new $s(Zs, 1, t, e);
    ((l.layers = this.layers), this.add(l));
  }
  updateCoordinateSystem() {
    const t = this.coordinateSystem,
      e = this.children.concat(),
      [n, i, r, s, a, o] = e;
    for (const t of e) this.remove(t);
    if (t === Wn)
      (n.up.set(0, 1, 0),
        n.lookAt(1, 0, 0),
        i.up.set(0, 1, 0),
        i.lookAt(-1, 0, 0),
        r.up.set(0, 0, -1),
        r.lookAt(0, 1, 0),
        s.up.set(0, 0, 1),
        s.lookAt(0, -1, 0),
        a.up.set(0, 1, 0),
        a.lookAt(0, 0, 1),
        o.up.set(0, 1, 0),
        o.lookAt(0, 0, -1));
    else {
      if (t !== jn) throw new Error('THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: ' + t);
      (n.up.set(0, -1, 0),
        n.lookAt(-1, 0, 0),
        i.up.set(0, -1, 0),
        i.lookAt(1, 0, 0),
        r.up.set(0, 0, 1),
        r.lookAt(0, 1, 0),
        s.up.set(0, 0, -1),
        s.lookAt(0, -1, 0),
        a.up.set(0, -1, 0),
        a.lookAt(0, 0, 1),
        o.up.set(0, -1, 0),
        o.lookAt(0, 0, -1));
    }
    for (const t of e) (this.add(t), t.updateMatrixWorld());
  }
  update(t, e) {
    null === this.parent && this.updateMatrixWorld();
    const { renderTarget: n, activeMipmapLevel: i } = this;
    this.coordinateSystem !== t.coordinateSystem &&
      ((this.coordinateSystem = t.coordinateSystem), this.updateCoordinateSystem());
    const [r, s, a, o, l, c] = this.children,
      u = t.getRenderTarget(),
      h = t.getActiveCubeFace(),
      d = t.getActiveMipmapLevel(),
      p = t.xr.enabled;
    t.xr.enabled = !1;
    const m = n.texture.generateMipmaps;
    ((n.texture.generateMipmaps = !1),
      t.setRenderTarget(n, 0, i),
      t.render(e, r),
      t.setRenderTarget(n, 1, i),
      t.render(e, s),
      t.setRenderTarget(n, 2, i),
      t.render(e, a),
      t.setRenderTarget(n, 3, i),
      t.render(e, o),
      t.setRenderTarget(n, 4, i),
      t.render(e, l),
      (n.texture.generateMipmaps = m),
      t.setRenderTarget(n, 5, i),
      t.render(e, c),
      t.setRenderTarget(u, h, d),
      (t.xr.enabled = p),
      (n.texture.needsPMREMUpdate = !0));
  }
}
class Ks extends wi {
  constructor(t = [], e = 301, n, i, r, s, a, o, l, c) {
    (super(t, e, n, i, r, s, a, o, l, c), (this.isCubeTexture = !0), (this.flipY = !1));
  }
  get images() {
    return this.image;
  }
  set images(t) {
    this.image = t;
  }
}
class Qs extends Ci {
  constructor(t = 1, e = {}) {
    (super(t, t, e), (this.isWebGLCubeRenderTarget = !0));
    const n = { width: t, height: t, depth: 1 },
      i = [n, n, n, n, n, n];
    ((this.texture = new Ks(i)), this._setTextureOptions(e), (this.texture.isRenderTargetTexture = !0));
  }
  fromEquirectangularTexture(t, e) {
    ((this.texture.type = e.type),
      (this.texture.colorSpace = e.colorSpace),
      (this.texture.generateMipmaps = e.generateMipmaps),
      (this.texture.minFilter = e.minFilter),
      (this.texture.magFilter = e.magFilter));
    const n = {
        uniforms: { tEquirect: { value: null } },
        vertexShader:
          '\n\n\t\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t\tvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n\t\t\t\t\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n\t\t\t\t}\n\n\t\t\t\tvoid main() {\n\n\t\t\t\t\tvWorldDirection = transformDirection( position, modelMatrix );\n\n\t\t\t\t\t#include <begin_vertex>\n\t\t\t\t\t#include <project_vertex>\n\n\t\t\t\t}\n\t\t\t',
        fragmentShader:
          '\n\n\t\t\t\tuniform sampler2D tEquirect;\n\n\t\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t\t#include <common>\n\n\t\t\t\tvoid main() {\n\n\t\t\t\t\tvec3 direction = normalize( vWorldDirection );\n\n\t\t\t\t\tvec2 sampleUV = equirectUv( direction );\n\n\t\t\t\t\tgl_FragColor = texture2D( tEquirect, sampleUV );\n\n\t\t\t\t}\n\t\t\t',
      },
      i = new Fs(5, 5, 5),
      r = new Ws({
        name: 'CubemapFromEquirect',
        uniforms: ks(n.uniforms),
        vertexShader: n.vertexShader,
        fragmentShader: n.fragmentShader,
        side: 1,
        blending: 0,
      });
    r.uniforms.tEquirect.value = e;
    const s = new zs(i, r),
      a = e.minFilter;
    e.minFilter === Dt && (e.minFilter = It);
    return (new Js(1, 10, this).update(t, s), (e.minFilter = a), s.geometry.dispose(), s.material.dispose(), this);
  }
  clear(t, e = !0, n = !0, i = !0) {
    const r = t.getRenderTarget();
    for (let r = 0; r < 6; r++) (t.setRenderTarget(this, r), t.clear(e, n, i));
    t.setRenderTarget(r);
  }
}
class ta extends Pr {
  constructor() {
    (super(),
      (this.isScene = !0),
      (this.type = 'Scene'),
      (this.background = null),
      (this.environment = null),
      (this.fog = null),
      (this.backgroundBlurriness = 0),
      (this.backgroundIntensity = 1),
      (this.backgroundRotation = new pr()),
      (this.environmentIntensity = 1),
      (this.environmentRotation = new pr()),
      (this.overrideMaterial = null),
      'undefined' != typeof __THREE_DEVTOOLS__ &&
        __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('observe', { detail: this })));
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      null !== t.background && (this.background = t.background.clone()),
      null !== t.environment && (this.environment = t.environment.clone()),
      null !== t.fog && (this.fog = t.fog.clone()),
      (this.backgroundBlurriness = t.backgroundBlurriness),
      (this.backgroundIntensity = t.backgroundIntensity),
      this.backgroundRotation.copy(t.backgroundRotation),
      (this.environmentIntensity = t.environmentIntensity),
      this.environmentRotation.copy(t.environmentRotation),
      null !== t.overrideMaterial && (this.overrideMaterial = t.overrideMaterial.clone()),
      (this.matrixAutoUpdate = t.matrixAutoUpdate),
      this
    );
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return (
      null !== this.fog && (e.object.fog = this.fog.toJSON()),
      this.backgroundBlurriness > 0 && (e.object.backgroundBlurriness = this.backgroundBlurriness),
      1 !== this.backgroundIntensity && (e.object.backgroundIntensity = this.backgroundIntensity),
      (e.object.backgroundRotation = this.backgroundRotation.toArray()),
      1 !== this.environmentIntensity && (e.object.environmentIntensity = this.environmentIntensity),
      (e.object.environmentRotation = this.environmentRotation.toArray()),
      e
    );
  }
}
class ea {
  constructor(t, n) {
    ((this.isInterleavedBuffer = !0),
      (this.array = t),
      (this.stride = n),
      (this.count = void 0 !== t ? t.length / n : 0),
      (this.usage = Ln),
      (this.updateRanges = []),
      (this.version = 0),
      (this.uuid = e()));
  }
  onUploadCallback() {}
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  setUsage(t) {
    return ((this.usage = t), this);
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(t) {
    return (
      (this.array = new t.array.constructor(t.array)),
      (this.count = t.count),
      (this.stride = t.stride),
      (this.usage = t.usage),
      this
    );
  }
  copyAt(t, e, n) {
    ((t *= this.stride), (n *= e.stride));
    for (let i = 0, r = this.stride; i < r; i++) this.array[t + i] = e.array[n + i];
    return this;
  }
  set(t, e = 0) {
    return (this.array.set(t, e), this);
  }
  clone(t) {
    (void 0 === t.arrayBuffers && (t.arrayBuffers = {}),
      void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = e()),
      void 0 === t.arrayBuffers[this.array.buffer._uuid] &&
        (t.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer));
    const n = new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),
      i = new this.constructor(n, this.stride);
    return (i.setUsage(this.usage), i);
  }
  onUpload(t) {
    return ((this.onUploadCallback = t), this);
  }
  toJSON(t) {
    return (
      void 0 === t.arrayBuffers && (t.arrayBuffers = {}),
      void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = e()),
      void 0 === t.arrayBuffers[this.array.buffer._uuid] &&
        (t.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))),
      { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride }
    );
  }
}
const na = new Jn();
class ia {
  constructor(t, e, n, i = !1) {
    ((this.isInterleavedBufferAttribute = !0),
      (this.name = ''),
      (this.data = t),
      (this.itemSize = e),
      (this.offset = n),
      (this.normalized = i));
  }
  get count() {
    return this.data.count;
  }
  get array() {
    return this.data.array;
  }
  set needsUpdate(t) {
    this.data.needsUpdate = t;
  }
  applyMatrix4(t) {
    for (let e = 0, n = this.data.count; e < n; e++)
      (na.fromBufferAttribute(this, e), na.applyMatrix4(t), this.setXYZ(e, na.x, na.y, na.z));
    return this;
  }
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (na.fromBufferAttribute(this, e), na.applyNormalMatrix(t), this.setXYZ(e, na.x, na.y, na.z));
    return this;
  }
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (na.fromBufferAttribute(this, e), na.transformDirection(t), this.setXYZ(e, na.x, na.y, na.z));
    return this;
  }
  getComponent(t, e) {
    let n = this.array[t * this.data.stride + this.offset + e];
    return (this.normalized && (n = s(n, this.array)), n);
  }
  setComponent(t, e, n) {
    return (
      this.normalized && (n = a(n, this.array)),
      (this.data.array[t * this.data.stride + this.offset + e] = n),
      this
    );
  }
  setX(t, e) {
    return (this.normalized && (e = a(e, this.array)), (this.data.array[t * this.data.stride + this.offset] = e), this);
  }
  setY(t, e) {
    return (
      this.normalized && (e = a(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 1] = e),
      this
    );
  }
  setZ(t, e) {
    return (
      this.normalized && (e = a(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 2] = e),
      this
    );
  }
  setW(t, e) {
    return (
      this.normalized && (e = a(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 3] = e),
      this
    );
  }
  getX(t) {
    let e = this.data.array[t * this.data.stride + this.offset];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  getY(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 1];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  getZ(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 2];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  getW(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 3];
    return (this.normalized && (e = s(e, this.array)), e);
  }
  setXY(t, e, n) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      this
    );
  }
  setXYZ(t, e, n, i) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized && ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      (this.data.array[t + 2] = i),
      this
    );
  }
  setXYZW(t, e, n, i, r) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized &&
        ((e = a(e, this.array)), (n = a(n, this.array)), (i = a(i, this.array)), (r = a(r, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      (this.data.array[t + 2] = i),
      (this.data.array[t + 3] = r),
      this
    );
  }
  clone(t) {
    if (void 0 === t) {
      console.log(
        'THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.'
      );
      const t = [];
      for (let e = 0; e < this.count; e++) {
        const n = e * this.data.stride + this.offset;
        for (let e = 0; e < this.itemSize; e++) t.push(this.data.array[n + e]);
      }
      return new ls(new this.array.constructor(t), this.itemSize, this.normalized);
    }
    return (
      void 0 === t.interleavedBuffers && (t.interleavedBuffers = {}),
      void 0 === t.interleavedBuffers[this.data.uuid] && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)),
      new ia(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized)
    );
  }
  toJSON(t) {
    if (void 0 === t) {
      console.log(
        'THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.'
      );
      const t = [];
      for (let e = 0; e < this.count; e++) {
        const n = e * this.data.stride + this.offset;
        for (let e = 0; e < this.itemSize; e++) t.push(this.data.array[n + e]);
      }
      return { itemSize: this.itemSize, type: this.array.constructor.name, array: t, normalized: this.normalized };
    }
    return (
      void 0 === t.interleavedBuffers && (t.interleavedBuffers = {}),
      void 0 === t.interleavedBuffers[this.data.uuid] && (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)),
      {
        isInterleavedBufferAttribute: !0,
        itemSize: this.itemSize,
        data: this.data.uuid,
        offset: this.offset,
        normalized: this.normalized,
      }
    );
  }
}
class ra extends ls {
  constructor(t, e, n, i = 1) {
    (super(t, e, n), (this.isInstancedBufferAttribute = !0), (this.meshPerAttribute = i));
  }
  copy(t) {
    return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
  }
  toJSON() {
    const t = super.toJSON();
    return ((t.meshPerAttribute = this.meshPerAttribute), (t.isInstancedBufferAttribute = !0), t);
  }
}
const sa = new Jn(),
  aa = new Jn(),
  oa = new ti();
class la {
  constructor(t = new Jn(1, 0, 0), e = 0) {
    ((this.isPlane = !0), (this.normal = t), (this.constant = e));
  }
  set(t, e) {
    return (this.normal.copy(t), (this.constant = e), this);
  }
  setComponents(t, e, n, i) {
    return (this.normal.set(t, e, n), (this.constant = i), this);
  }
  setFromNormalAndCoplanarPoint(t, e) {
    return (this.normal.copy(t), (this.constant = -e.dot(this.normal)), this);
  }
  setFromCoplanarPoints(t, e, n) {
    const i = sa.subVectors(n, e).cross(aa.subVectors(t, e)).normalize();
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
    const n = t.delta(sa),
      i = this.normal.dot(n);
    if (0 === i) return 0 === this.distanceToPoint(t.start) ? e.copy(t.start) : null;
    const r = -(t.start.dot(this.normal) + this.constant) / i;
    return r < 0 || r > 1 ? null : e.copy(t.start).addScaledVector(n, r);
  }
  intersectsLine(t) {
    const e = this.distanceToPoint(t.start),
      n = this.distanceToPoint(t.end);
    return (e < 0 && n > 0) || (n < 0 && e > 0);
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
    const n = e || oa.getNormalMatrix(t),
      i = this.coplanarPoint(sa).applyMatrix4(t),
      r = this.normal.applyMatrix3(n).normalize();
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
class ca extends wi {
  constructor(t, e) {
    (super({ width: t, height: e }),
      (this.isFramebufferTexture = !0),
      (this.magFilter = Nt),
      (this.minFilter = Nt),
      (this.generateMipmaps = !1),
      (this.needsUpdate = !0));
  }
}
class ua extends wi {
  constructor(t, e, n = 1014, i, r, s, a = 1003, o = 1003, l, c = 1026, u = 1) {
    if (c !== Jt && 1027 !== c)
      throw new Error('DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat');
    (super({ width: t, height: e, depth: u }, i, r, s, a, o, c, n, l),
      (this.isDepthTexture = !0),
      (this.flipY = !1),
      (this.generateMipmaps = !1),
      (this.compareFunction = null));
  }
  copy(t) {
    return (
      super.copy(t),
      (this.source = new bi(Object.assign({}, t.image))),
      (this.compareFunction = t.compareFunction),
      this
    );
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return (null !== this.compareFunction && (e.compareFunction = this.compareFunction), e);
  }
}
class ha extends ws {
  constructor(t = 1, e = 1, n = 1, i = 1) {
    (super(),
      (this.type = 'PlaneGeometry'),
      (this.parameters = { width: t, height: e, widthSegments: n, heightSegments: i }));
    const r = t / 2,
      s = e / 2,
      a = Math.floor(n),
      o = Math.floor(i),
      l = a + 1,
      c = o + 1,
      u = t / a,
      h = e / o,
      d = [],
      p = [],
      m = [],
      f = [];
    for (let t = 0; t < c; t++) {
      const e = t * h - s;
      for (let n = 0; n < l; n++) {
        const i = n * u - r;
        (p.push(i, -e, 0), m.push(0, 0, 1), f.push(n / a), f.push(1 - t / o));
      }
    }
    for (let t = 0; t < o; t++)
      for (let e = 0; e < a; e++) {
        const n = e + l * t,
          i = e + l * (t + 1),
          r = e + 1 + l * (t + 1),
          s = e + 1 + l * t;
        (d.push(n, i, s), d.push(i, r, s));
      }
    (this.setIndex(d),
      this.setAttribute('position', new vs(p, 3)),
      this.setAttribute('normal', new vs(m, 3)),
      this.setAttribute('uv', new vs(f, 2)));
  }
  copy(t) {
    return (super.copy(t), (this.parameters = Object.assign({}, t.parameters)), this);
  }
  static fromJSON(t) {
    return new ha(t.width, t.height, t.widthSegments, t.heightSegments);
  }
}
class da extends js {
  constructor(t = -1, e = 1, n = 1, i = -1, r = 0.1, s = 2e3) {
    (super(),
      (this.isOrthographicCamera = !0),
      (this.type = 'OrthographicCamera'),
      (this.zoom = 1),
      (this.view = null),
      (this.left = t),
      (this.right = e),
      (this.top = n),
      (this.bottom = i),
      (this.near = r),
      (this.far = s),
      this.updateProjectionMatrix());
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      (this.left = t.left),
      (this.right = t.right),
      (this.top = t.top),
      (this.bottom = t.bottom),
      (this.near = t.near),
      (this.far = t.far),
      (this.zoom = t.zoom),
      (this.view = null === t.view ? null : Object.assign({}, t.view)),
      this
    );
  }
  setViewOffset(t, e, n, i, r, s) {
    (null === this.view &&
      (this.view = { enabled: !0, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }),
      (this.view.enabled = !0),
      (this.view.fullWidth = t),
      (this.view.fullHeight = e),
      (this.view.offsetX = n),
      (this.view.offsetY = i),
      (this.view.width = r),
      (this.view.height = s),
      this.updateProjectionMatrix());
  }
  clearViewOffset() {
    (null !== this.view && (this.view.enabled = !1), this.updateProjectionMatrix());
  }
  updateProjectionMatrix() {
    const t = (this.right - this.left) / (2 * this.zoom),
      e = (this.top - this.bottom) / (2 * this.zoom),
      n = (this.right + this.left) / 2,
      i = (this.top + this.bottom) / 2;
    let r = n - t,
      s = n + t,
      a = i + e,
      o = i - e;
    if (null !== this.view && this.view.enabled) {
      const t = (this.right - this.left) / this.view.fullWidth / this.zoom,
        e = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
      ((r += t * this.view.offsetX),
        (s = r + t * this.view.width),
        (a -= e * this.view.offsetY),
        (o = a - e * this.view.height));
    }
    (this.projectionMatrix.makeOrthographic(r, s, a, o, this.near, this.far, this.coordinateSystem),
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert());
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return (
      (e.object.zoom = this.zoom),
      (e.object.left = this.left),
      (e.object.right = this.right),
      (e.object.top = this.top),
      (e.object.bottom = this.bottom),
      (e.object.near = this.near),
      (e.object.far = this.far),
      null !== this.view && (e.object.view = Object.assign({}, this.view)),
      e
    );
  }
}
class pa extends ea {
  constructor(t, e, n = 1) {
    (super(t, e), (this.isInstancedInterleavedBuffer = !0), (this.meshPerAttribute = n));
  }
  copy(t) {
    return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
  }
  clone(t) {
    const e = super.clone(t);
    return ((e.meshPerAttribute = this.meshPerAttribute), e);
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return ((e.isInstancedInterleavedBuffer = !0), (e.meshPerAttribute = this.meshPerAttribute), e);
  }
}
class ma {
  constructor(t, e, n, i) {
    ((ma.prototype.isMatrix2 = !0), (this.elements = [1, 0, 0, 1]), void 0 !== t && this.set(t, e, n, i));
  }
  identity() {
    return (this.set(1, 0, 0, 1), this);
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 4; n++) this.elements[n] = t[n + e];
    return this;
  }
  set(t, e, n, i) {
    const r = this.elements;
    return ((r[0] = t), (r[2] = e), (r[1] = n), (r[3] = i), this);
  }
}
const fa = {
    alphahash_fragment:
      '\n#ifdef USE_ALPHAHASH\n\n\tif ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;\n\n#endif\n',
    alphahash_pars_fragment:
      '\n#ifdef USE_ALPHAHASH\n\n\t/**\n\t * See: https://casual-effects.com/research/Wyman2017Hashed/index.html\n\t */\n\n\tconst float ALPHA_HASH_SCALE = 0.05; // Derived from trials only, and may be changed.\n\n\tfloat hash2D( vec2 value ) {\n\n\t\treturn fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );\n\n\t}\n\n\tfloat hash3D( vec3 value ) {\n\n\t\treturn hash2D( vec2( hash2D( value.xy ), value.z ) );\n\n\t}\n\n\tfloat getAlphaHashThreshold( vec3 position ) {\n\n\t\t// Find the discretized derivatives of our coordinates\n\t\tfloat maxDeriv = max(\n\t\t\tlength( dFdx( position.xyz ) ),\n\t\t\tlength( dFdy( position.xyz ) )\n\t\t);\n\t\tfloat pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );\n\n\t\t// Find two nearest log-discretized noise scales\n\t\tvec2 pixScales = vec2(\n\t\t\texp2( floor( log2( pixScale ) ) ),\n\t\t\texp2( ceil( log2( pixScale ) ) )\n\t\t);\n\n\t\t// Compute alpha thresholds at our two noise scales\n\t\tvec2 alpha = vec2(\n\t\t\thash3D( floor( pixScales.x * position.xyz ) ),\n\t\t\thash3D( floor( pixScales.y * position.xyz ) )\n\t\t);\n\n\t\t// Factor to interpolate lerp with\n\t\tfloat lerpFactor = fract( log2( pixScale ) );\n\n\t\t// Interpolate alpha threshold from noise at two scales\n\t\tfloat x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;\n\n\t\t// Pass into CDF to compute uniformly distrib threshold\n\t\tfloat a = min( lerpFactor, 1.0 - lerpFactor );\n\t\tvec3 cases = vec3(\n\t\t\tx * x / ( 2.0 * a * ( 1.0 - a ) ),\n\t\t\t( x - 0.5 * a ) / ( 1.0 - a ),\n\t\t\t1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )\n\t\t);\n\n\t\t// Find our final, uniformly distributed alpha threshold (ατ)\n\t\tfloat threshold = ( x < ( 1.0 - a ) )\n\t\t\t? ( ( x < a ) ? cases.x : cases.y )\n\t\t\t: cases.z;\n\n\t\t// Avoids ατ == 0. Could also do ατ =1-ατ\n\t\treturn clamp( threshold , 1.0e-6, 1.0 );\n\n\t}\n\n#endif\n',
    alphamap_fragment: '\n#ifdef USE_ALPHAMAP\n\n\tdiffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;\n\n#endif\n',
    alphamap_pars_fragment: '\n#ifdef USE_ALPHAMAP\n\n\tuniform sampler2D alphaMap;\n\n#endif\n',
    alphatest_fragment:
      '\n#ifdef USE_ALPHATEST\n\n\t#ifdef ALPHA_TO_COVERAGE\n\n\tdiffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );\n\tif ( diffuseColor.a == 0.0 ) discard;\n\n\t#else\n\n\tif ( diffuseColor.a < alphaTest ) discard;\n\n\t#endif\n\n#endif\n',
    alphatest_pars_fragment: '\n#ifdef USE_ALPHATEST\n\tuniform float alphaTest;\n#endif\n',
    aomap_fragment:
      '\n#ifdef USE_AOMAP\n\n\t// reads channel R, compatible with a combined OcclusionRoughnessMetallic (RGB) texture\n\tfloat ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;\n\n\treflectedLight.indirectDiffuse *= ambientOcclusion;\n\n\t#if defined( USE_CLEARCOAT ) \n\t\tclearcoatSpecularIndirect *= ambientOcclusion;\n\t#endif\n\n\t#if defined( USE_SHEEN ) \n\t\tsheenSpecularIndirect *= ambientOcclusion;\n\t#endif\n\n\t#if defined( USE_ENVMAP ) && defined( STANDARD )\n\n\t\tfloat dotNV = saturate( dot( geometryNormal, geometryViewDir ) );\n\n\t\treflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );\n\n\t#endif\n\n#endif\n',
    aomap_pars_fragment:
      '\n#ifdef USE_AOMAP\n\n\tuniform sampler2D aoMap;\n\tuniform float aoMapIntensity;\n\n#endif\n',
    batching_pars_vertex:
      '\n#ifdef USE_BATCHING\n\t#if ! defined( GL_ANGLE_multi_draw )\n\t#define gl_DrawID _gl_DrawID\n\tuniform int _gl_DrawID;\n\t#endif\n\n\tuniform highp sampler2D batchingTexture;\n\tuniform highp usampler2D batchingIdTexture;\n\tmat4 getBatchingMatrix( const in float i ) {\n\n\t\tint size = textureSize( batchingTexture, 0 ).x;\n\t\tint j = int( i ) * 4;\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\tvec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );\n\t\tvec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );\n\t\tvec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );\n\t\tvec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );\n\t\treturn mat4( v1, v2, v3, v4 );\n\n\t}\n\n\tfloat getIndirectIndex( const in int i ) {\n\n\t\tint size = textureSize( batchingIdTexture, 0 ).x;\n\t\tint x = i % size;\n\t\tint y = i / size;\n\t\treturn float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );\n\n\t}\n\n#endif\n\n#ifdef USE_BATCHING_COLOR\n\n\tuniform sampler2D batchingColorTexture;\n\tvec3 getBatchingColor( const in float i ) {\n\n\t\tint size = textureSize( batchingColorTexture, 0 ).x;\n\t\tint j = int( i );\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\treturn texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;\n\n\t}\n\n#endif\n',
    batching_vertex:
      '\n#ifdef USE_BATCHING\n\tmat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );\n#endif\n',
    begin_vertex:
      '\nvec3 transformed = vec3( position );\n\n#ifdef USE_ALPHAHASH\n\n\tvPosition = vec3( position );\n\n#endif\n',
    beginnormal_vertex:
      '\nvec3 objectNormal = vec3( normal );\n\n#ifdef USE_TANGENT\n\n\tvec3 objectTangent = vec3( tangent.xyz );\n\n#endif\n',
    bsdfs:
      '\n\nfloat G_BlinnPhong_Implicit( /* const in float dotNL, const in float dotNV */ ) {\n\n\t// geometry term is (n dot l)(n dot v) / 4(n dot l)(n dot v)\n\treturn 0.25;\n\n}\n\nfloat D_BlinnPhong( const in float shininess, const in float dotNH ) {\n\n\treturn RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );\n\n}\n\nvec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {\n\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\n\tvec3 F = F_Schlick( specularColor, 1.0, dotVH );\n\n\tfloat G = G_BlinnPhong_Implicit( /* dotNL, dotNV */ );\n\n\tfloat D = D_BlinnPhong( shininess, dotNH );\n\n\treturn F * ( G * D );\n\n} // validated\n\n',
    iridescence_fragment:
      "\n\n#ifdef USE_IRIDESCENCE\n\n\t// XYZ to linear-sRGB color space\n\tconst mat3 XYZ_TO_REC709 = mat3(\n\t\t 3.2404542, -0.9692660,  0.0556434,\n\t\t-1.5371385,  1.8760108, -0.2040259,\n\t\t-0.4985314,  0.0415560,  1.0572252\n\t);\n\n\t// Assume air interface for top\n\t// Note: We don't handle the case fresnel0 == 1\n\tvec3 Fresnel0ToIor( vec3 fresnel0 ) {\n\n\t\tvec3 sqrtF0 = sqrt( fresnel0 );\n\t\treturn ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );\n\n\t}\n\n\t// Conversion FO/IOR\n\tvec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {\n\n\t\treturn pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );\n\n\t}\n\n\t// ior is a value between 1.0 and 3.0. 1.0 is air interface\n\tfloat IorToFresnel0( float transmittedIor, float incidentIor ) {\n\n\t\treturn pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));\n\n\t}\n\n\t// Fresnel equations for dielectric/dielectric interfaces.\n\t// Ref: https://belcour.github.io/blog/research/2017/05/01/brdf-thin-film.html\n\t// Evaluation XYZ sensitivity curves in Fourier space\n\tvec3 evalSensitivity( float OPD, vec3 shift ) {\n\n\t\tfloat phase = 2.0 * PI * OPD * 1.0e-9;\n\t\tvec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );\n\t\tvec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );\n\t\tvec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );\n\n\t\tvec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );\n\t\txyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );\n\t\txyz /= 1.0685e-7;\n\n\t\tvec3 rgb = XYZ_TO_REC709 * xyz;\n\t\treturn rgb;\n\n\t}\n\n\tvec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {\n\n\t\tvec3 I;\n\n\t\t// Force iridescenceIOR -> outsideIOR when thinFilmThickness -> 0.0\n\t\tfloat iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );\n\t\t// Evaluate the cosTheta on the base layer (Snell law)\n\t\tfloat sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );\n\n\t\t// Handle TIR:\n\t\tfloat cosTheta2Sq = 1.0 - sinTheta2Sq;\n\t\tif ( cosTheta2Sq < 0.0 ) {\n\n\t\t\treturn vec3( 1.0 );\n\n\t\t}\n\n\t\tfloat cosTheta2 = sqrt( cosTheta2Sq );\n\n\t\t// First interface\n\t\tfloat R0 = IorToFresnel0( iridescenceIOR, outsideIOR );\n\t\tfloat R12 = F_Schlick( R0, 1.0, cosTheta1 );\n\t\tfloat T121 = 1.0 - R12;\n\t\tfloat phi12 = 0.0;\n\t\tif ( iridescenceIOR < outsideIOR ) phi12 = PI;\n\t\tfloat phi21 = PI - phi12;\n\n\t\t// Second interface\n\t\tvec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) ); // guard against 1.0\n\t\tvec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );\n\t\tvec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );\n\t\tvec3 phi23 = vec3( 0.0 );\n\t\tif ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;\n\t\tif ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;\n\t\tif ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;\n\n\t\t// Phase shift\n\t\tfloat OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;\n\t\tvec3 phi = vec3( phi21 ) + phi23;\n\n\t\t// Compound terms\n\t\tvec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );\n\t\tvec3 r123 = sqrt( R123 );\n\t\tvec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );\n\n\t\t// Reflectance term for m = 0 (DC term amplitude)\n\t\tvec3 C0 = R12 + Rs;\n\t\tI = C0;\n\n\t\t// Reflectance term for m > 0 (pairs of diracs)\n\t\tvec3 Cm = Rs - T121;\n\t\tfor ( int m = 1; m <= 2; ++ m ) {\n\n\t\t\tCm *= r123;\n\t\t\tvec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );\n\t\t\tI += Cm * Sm;\n\n\t\t}\n\n\t\t// Since out of gamut colors might be produced, negative color values are clamped to 0.\n\t\treturn max( I, vec3( 0.0 ) );\n\n\t}\n\n#endif\n\n",
    bumpmap_pars_fragment:
      "\n#ifdef USE_BUMPMAP\n\n\tuniform sampler2D bumpMap;\n\tuniform float bumpScale;\n\n\t// Bump Mapping Unparametrized Surfaces on the GPU by Morten S. Mikkelsen\n\t// https://mmikk.github.io/papers3d/mm_sfgrad_bump.pdf\n\n\t// Evaluate the derivative of the height w.r.t. screen-space using forward differencing (listing 2)\n\n\tvec2 dHdxy_fwd() {\n\n\t\tvec2 dSTdx = dFdx( vBumpMapUv );\n\t\tvec2 dSTdy = dFdy( vBumpMapUv );\n\n\t\tfloat Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;\n\t\tfloat dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;\n\t\tfloat dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;\n\n\t\treturn vec2( dBx, dBy );\n\n\t}\n\n\tvec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {\n\n\t\t// normalize is done to ensure that the bump map looks the same regardless of the texture's scale\n\t\tvec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );\n\t\tvec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );\n\t\tvec3 vN = surf_norm; // normalized\n\n\t\tvec3 R1 = cross( vSigmaY, vN );\n\t\tvec3 R2 = cross( vN, vSigmaX );\n\n\t\tfloat fDet = dot( vSigmaX, R1 ) * faceDirection;\n\n\t\tvec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );\n\t\treturn normalize( abs( fDet ) * surf_norm - vGrad );\n\n\t}\n\n#endif\n",
    clipping_planes_fragment:
      '\n#if NUM_CLIPPING_PLANES > 0\n\n\tvec4 plane;\n\n\t#ifdef ALPHA_TO_COVERAGE\n\n\t\tfloat distanceToPlane, distanceGradient;\n\t\tfloat clipOpacity = 1.0;\n\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n\n\t\t\tplane = clippingPlanes[ i ];\n\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;\n\t\t\tclipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n\n\t\t\tif ( clipOpacity == 0.0 ) discard;\n\n\t\t}\n\t\t#pragma unroll_loop_end\n\n\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n\n\t\t\tfloat unionClipOpacity = 1.0;\n\n\t\t\t#pragma unroll_loop_start\n\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n\n\t\t\t\tplane = clippingPlanes[ i ];\n\t\t\t\tdistanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;\n\t\t\t\tdistanceGradient = fwidth( distanceToPlane ) / 2.0;\n\t\t\t\tunionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n\n\t\t\t}\n\t\t\t#pragma unroll_loop_end\n\n\t\t\tclipOpacity *= 1.0 - unionClipOpacity;\n\n\t\t#endif\n\n\t\tdiffuseColor.a *= clipOpacity;\n\n\t\tif ( diffuseColor.a == 0.0 ) discard;\n\n\t#else\n\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n\n\t\t\tplane = clippingPlanes[ i ];\n\t\t\tif ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;\n\n\t\t}\n\t\t#pragma unroll_loop_end\n\n\t\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n\n\t\t\tbool clipped = true;\n\n\t\t\t#pragma unroll_loop_start\n\t\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n\n\t\t\t\tplane = clippingPlanes[ i ];\n\t\t\t\tclipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;\n\n\t\t\t}\n\t\t\t#pragma unroll_loop_end\n\n\t\t\tif ( clipped ) discard;\n\n\t\t#endif\n\n\t#endif\n\n#endif\n',
    clipping_planes_pars_fragment:
      '\n#if NUM_CLIPPING_PLANES > 0\n\n\tvarying vec3 vClipPosition;\n\n\tuniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];\n\n#endif\n',
    clipping_planes_pars_vertex: '\n#if NUM_CLIPPING_PLANES > 0\n\n\tvarying vec3 vClipPosition;\n\n#endif\n',
    clipping_planes_vertex: '\n#if NUM_CLIPPING_PLANES > 0\n\n\tvClipPosition = - mvPosition.xyz;\n\n#endif\n',
    color_fragment:
      '\n#if defined( USE_COLOR_ALPHA )\n\n\tdiffuseColor *= vColor;\n\n#elif defined( USE_COLOR )\n\n\tdiffuseColor.rgb *= vColor;\n\n#endif\n',
    color_pars_fragment:
      '\n#if defined( USE_COLOR_ALPHA )\n\n\tvarying vec4 vColor;\n\n#elif defined( USE_COLOR )\n\n\tvarying vec3 vColor;\n\n#endif\n',
    color_pars_vertex:
      '\n#if defined( USE_COLOR_ALPHA )\n\n\tvarying vec4 vColor;\n\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n\n\tvarying vec3 vColor;\n\n#endif\n',
    color_vertex:
      '\n#if defined( USE_COLOR_ALPHA )\n\n\tvColor = vec4( 1.0 );\n\n#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )\n\n\tvColor = vec3( 1.0 );\n\n#endif\n\n#ifdef USE_COLOR\n\n\tvColor *= color;\n\n#endif\n\n#ifdef USE_INSTANCING_COLOR\n\n\tvColor.xyz *= instanceColor.xyz;\n\n#endif\n\n#ifdef USE_BATCHING_COLOR\n\n\tvec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );\n\n\tvColor.xyz *= batchingColor.xyz;\n\n#endif\n',
    common:
      "\n#define PI 3.141592653589793\n#define PI2 6.283185307179586\n#define PI_HALF 1.5707963267948966\n#define RECIPROCAL_PI 0.3183098861837907\n#define RECIPROCAL_PI2 0.15915494309189535\n#define EPSILON 1e-6\n\n#ifndef saturate\n// <tonemapping_pars_fragment> may have defined saturate() already\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n#define whiteComplement( a ) ( 1.0 - saturate( a ) )\n\nfloat pow2( const in float x ) { return x*x; }\nvec3 pow2( const in vec3 x ) { return x*x; }\nfloat pow3( const in float x ) { return x*x*x; }\nfloat pow4( const in float x ) { float x2 = x*x; return x2*x2; }\nfloat max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }\nfloat average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }\n\n// expects values in the range of [0,1]x[0,1], returns values in the [0,1] range.\n// do not collapse into a single function per: http://byteblacksmith.com/improvements-to-the-canonical-one-liner-glsl-rand-for-opengl-es-2-0/\nhighp float rand( const in vec2 uv ) {\n\n\tconst highp float a = 12.9898, b = 78.233, c = 43758.5453;\n\thighp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );\n\n\treturn fract( sin( sn ) * c );\n\n}\n\n#ifdef HIGH_PRECISION\n\tfloat precisionSafeLength( vec3 v ) { return length( v ); }\n#else\n\tfloat precisionSafeLength( vec3 v ) {\n\t\tfloat maxComponent = max3( abs( v ) );\n\t\treturn length( v / maxComponent ) * maxComponent;\n\t}\n#endif\n\nstruct IncidentLight {\n\tvec3 color;\n\tvec3 direction;\n\tbool visible;\n};\n\nstruct ReflectedLight {\n\tvec3 directDiffuse;\n\tvec3 directSpecular;\n\tvec3 indirectDiffuse;\n\tvec3 indirectSpecular;\n};\n\n#ifdef USE_ALPHAHASH\n\n\tvarying vec3 vPosition;\n\n#endif\n\nvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n}\n\nvec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {\n\n\t// dir can be either a direction vector or a normal vector\n\t// upper-left 3x3 of matrix is assumed to be orthogonal\n\n\treturn normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );\n\n}\n\nmat3 transposeMat3( const in mat3 m ) {\n\n\tmat3 tmp;\n\n\ttmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );\n\ttmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );\n\ttmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );\n\n\treturn tmp;\n\n}\n\nbool isPerspectiveMatrix( mat4 m ) {\n\n\treturn m[ 2 ][ 3 ] == - 1.0;\n\n}\n\nvec2 equirectUv( in vec3 dir ) {\n\n\t// dir is assumed to be unit length\n\n\tfloat u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;\n\n\tfloat v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n\n\treturn vec2( u, v );\n\n}\n\nvec3 BRDF_Lambert( const in vec3 diffuseColor ) {\n\n\treturn RECIPROCAL_PI * diffuseColor;\n\n} // validated\n\nvec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {\n\n\t// Original approximation by Christophe Schlick '94\n\t// float fresnel = pow( 1.0 - dotVH, 5.0 );\n\n\t// Optimized variant (presented by Epic at SIGGRAPH '13)\n\t// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf\n\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n\n\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n\n} // validated\n\nfloat F_Schlick( const in float f0, const in float f90, const in float dotVH ) {\n\n\t// Original approximation by Christophe Schlick '94\n\t// float fresnel = pow( 1.0 - dotVH, 5.0 );\n\n\t// Optimized variant (presented by Epic at SIGGRAPH '13)\n\t// https://cdn2.unrealengine.com/Resources/files/2013SiggraphPresentationsNotes-26915738.pdf\n\tfloat fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );\n\n\treturn f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );\n\n} // validated\n",
    cube_uv_reflection_fragment:
      '\n#ifdef ENVMAP_TYPE_CUBE_UV\n\n\t#define cubeUV_minMipLevel 4.0\n\t#define cubeUV_minTileSize 16.0\n\n\t// These shader functions convert between the UV coordinates of a single face of\n\t// a cubemap, the 0-5 integer index of a cube face, and the direction vector for\n\t// sampling a textureCube (not generally normalized ).\n\n\tfloat getFace( vec3 direction ) {\n\n\t\tvec3 absDirection = abs( direction );\n\n\t\tfloat face = - 1.0;\n\n\t\tif ( absDirection.x > absDirection.z ) {\n\n\t\t\tif ( absDirection.x > absDirection.y )\n\n\t\t\t\tface = direction.x > 0.0 ? 0.0 : 3.0;\n\n\t\t\telse\n\n\t\t\t\tface = direction.y > 0.0 ? 1.0 : 4.0;\n\n\t\t} else {\n\n\t\t\tif ( absDirection.z > absDirection.y )\n\n\t\t\t\tface = direction.z > 0.0 ? 2.0 : 5.0;\n\n\t\t\telse\n\n\t\t\t\tface = direction.y > 0.0 ? 1.0 : 4.0;\n\n\t\t}\n\n\t\treturn face;\n\n\t}\n\n\t// RH coordinate system; PMREM face-indexing convention\n\tvec2 getUV( vec3 direction, float face ) {\n\n\t\tvec2 uv;\n\n\t\tif ( face == 0.0 ) {\n\n\t\t\tuv = vec2( direction.z, direction.y ) / abs( direction.x ); // pos x\n\n\t\t} else if ( face == 1.0 ) {\n\n\t\t\tuv = vec2( - direction.x, - direction.z ) / abs( direction.y ); // pos y\n\n\t\t} else if ( face == 2.0 ) {\n\n\t\t\tuv = vec2( - direction.x, direction.y ) / abs( direction.z ); // pos z\n\n\t\t} else if ( face == 3.0 ) {\n\n\t\t\tuv = vec2( - direction.z, direction.y ) / abs( direction.x ); // neg x\n\n\t\t} else if ( face == 4.0 ) {\n\n\t\t\tuv = vec2( - direction.x, direction.z ) / abs( direction.y ); // neg y\n\n\t\t} else {\n\n\t\t\tuv = vec2( direction.x, direction.y ) / abs( direction.z ); // neg z\n\n\t\t}\n\n\t\treturn 0.5 * ( uv + 1.0 );\n\n\t}\n\n\tvec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {\n\n\t\tfloat face = getFace( direction );\n\n\t\tfloat filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );\n\n\t\tmipInt = max( mipInt, cubeUV_minMipLevel );\n\n\t\tfloat faceSize = exp2( mipInt );\n\n\t\thighp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0; // #25071\n\n\t\tif ( face > 2.0 ) {\n\n\t\t\tuv.y += faceSize;\n\n\t\t\tface -= 3.0;\n\n\t\t}\n\n\t\tuv.x += face * faceSize;\n\n\t\tuv.x += filterInt * 3.0 * cubeUV_minTileSize;\n\n\t\tuv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );\n\n\t\tuv.x *= CUBEUV_TEXEL_WIDTH;\n\t\tuv.y *= CUBEUV_TEXEL_HEIGHT;\n\n\t\t#ifdef texture2DGradEXT\n\n\t\t\treturn texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb; // disable anisotropic filtering\n\n\t\t#else\n\n\t\t\treturn texture2D( envMap, uv ).rgb;\n\n\t\t#endif\n\n\t}\n\n\t// These defines must match with PMREMGenerator\n\n\t#define cubeUV_r0 1.0\n\t#define cubeUV_m0 - 2.0\n\t#define cubeUV_r1 0.8\n\t#define cubeUV_m1 - 1.0\n\t#define cubeUV_r4 0.4\n\t#define cubeUV_m4 2.0\n\t#define cubeUV_r5 0.305\n\t#define cubeUV_m5 3.0\n\t#define cubeUV_r6 0.21\n\t#define cubeUV_m6 4.0\n\n\tfloat roughnessToMip( float roughness ) {\n\n\t\tfloat mip = 0.0;\n\n\t\tif ( roughness >= cubeUV_r1 ) {\n\n\t\t\tmip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;\n\n\t\t} else if ( roughness >= cubeUV_r4 ) {\n\n\t\t\tmip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;\n\n\t\t} else if ( roughness >= cubeUV_r5 ) {\n\n\t\t\tmip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;\n\n\t\t} else if ( roughness >= cubeUV_r6 ) {\n\n\t\t\tmip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;\n\n\t\t} else {\n\n\t\t\tmip = - 2.0 * log2( 1.16 * roughness ); // 1.16 = 1.79^0.25\n\t\t}\n\n\t\treturn mip;\n\n\t}\n\n\tvec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {\n\n\t\tfloat mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );\n\n\t\tfloat mipF = fract( mip );\n\n\t\tfloat mipInt = floor( mip );\n\n\t\tvec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );\n\n\t\tif ( mipF == 0.0 ) {\n\n\t\t\treturn vec4( color0, 1.0 );\n\n\t\t} else {\n\n\t\t\tvec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );\n\n\t\t\treturn vec4( mix( color0, color1, mipF ), 1.0 );\n\n\t\t}\n\n\t}\n\n#endif\n',
    defaultnormal_vertex:
      '\n\nvec3 transformedNormal = objectNormal;\n#ifdef USE_TANGENT\n\n\tvec3 transformedTangent = objectTangent;\n\n#endif\n\n#ifdef USE_BATCHING\n\n\t// this is in lieu of a per-instance normal-matrix\n\t// shear transforms in the instance matrix are not supported\n\n\tmat3 bm = mat3( batchingMatrix );\n\ttransformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );\n\ttransformedNormal = bm * transformedNormal;\n\n\t#ifdef USE_TANGENT\n\n\t\ttransformedTangent = bm * transformedTangent;\n\n\t#endif\n\n#endif\n\n#ifdef USE_INSTANCING\n\n\t// this is in lieu of a per-instance normal-matrix\n\t// shear transforms in the instance matrix are not supported\n\n\tmat3 im = mat3( instanceMatrix );\n\ttransformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );\n\ttransformedNormal = im * transformedNormal;\n\n\t#ifdef USE_TANGENT\n\n\t\ttransformedTangent = im * transformedTangent;\n\n\t#endif\n\n#endif\n\ntransformedNormal = normalMatrix * transformedNormal;\n\n#ifdef FLIP_SIDED\n\n\ttransformedNormal = - transformedNormal;\n\n#endif\n\n#ifdef USE_TANGENT\n\n\ttransformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;\n\n\t#ifdef FLIP_SIDED\n\n\t\ttransformedTangent = - transformedTangent;\n\n\t#endif\n\n#endif\n',
    displacementmap_pars_vertex:
      '\n#ifdef USE_DISPLACEMENTMAP\n\n\tuniform sampler2D displacementMap;\n\tuniform float displacementScale;\n\tuniform float displacementBias;\n\n#endif\n',
    displacementmap_vertex:
      '\n#ifdef USE_DISPLACEMENTMAP\n\n\ttransformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );\n\n#endif\n',
    emissivemap_fragment:
      '\n#ifdef USE_EMISSIVEMAP\n\n\tvec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );\n\n\t#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE\n\n\t\t// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)\n\n\t\temissiveColor = sRGBTransferEOTF( emissiveColor );\n\n\t#endif\n\n\ttotalEmissiveRadiance *= emissiveColor.rgb;\n\n#endif\n',
    emissivemap_pars_fragment: '\n#ifdef USE_EMISSIVEMAP\n\n\tuniform sampler2D emissiveMap;\n\n#endif\n',
    colorspace_fragment: '\ngl_FragColor = linearToOutputTexel( gl_FragColor );\n',
    colorspace_pars_fragment:
      '\n\nvec4 LinearTransferOETF( in vec4 value ) {\n\treturn value;\n}\n\nvec4 sRGBTransferEOTF( in vec4 value ) {\n\treturn vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );\n}\n\nvec4 sRGBTransferOETF( in vec4 value ) {\n\treturn vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );\n}\n\n',
    envmap_fragment:
      '\n#ifdef USE_ENVMAP\n\n\t#ifdef ENV_WORLDPOS\n\n\t\tvec3 cameraToFrag;\n\n\t\tif ( isOrthographic ) {\n\n\t\t\tcameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n\n\t\t} else {\n\n\t\t\tcameraToFrag = normalize( vWorldPosition - cameraPosition );\n\n\t\t}\n\n\t\t// Transforming Normal Vectors with the Inverse Transformation\n\t\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\n\t\t#ifdef ENVMAP_MODE_REFLECTION\n\n\t\t\tvec3 reflectVec = reflect( cameraToFrag, worldNormal );\n\n\t\t#else\n\n\t\t\tvec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );\n\n\t\t#endif\n\n\t#else\n\n\t\tvec3 reflectVec = vReflect;\n\n\t#endif\n\n\t#ifdef ENVMAP_TYPE_CUBE\n\n\t\tvec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );\n\n\t#else\n\n\t\tvec4 envColor = vec4( 0.0 );\n\n\t#endif\n\n\t#ifdef ENVMAP_BLENDING_MULTIPLY\n\n\t\toutgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );\n\n\t#elif defined( ENVMAP_BLENDING_MIX )\n\n\t\toutgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );\n\n\t#elif defined( ENVMAP_BLENDING_ADD )\n\n\t\toutgoingLight += envColor.xyz * specularStrength * reflectivity;\n\n\t#endif\n\n#endif\n',
    envmap_common_pars_fragment:
      '\n#ifdef USE_ENVMAP\n\n\tuniform float envMapIntensity;\n\tuniform float flipEnvMap;\n\tuniform mat3 envMapRotation;\n\n\t#ifdef ENVMAP_TYPE_CUBE\n\t\tuniform samplerCube envMap;\n\t#else\n\t\tuniform sampler2D envMap;\n\t#endif\n\t\n#endif\n',
    envmap_pars_fragment:
      '\n#ifdef USE_ENVMAP\n\n\tuniform float reflectivity;\n\n\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n\n\t\t#define ENV_WORLDPOS\n\n\t#endif\n\n\t#ifdef ENV_WORLDPOS\n\n\t\tvarying vec3 vWorldPosition;\n\t\tuniform float refractionRatio;\n\t#else\n\t\tvarying vec3 vReflect;\n\t#endif\n\n#endif\n',
    envmap_pars_vertex:
      '\n#ifdef USE_ENVMAP\n\n\t#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )\n\n\t\t#define ENV_WORLDPOS\n\n\t#endif\n\n\t#ifdef ENV_WORLDPOS\n\t\t\n\t\tvarying vec3 vWorldPosition;\n\n\t#else\n\n\t\tvarying vec3 vReflect;\n\t\tuniform float refractionRatio;\n\n\t#endif\n\n#endif\n',
    envmap_physical_pars_fragment:
      '\n#ifdef USE_ENVMAP\n\n\tvec3 getIBLIrradiance( const in vec3 normal ) {\n\n\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\n\t\t\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\n\t\t\tvec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );\n\n\t\t\treturn PI * envMapColor.rgb * envMapIntensity;\n\n\t\t#else\n\n\t\t\treturn vec3( 0.0 );\n\n\t\t#endif\n\n\t}\n\n\tvec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {\n\n\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\n\t\t\tvec3 reflectVec = reflect( - viewDir, normal );\n\n\t\t\t// Mixing the reflection with the normal is more accurate and keeps rough objects from gathering light from behind their tangent plane.\n\t\t\treflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );\n\n\t\t\treflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n\n\t\t\tvec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );\n\n\t\t\treturn envMapColor.rgb * envMapIntensity;\n\n\t\t#else\n\n\t\t\treturn vec3( 0.0 );\n\n\t\t#endif\n\n\t}\n\n\t#ifdef USE_ANISOTROPY\n\n\t\tvec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {\n\n\t\t\t#ifdef ENVMAP_TYPE_CUBE_UV\n\n\t\t\t  // https://google.github.io/filament/Filament.md.html#lighting/imagebasedlights/anisotropy\n\t\t\t\tvec3 bentNormal = cross( bitangent, viewDir );\n\t\t\t\tbentNormal = normalize( cross( bentNormal, bitangent ) );\n\t\t\t\tbentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );\n\n\t\t\t\treturn getIBLRadiance( viewDir, bentNormal, roughness );\n\n\t\t\t#else\n\n\t\t\t\treturn vec3( 0.0 );\n\n\t\t\t#endif\n\n\t\t}\n\n\t#endif\n\n#endif\n',
    envmap_vertex:
      '\n#ifdef USE_ENVMAP\n\n\t#ifdef ENV_WORLDPOS\n\n\t\tvWorldPosition = worldPosition.xyz;\n\n\t#else\n\n\t\tvec3 cameraToVertex;\n\n\t\tif ( isOrthographic ) {\n\n\t\t\tcameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );\n\n\t\t} else {\n\n\t\t\tcameraToVertex = normalize( worldPosition.xyz - cameraPosition );\n\n\t\t}\n\n\t\tvec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n\n\t\t#ifdef ENVMAP_MODE_REFLECTION\n\n\t\t\tvReflect = reflect( cameraToVertex, worldNormal );\n\n\t\t#else\n\n\t\t\tvReflect = refract( cameraToVertex, worldNormal, refractionRatio );\n\n\t\t#endif\n\n\t#endif\n\n#endif\n',
    fog_vertex: '\n#ifdef USE_FOG\n\n\tvFogDepth = - mvPosition.z;\n\n#endif\n',
    fog_pars_vertex: '\n#ifdef USE_FOG\n\n\tvarying float vFogDepth;\n\n#endif\n',
    fog_fragment:
      '\n#ifdef USE_FOG\n\n\t#ifdef FOG_EXP2\n\n\t\tfloat fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );\n\n\t#else\n\n\t\tfloat fogFactor = smoothstep( fogNear, fogFar, vFogDepth );\n\n\t#endif\n\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n\n#endif\n',
    fog_pars_fragment:
      '\n#ifdef USE_FOG\n\n\tuniform vec3 fogColor;\n\tvarying float vFogDepth;\n\n\t#ifdef FOG_EXP2\n\n\t\tuniform float fogDensity;\n\n\t#else\n\n\t\tuniform float fogNear;\n\t\tuniform float fogFar;\n\n\t#endif\n\n#endif\n',
    gradientmap_pars_fragment:
      '\n\n#ifdef USE_GRADIENTMAP\n\n\tuniform sampler2D gradientMap;\n\n#endif\n\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {\n\n\t// dotNL will be from -1.0 to 1.0\n\tfloat dotNL = dot( normal, lightDirection );\n\tvec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n\n\t#ifdef USE_GRADIENTMAP\n\n\t\treturn vec3( texture2D( gradientMap, coord ).r );\n\n\t#else\n\n\t\tvec2 fw = fwidth( coord ) * 0.5;\n\t\treturn mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n\n\t#endif\n\n}\n',
    lightmap_pars_fragment:
      '\n#ifdef USE_LIGHTMAP\n\n\tuniform sampler2D lightMap;\n\tuniform float lightMapIntensity;\n\n#endif\n',
    lights_lambert_fragment:
      '\nLambertMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularStrength = specularStrength;\n',
    lights_lambert_pars_fragment:
      '\nvarying vec3 vViewPosition;\n\nstruct LambertMaterial {\n\n\tvec3 diffuseColor;\n\tfloat specularStrength;\n\n};\n\nvoid RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\nvoid RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {\n\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\n#define RE_Direct\t\t\t\tRE_Direct_Lambert\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Lambert\n',
    lights_pars_begin:
      "\nuniform bool receiveShadow;\nuniform vec3 ambientLightColor;\n\n#if defined( USE_LIGHT_PROBES )\n\n\tuniform vec3 lightProbe[ 9 ];\n\n#endif\n\n// get the irradiance (radiance convolved with cosine lobe) at the point 'normal' on the unit sphere\n// source: https://graphics.stanford.edu/papers/envmap/envmap.pdf\nvec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {\n\n\t// normal is assumed to have unit length\n\n\tfloat x = normal.x, y = normal.y, z = normal.z;\n\n\t// band 0\n\tvec3 result = shCoefficients[ 0 ] * 0.886227;\n\n\t// band 1\n\tresult += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;\n\tresult += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;\n\tresult += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;\n\n\t// band 2\n\tresult += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;\n\tresult += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;\n\tresult += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );\n\tresult += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;\n\tresult += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );\n\n\treturn result;\n\n}\n\nvec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {\n\n\tvec3 worldNormal = inverseTransformDirection( normal, viewMatrix );\n\n\tvec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );\n\n\treturn irradiance;\n\n}\n\nvec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {\n\n\tvec3 irradiance = ambientLightColor;\n\n\treturn irradiance;\n\n}\n\nfloat getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n\n\t// based upon Frostbite 3 Moving to Physically-based Rendering\n\t// page 32, equation 26: E[window1]\n\t// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf\n\tfloat distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );\n\n\tif ( cutoffDistance > 0.0 ) {\n\n\t\tdistanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );\n\n\t}\n\n\treturn distanceFalloff;\n\n}\n\nfloat getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {\n\n\treturn smoothstep( coneCosine, penumbraCosine, angleCosine );\n\n}\n\n#if NUM_DIR_LIGHTS > 0\n\n\tstruct DirectionalLight {\n\t\tvec3 direction;\n\t\tvec3 color;\n\t};\n\n\tuniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];\n\n\tvoid getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n\n\t\tlight.color = directionalLight.color;\n\t\tlight.direction = directionalLight.direction;\n\t\tlight.visible = true;\n\n\t}\n\n#endif\n\n\n#if NUM_POINT_LIGHTS > 0\n\n\tstruct PointLight {\n\t\tvec3 position;\n\t\tvec3 color;\n\t\tfloat distance;\n\t\tfloat decay;\n\t};\n\n\tuniform PointLight pointLights[ NUM_POINT_LIGHTS ];\n\n\t// light is an out parameter as having it as a return value caused compiler errors on some devices\n\tvoid getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n\n\t\tvec3 lVector = pointLight.position - geometryPosition;\n\n\t\tlight.direction = normalize( lVector );\n\n\t\tfloat lightDistance = length( lVector );\n\n\t\tlight.color = pointLight.color;\n\t\tlight.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n\t\tlight.visible = ( light.color != vec3( 0.0 ) );\n\n\t}\n\n#endif\n\n\n#if NUM_SPOT_LIGHTS > 0\n\n\tstruct SpotLight {\n\t\tvec3 position;\n\t\tvec3 direction;\n\t\tvec3 color;\n\t\tfloat distance;\n\t\tfloat decay;\n\t\tfloat coneCos;\n\t\tfloat penumbraCos;\n\t};\n\n\tuniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];\n\n\t// light is an out parameter as having it as a return value caused compiler errors on some devices\n\tvoid getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {\n\n\t\tvec3 lVector = spotLight.position - geometryPosition;\n\n\t\tlight.direction = normalize( lVector );\n\n\t\tfloat angleCos = dot( light.direction, spotLight.direction );\n\n\t\tfloat spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );\n\n\t\tif ( spotAttenuation > 0.0 ) {\n\n\t\t\tfloat lightDistance = length( lVector );\n\n\t\t\tlight.color = spotLight.color * spotAttenuation;\n\t\t\tlight.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n\t\t\tlight.visible = ( light.color != vec3( 0.0 ) );\n\n\t\t} else {\n\n\t\t\tlight.color = vec3( 0.0 );\n\t\t\tlight.visible = false;\n\n\t\t}\n\n\t}\n\n#endif\n\n\n#if NUM_RECT_AREA_LIGHTS > 0\n\n\tstruct RectAreaLight {\n\t\tvec3 color;\n\t\tvec3 position;\n\t\tvec3 halfWidth;\n\t\tvec3 halfHeight;\n\t};\n\n\t// Pre-computed values of LinearTransformedCosine approximation of BRDF\n\t// BRDF approximation Texture is 64x64\n\tuniform sampler2D ltc_1; // RGBA Float\n\tuniform sampler2D ltc_2; // RGBA Float\n\n\tuniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];\n\n#endif\n\n\n#if NUM_HEMI_LIGHTS > 0\n\n\tstruct HemisphereLight {\n\t\tvec3 direction;\n\t\tvec3 skyColor;\n\t\tvec3 groundColor;\n\t};\n\n\tuniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];\n\n\tvec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {\n\n\t\tfloat dotNL = dot( normal, hemiLight.direction );\n\t\tfloat hemiDiffuseWeight = 0.5 * dotNL + 0.5;\n\n\t\tvec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );\n\n\t\treturn irradiance;\n\n\t}\n\n#endif\n",
    lights_toon_fragment: '\nToonMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\n',
    lights_toon_pars_fragment:
      '\nvarying vec3 vViewPosition;\n\nstruct ToonMaterial {\n\n\tvec3 diffuseColor;\n\n};\n\nvoid RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n\n\tvec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;\n\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\nvoid RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {\n\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\n#define RE_Direct\t\t\t\tRE_Direct_Toon\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Toon\n',
    lights_phong_fragment:
      '\nBlinnPhongMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb;\nmaterial.specularColor = specular;\nmaterial.specularShininess = shininess;\nmaterial.specularStrength = specularStrength;\n',
    lights_phong_pars_fragment:
      '\nvarying vec3 vViewPosition;\n\nstruct BlinnPhongMaterial {\n\n\tvec3 diffuseColor;\n\tvec3 specularColor;\n\tfloat specularShininess;\n\tfloat specularStrength;\n\n};\n\nvoid RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n\treflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;\n\n}\n\nvoid RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {\n\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\n#define RE_Direct\t\t\t\tRE_Direct_BlinnPhong\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_BlinnPhong\n',
    lights_physical_fragment:
      '\nPhysicalMaterial material;\nmaterial.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );\n\nvec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );\nfloat geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\n\nmaterial.roughness = max( roughnessFactor, 0.0525 );// 0.0525 corresponds to the base mip of a 256 cubemap.\nmaterial.roughness += geometryRoughness;\nmaterial.roughness = min( material.roughness, 1.0 );\n\n#ifdef IOR\n\n\tmaterial.ior = ior;\n\n\t#ifdef USE_SPECULAR\n\n\t\tfloat specularIntensityFactor = specularIntensity;\n\t\tvec3 specularColorFactor = specularColor;\n\n\t\t#ifdef USE_SPECULAR_COLORMAP\n\n\t\t\tspecularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;\n\n\t\t#endif\n\n\t\t#ifdef USE_SPECULAR_INTENSITYMAP\n\n\t\t\tspecularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;\n\n\t\t#endif\n\n\t\tmaterial.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );\n\n\t#else\n\n\t\tfloat specularIntensityFactor = 1.0;\n\t\tvec3 specularColorFactor = vec3( 1.0 );\n\t\tmaterial.specularF90 = 1.0;\n\n\t#endif\n\n\tmaterial.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );\n\n#else\n\n\tmaterial.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );\n\tmaterial.specularF90 = 1.0;\n\n#endif\n\n#ifdef USE_CLEARCOAT\n\n\tmaterial.clearcoat = clearcoat;\n\tmaterial.clearcoatRoughness = clearcoatRoughness;\n\tmaterial.clearcoatF0 = vec3( 0.04 );\n\tmaterial.clearcoatF90 = 1.0;\n\n\t#ifdef USE_CLEARCOATMAP\n\n\t\tmaterial.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;\n\n\t#endif\n\n\t#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\n\t\tmaterial.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;\n\n\t#endif\n\n\tmaterial.clearcoat = saturate( material.clearcoat ); // Burley clearcoat model\n\tmaterial.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );\n\tmaterial.clearcoatRoughness += geometryRoughness;\n\tmaterial.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );\n\n#endif\n\n#ifdef USE_DISPERSION\n\n\tmaterial.dispersion = dispersion;\n\n#endif\n\n#ifdef USE_IRIDESCENCE\n\n\tmaterial.iridescence = iridescence;\n\tmaterial.iridescenceIOR = iridescenceIOR;\n\n\t#ifdef USE_IRIDESCENCEMAP\n\n\t\tmaterial.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;\n\n\t#endif\n\n\t#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\n\t\tmaterial.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;\n\n\t#else\n\n\t\tmaterial.iridescenceThickness = iridescenceThicknessMaximum;\n\n\t#endif\n\n#endif\n\n#ifdef USE_SHEEN\n\n\tmaterial.sheenColor = sheenColor;\n\n\t#ifdef USE_SHEEN_COLORMAP\n\n\t\tmaterial.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;\n\n\t#endif\n\n\tmaterial.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );\n\n\t#ifdef USE_SHEEN_ROUGHNESSMAP\n\n\t\tmaterial.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;\n\n\t#endif\n\n#endif\n\n#ifdef USE_ANISOTROPY\n\n\t#ifdef USE_ANISOTROPYMAP\n\n\t\tmat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );\n\t\tvec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;\n\t\tvec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;\n\n\t#else\n\n\t\tvec2 anisotropyV = anisotropyVector;\n\n\t#endif\n\n\tmaterial.anisotropy = length( anisotropyV );\n\n\tif( material.anisotropy == 0.0 ) {\n\t\tanisotropyV = vec2( 1.0, 0.0 );\n\t} else {\n\t\tanisotropyV /= material.anisotropy;\n\t\tmaterial.anisotropy = saturate( material.anisotropy );\n\t}\n\n\t// Roughness along the anisotropy bitangent is the material roughness, while the tangent roughness increases with anisotropy.\n\tmaterial.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );\n\n\tmaterial.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n\tmaterial.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;\n\n#endif\n',
    lights_physical_pars_fragment:
      '\n\nstruct PhysicalMaterial {\n\n\tvec3 diffuseColor;\n\tfloat roughness;\n\tvec3 specularColor;\n\tfloat specularF90;\n\tfloat dispersion;\n\n\t#ifdef USE_CLEARCOAT\n\t\tfloat clearcoat;\n\t\tfloat clearcoatRoughness;\n\t\tvec3 clearcoatF0;\n\t\tfloat clearcoatF90;\n\t#endif\n\n\t#ifdef USE_IRIDESCENCE\n\t\tfloat iridescence;\n\t\tfloat iridescenceIOR;\n\t\tfloat iridescenceThickness;\n\t\tvec3 iridescenceFresnel;\n\t\tvec3 iridescenceF0;\n\t#endif\n\n\t#ifdef USE_SHEEN\n\t\tvec3 sheenColor;\n\t\tfloat sheenRoughness;\n\t#endif\n\n\t#ifdef IOR\n\t\tfloat ior;\n\t#endif\n\n\t#ifdef USE_TRANSMISSION\n\t\tfloat transmission;\n\t\tfloat transmissionAlpha;\n\t\tfloat thickness;\n\t\tfloat attenuationDistance;\n\t\tvec3 attenuationColor;\n\t#endif\n\n\t#ifdef USE_ANISOTROPY\n\t\tfloat anisotropy;\n\t\tfloat alphaT;\n\t\tvec3 anisotropyT;\n\t\tvec3 anisotropyB;\n\t#endif\n\n};\n\n// temporary\nvec3 clearcoatSpecularDirect = vec3( 0.0 );\nvec3 clearcoatSpecularIndirect = vec3( 0.0 );\nvec3 sheenSpecularDirect = vec3( 0.0 );\nvec3 sheenSpecularIndirect = vec3(0.0 );\n\nvec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {\n    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );\n    float x2 = x * x;\n    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );\n\n    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );\n}\n\n// Moving Frostbite to Physically Based Rendering 3.0 - page 12, listing 2\n// https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf\nfloat V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {\n\n\tfloat a2 = pow2( alpha );\n\n\tfloat gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );\n\tfloat gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );\n\n\treturn 0.5 / max( gv + gl, EPSILON );\n\n}\n\n// Microfacet Models for Refraction through Rough Surfaces - equation (33)\n// http://graphicrants.blogspot.com/2013/08/specular-brdf-reference.html\n// alpha is "roughness squared" in Disney’s reparameterization\nfloat D_GGX( const in float alpha, const in float dotNH ) {\n\n\tfloat a2 = pow2( alpha );\n\n\tfloat denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0; // avoid alpha = 0 with dotNH = 1\n\n\treturn RECIPROCAL_PI * a2 / pow2( denom );\n\n}\n\n// https://google.github.io/filament/Filament.md.html#materialsystem/anisotropicmodel/anisotropicspecularbrdf\n#ifdef USE_ANISOTROPY\n\n\tfloat V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {\n\n\t\tfloat gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );\n\t\tfloat gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );\n\t\tfloat v = 0.5 / ( gv + gl );\n\n\t\treturn saturate(v);\n\n\t}\n\n\tfloat D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {\n\n\t\tfloat a2 = alphaT * alphaB;\n\t\thighp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );\n\t\thighp float v2 = dot( v, v );\n\t\tfloat w2 = a2 / v2;\n\n\t\treturn RECIPROCAL_PI * a2 * pow2 ( w2 );\n\n\t}\n\n#endif\n\n#ifdef USE_CLEARCOAT\n\n\t// GGX Distribution, Schlick Fresnel, GGX_SmithCorrelated Visibility\n\tvec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {\n\n\t\tvec3 f0 = material.clearcoatF0;\n\t\tfloat f90 = material.clearcoatF90;\n\t\tfloat roughness = material.clearcoatRoughness;\n\n\t\tfloat alpha = pow2( roughness ); // UE4\'s roughness\n\n\t\tvec3 halfDir = normalize( lightDir + viewDir );\n\n\t\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\t\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\t\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\t\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\n\t\tvec3 F = F_Schlick( f0, f90, dotVH );\n\n\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n\n\t\tfloat D = D_GGX( alpha, dotNH );\n\n\t\treturn F * ( V * D );\n\n\t}\n\n#endif\n\nvec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {\n\n\tvec3 f0 = material.specularColor;\n\tfloat f90 = material.specularF90;\n\tfloat roughness = material.roughness;\n\n\tfloat alpha = pow2( roughness ); // UE4\'s roughness\n\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\n\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\tfloat dotVH = saturate( dot( viewDir, halfDir ) );\n\n\tvec3 F = F_Schlick( f0, f90, dotVH );\n\n\t#ifdef USE_IRIDESCENCE\n\n\t\tF = mix( F, material.iridescenceFresnel, material.iridescence );\n\n\t#endif\n\n\t#ifdef USE_ANISOTROPY\n\n\t\tfloat dotTL = dot( material.anisotropyT, lightDir );\n\t\tfloat dotTV = dot( material.anisotropyT, viewDir );\n\t\tfloat dotTH = dot( material.anisotropyT, halfDir );\n\t\tfloat dotBL = dot( material.anisotropyB, lightDir );\n\t\tfloat dotBV = dot( material.anisotropyB, viewDir );\n\t\tfloat dotBH = dot( material.anisotropyB, halfDir );\n\n\t\tfloat V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );\n\n\t\tfloat D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );\n\n\t#else\n\n\t\tfloat V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );\n\n\t\tfloat D = D_GGX( alpha, dotNH );\n\n\t#endif\n\n\treturn F * ( V * D );\n\n}\n\n// Rect Area Light\n\n// Real-Time Polygonal-Light Shading with Linearly Transformed Cosines\n// by Eric Heitz, Jonathan Dupuy, Stephen Hill and David Neubelt\n// code: https://github.com/selfshadow/ltc_code/\n\nvec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {\n\n\tconst float LUT_SIZE = 64.0;\n\tconst float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n\tconst float LUT_BIAS = 0.5 / LUT_SIZE;\n\n\tfloat dotNV = saturate( dot( N, V ) );\n\n\t// texture parameterized by sqrt( GGX alpha ) and sqrt( 1 - cos( theta ) )\n\tvec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );\n\n\tuv = uv * LUT_SCALE + LUT_BIAS;\n\n\treturn uv;\n\n}\n\nfloat LTC_ClippedSphereFormFactor( const in vec3 f ) {\n\n\t// Real-Time Area Lighting: a Journey from Research to Production (p.102)\n\t// An approximation of the form factor of a horizon-clipped rectangle.\n\n\tfloat l = length( f );\n\n\treturn max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );\n\n}\n\nvec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {\n\n\tfloat x = dot( v1, v2 );\n\n\tfloat y = abs( x );\n\n\t// rational polynomial approximation to theta / sin( theta ) / 2PI\n\tfloat a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;\n\tfloat b = 3.4175940 + ( 4.1616724 + y ) * y;\n\tfloat v = a / b;\n\n\tfloat theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;\n\n\treturn cross( v1, v2 ) * theta_sintheta;\n\n}\n\nvec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {\n\n\t// bail if point is on back side of plane of light\n\t// assumes ccw winding order of light vertices\n\tvec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];\n\tvec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];\n\tvec3 lightNormal = cross( v1, v2 );\n\n\tif( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );\n\n\t// construct orthonormal basis around N\n\tvec3 T1, T2;\n\tT1 = normalize( V - N * dot( V, N ) );\n\tT2 = - cross( N, T1 ); // negated from paper; possibly due to a different handedness of world coordinate system\n\n\t// compute transform\n\tmat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );\n\n\t// transform rect\n\tvec3 coords[ 4 ];\n\tcoords[ 0 ] = mat * ( rectCoords[ 0 ] - P );\n\tcoords[ 1 ] = mat * ( rectCoords[ 1 ] - P );\n\tcoords[ 2 ] = mat * ( rectCoords[ 2 ] - P );\n\tcoords[ 3 ] = mat * ( rectCoords[ 3 ] - P );\n\n\t// project rect onto sphere\n\tcoords[ 0 ] = normalize( coords[ 0 ] );\n\tcoords[ 1 ] = normalize( coords[ 1 ] );\n\tcoords[ 2 ] = normalize( coords[ 2 ] );\n\tcoords[ 3 ] = normalize( coords[ 3 ] );\n\n\t// calculate vector form factor\n\tvec3 vectorFormFactor = vec3( 0.0 );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );\n\tvectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );\n\n\t// adjust for horizon clipping\n\tfloat result = LTC_ClippedSphereFormFactor( vectorFormFactor );\n\n/*\n\t// alternate method of adjusting for horizon clipping (see reference)\n\t// refactoring required\n\tfloat len = length( vectorFormFactor );\n\tfloat z = vectorFormFactor.z / len;\n\n\tconst float LUT_SIZE = 64.0;\n\tconst float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;\n\tconst float LUT_BIAS = 0.5 / LUT_SIZE;\n\n\t// tabulated horizon-clipped sphere, apparently...\n\tvec2 uv = vec2( z * 0.5 + 0.5, len );\n\tuv = uv * LUT_SCALE + LUT_BIAS;\n\n\tfloat scale = texture2D( ltc_2, uv ).w;\n\n\tfloat result = len * scale;\n*/\n\n\treturn vec3( result );\n\n}\n\n// End Rect Area Light\n\n#if defined( USE_SHEEN )\n\n// https://github.com/google/filament/blob/master/shaders/src/brdf.fs\nfloat D_Charlie( float roughness, float dotNH ) {\n\n\tfloat alpha = pow2( roughness );\n\n\t// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF"\n\tfloat invAlpha = 1.0 / alpha;\n\tfloat cos2h = dotNH * dotNH;\n\tfloat sin2h = max( 1.0 - cos2h, 0.0078125 ); // 2^(-14/2), so sin2h^2 > 0 in fp16\n\n\treturn ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );\n\n}\n\n// https://github.com/google/filament/blob/master/shaders/src/brdf.fs\nfloat V_Neubelt( float dotNV, float dotNL ) {\n\n\t// Neubelt and Pettineo 2013, "Crafting a Next-gen Material Pipeline for The Order: 1886"\n\treturn saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );\n\n}\n\nvec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {\n\n\tvec3 halfDir = normalize( lightDir + viewDir );\n\n\tfloat dotNL = saturate( dot( normal, lightDir ) );\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\tfloat dotNH = saturate( dot( normal, halfDir ) );\n\n\tfloat D = D_Charlie( sheenRoughness, dotNH );\n\tfloat V = V_Neubelt( dotNV, dotNL );\n\n\treturn sheenColor * ( D * V );\n\n}\n\n#endif\n\n// This is a curve-fit approximation to the "Charlie sheen" BRDF integrated over the hemisphere from\n// Estevez and Kulla 2017, "Production Friendly Microfacet Sheen BRDF". The analysis can be found\n// in the Sheen section of https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing\nfloat IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\n\tfloat r2 = roughness * roughness;\n\n\tfloat a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;\n\n\tfloat b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;\n\n\tfloat DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );\n\n\treturn saturate( DG * RECIPROCAL_PI );\n\n}\n\n// Analytical approximation of the DFG LUT, one half of the\n// split-sum approximation used in indirect specular lighting.\n// via \'environmentBRDF\' from "Physically Based Shading on Mobile"\n// https://www.unrealengine.com/blog/physically-based-shading-on-mobile\nvec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {\n\n\tfloat dotNV = saturate( dot( normal, viewDir ) );\n\n\tconst vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );\n\n\tconst vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );\n\n\tvec4 r = roughness * c0 + c1;\n\n\tfloat a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;\n\n\tvec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;\n\n\treturn fab;\n\n}\n\nvec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {\n\n\tvec2 fab = DFGApprox( normal, viewDir, roughness );\n\n\treturn specularColor * fab.x + specularF90 * fab.y;\n\n}\n\n// Fdez-Agüera\'s "Multiple-Scattering Microfacet Model for Real-Time Image Based Lighting"\n// Approximates multiscattering in order to preserve energy.\n// http://www.jcgt.org/published/0008/01/03/\n#ifdef USE_IRIDESCENCE\nvoid computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#else\nvoid computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {\n#endif\n\n\tvec2 fab = DFGApprox( normal, viewDir, roughness );\n\n\t#ifdef USE_IRIDESCENCE\n\n\t\tvec3 Fr = mix( specularColor, iridescenceF0, iridescence );\n\n\t#else\n\n\t\tvec3 Fr = specularColor;\n\n\t#endif\n\n\tvec3 FssEss = Fr * fab.x + specularF90 * fab.y;\n\n\tfloat Ess = fab.x + fab.y;\n\tfloat Ems = 1.0 - Ess;\n\n\tvec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619; // 1/21\n\tvec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );\n\n\tsingleScatter += FssEss;\n\tmultiScatter += Fms * Ems;\n\n}\n\n#if NUM_RECT_AREA_LIGHTS > 0\n\n\tvoid RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\n\t\tvec3 normal = geometryNormal;\n\t\tvec3 viewDir = geometryViewDir;\n\t\tvec3 position = geometryPosition;\n\t\tvec3 lightPos = rectAreaLight.position;\n\t\tvec3 halfWidth = rectAreaLight.halfWidth;\n\t\tvec3 halfHeight = rectAreaLight.halfHeight;\n\t\tvec3 lightColor = rectAreaLight.color;\n\t\tfloat roughness = material.roughness;\n\n\t\tvec3 rectCoords[ 4 ];\n\t\trectCoords[ 0 ] = lightPos + halfWidth - halfHeight; // counterclockwise; light shines in local neg z direction\n\t\trectCoords[ 1 ] = lightPos - halfWidth - halfHeight;\n\t\trectCoords[ 2 ] = lightPos - halfWidth + halfHeight;\n\t\trectCoords[ 3 ] = lightPos + halfWidth + halfHeight;\n\n\t\tvec2 uv = LTC_Uv( normal, viewDir, roughness );\n\n\t\tvec4 t1 = texture2D( ltc_1, uv );\n\t\tvec4 t2 = texture2D( ltc_2, uv );\n\n\t\tmat3 mInv = mat3(\n\t\t\tvec3( t1.x, 0, t1.y ),\n\t\t\tvec3(    0, 1,    0 ),\n\t\t\tvec3( t1.z, 0, t1.w )\n\t\t);\n\n\t\t// LTC Fresnel Approximation by Stephen Hill\n\t\t// http://blog.selfshadow.com/publications/s2016-advances/s2016_ltc_fresnel.pdf\n\t\tvec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );\n\n\t\treflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );\n\n\t\treflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );\n\n\t}\n\n#endif\n\nvoid RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\n\tfloat dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\n\tvec3 irradiance = dotNL * directLight.color;\n\n\t#ifdef USE_CLEARCOAT\n\n\t\tfloat dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );\n\n\t\tvec3 ccIrradiance = dotNLcc * directLight.color;\n\n\t\tclearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );\n\n\t#endif\n\n\t#ifdef USE_SHEEN\n\n\t\tsheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );\n\n\t#endif\n\n\treflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}\n\nvoid RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n\n\treflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n\n}\n\nvoid RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {\n\n\t#ifdef USE_CLEARCOAT\n\n\t\tclearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );\n\n\t#endif\n\n\t#ifdef USE_SHEEN\n\n\t\tsheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );\n\n\t#endif\n\n\t// Both indirect specular and indirect diffuse light accumulate here\n\n\tvec3 singleScattering = vec3( 0.0 );\n\tvec3 multiScattering = vec3( 0.0 );\n\tvec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n\n\t#ifdef USE_IRIDESCENCE\n\n\t\tcomputeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );\n\n\t#else\n\n\t\tcomputeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );\n\n\t#endif\n\n\tvec3 totalScattering = singleScattering + multiScattering;\n\tvec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );\n\n\treflectedLight.indirectSpecular += radiance * singleScattering;\n\treflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;\n\n\treflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;\n\n}\n\n#define RE_Direct\t\t\t\tRE_Direct_Physical\n#define RE_Direct_RectArea\t\tRE_Direct_RectArea_Physical\n#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Physical\n#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical\n\n// ref: https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf\nfloat computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {\n\n\treturn saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );\n\n}\n',
    lights_fragment_begin:
      '\n/**\n * This is a template that can be used to light a material, it uses pluggable\n * RenderEquations (RE)for specific lighting scenarios.\n *\n * Instructions for use:\n * - Ensure that both RE_Direct, RE_IndirectDiffuse and RE_IndirectSpecular are defined\n * - Create a material parameter that is to be passed as the third parameter to your lighting functions.\n *\n * TODO:\n * - Add area light support.\n * - Add sphere light support.\n * - Add diffuse light probe (irradiance cubemap) support.\n */\n\nvec3 geometryPosition = - vViewPosition;\nvec3 geometryNormal = normal;\nvec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );\n\nvec3 geometryClearcoatNormal = vec3( 0.0 );\n\n#ifdef USE_CLEARCOAT\n\n\tgeometryClearcoatNormal = clearcoatNormal;\n\n#endif\n\n#ifdef USE_IRIDESCENCE\n\n\tfloat dotNVi = saturate( dot( normal, geometryViewDir ) );\n\n\tif ( material.iridescenceThickness == 0.0 ) {\n\n\t\tmaterial.iridescence = 0.0;\n\n\t} else {\n\n\t\tmaterial.iridescence = saturate( material.iridescence );\n\n\t}\n\n\tif ( material.iridescence > 0.0 ) {\n\n\t\tmaterial.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );\n\n\t\t// Iridescence F0 approximation\n\t\tmaterial.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );\n\n\t}\n\n#endif\n\nIncidentLight directLight;\n\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\n\n\tPointLight pointLight;\n\t#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0\n\tPointLightShadow pointLightShadow;\n\t#endif\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {\n\n\t\tpointLight = pointLights[ i ];\n\n\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );\n\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )\n\t\tpointLightShadow = pointLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;\n\t\t#endif\n\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )\n\n\tSpotLight spotLight;\n\tvec4 spotColor;\n\tvec3 spotLightCoord;\n\tbool inSpotLightMap;\n\n\t#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0\n\tSpotLightShadow spotLightShadow;\n\t#endif\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {\n\n\t\tspotLight = spotLights[ i ];\n\n\t\tgetSpotLightInfo( spotLight, geometryPosition, directLight );\n\n\t\t// spot lights are ordered [shadows with maps, shadows without maps, maps without shadows, none]\n\t\t#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n\t\t#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX\n\t\t#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\t#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS\n\t\t#else\n\t\t#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )\n\t\t#endif\n\n\t\t#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )\n\t\t\tspotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;\n\t\t\tinSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );\n\t\t\tspotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );\n\t\t\tdirectLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;\n\t\t#endif\n\n\t\t#undef SPOT_LIGHT_MAP_INDEX\n\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\tspotLightShadow = spotLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n\t\t#endif\n\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\n\n\tDirectionalLight directionalLight;\n\t#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n\tDirectionalLightShadow directionalLightShadow;\n\t#endif\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {\n\n\t\tdirectionalLight = directionalLights[ i ];\n\n\t\tgetDirectionalLightInfo( directionalLight, directLight );\n\n\t\t#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectionalLightShadow = directionalLightShadows[ i ];\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\t#endif\n\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )\n\n\tRectAreaLight rectAreaLight;\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {\n\n\t\trectAreaLight = rectAreaLights[ i ];\n\t\tRE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if defined( RE_IndirectDiffuse )\n\n\tvec3 iblIrradiance = vec3( 0.0 );\n\n\tvec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n\n\t#if defined( USE_LIGHT_PROBES )\n\n\t\tirradiance += getLightProbeIrradiance( lightProbe, geometryNormal );\n\n\t#endif\n\n\t#if ( NUM_HEMI_LIGHTS > 0 )\n\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {\n\n\t\t\tirradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );\n\n\t\t}\n\t\t#pragma unroll_loop_end\n\n\t#endif\n\n#endif\n\n#if defined( RE_IndirectSpecular )\n\n\tvec3 radiance = vec3( 0.0 );\n\tvec3 clearcoatRadiance = vec3( 0.0 );\n\n#endif\n',
    lights_fragment_maps:
      '\n#if defined( RE_IndirectDiffuse )\n\n\t#ifdef USE_LIGHTMAP\n\n\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n\t\tvec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;\n\n\t\tirradiance += lightMapIrradiance;\n\n\t#endif\n\n\t#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )\n\n\t\tiblIrradiance += getIBLIrradiance( geometryNormal );\n\n\t#endif\n\n#endif\n\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\n\n\t#ifdef USE_ANISOTROPY\n\n\t\tradiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );\n\n\t#else\n\n\t\tradiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );\n\n\t#endif\n\n\t#ifdef USE_CLEARCOAT\n\n\t\tclearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );\n\n\t#endif\n\n#endif\n',
    lights_fragment_end:
      '\n#if defined( RE_IndirectDiffuse )\n\n\tRE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n#endif\n\n#if defined( RE_IndirectSpecular )\n\n\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n#endif\n',
    logdepthbuf_fragment:
      '\n#if defined( USE_LOGDEPTHBUF )\n\n\t// Doing a strict comparison with == 1.0 can cause noise artifacts\n\t// on some platforms. See issue #17623.\n\tgl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;\n\n#endif\n',
    logdepthbuf_pars_fragment:
      '\n#if defined( USE_LOGDEPTHBUF )\n\n\tuniform float logDepthBufFC;\n\tvarying float vFragDepth;\n\tvarying float vIsPerspective;\n\n#endif\n',
    logdepthbuf_pars_vertex:
      '\n#ifdef USE_LOGDEPTHBUF\n\n\tvarying float vFragDepth;\n\tvarying float vIsPerspective;\n\n#endif\n',
    logdepthbuf_vertex:
      '\n#ifdef USE_LOGDEPTHBUF\n\n\tvFragDepth = 1.0 + gl_Position.w;\n\tvIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );\n\n#endif\n',
    map_fragment:
      '\n#ifdef USE_MAP\n\n\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );\n\n\t#ifdef DECODE_VIDEO_TEXTURE\n\n\t\t// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)\n\n\t\tsampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );\n\n\t#endif\n\n\tdiffuseColor *= sampledDiffuseColor;\n\n#endif\n',
    map_pars_fragment: '\n#ifdef USE_MAP\n\n\tuniform sampler2D map;\n\n#endif\n',
    map_particle_fragment:
      '\n#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n\n\t#if defined( USE_POINTS_UV )\n\n\t\tvec2 uv = vUv;\n\n\t#else\n\n\t\tvec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;\n\n\t#endif\n\n#endif\n\n#ifdef USE_MAP\n\n\tdiffuseColor *= texture2D( map, uv );\n\n#endif\n\n#ifdef USE_ALPHAMAP\n\n\tdiffuseColor.a *= texture2D( alphaMap, uv ).g;\n\n#endif\n',
    map_particle_pars_fragment:
      '\n#if defined( USE_POINTS_UV )\n\n\tvarying vec2 vUv;\n\n#else\n\n\t#if defined( USE_MAP ) || defined( USE_ALPHAMAP )\n\n\t\tuniform mat3 uvTransform;\n\n\t#endif\n\n#endif\n\n#ifdef USE_MAP\n\n\tuniform sampler2D map;\n\n#endif\n\n#ifdef USE_ALPHAMAP\n\n\tuniform sampler2D alphaMap;\n\n#endif\n',
    metalnessmap_fragment:
      '\nfloat metalnessFactor = metalness;\n\n#ifdef USE_METALNESSMAP\n\n\tvec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );\n\n\t// reads channel B, compatible with a combined OcclusionRoughnessMetallic (RGB) texture\n\tmetalnessFactor *= texelMetalness.b;\n\n#endif\n',
    metalnessmap_pars_fragment: '\n#ifdef USE_METALNESSMAP\n\n\tuniform sampler2D metalnessMap;\n\n#endif\n',
    morphinstance_vertex:
      '\n#ifdef USE_INSTANCING_MORPH\n\n\tfloat morphTargetInfluences[ MORPHTARGETS_COUNT ];\n\n\tfloat morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;\n\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\n\t\tmorphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;\n\n\t}\n#endif\n',
    morphcolor_vertex:
      '\n#if defined( USE_MORPHCOLORS )\n\n\t// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:\n\t// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)\n\t// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting\n\tvColor *= morphTargetBaseInfluence;\n\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\n\t\t#if defined( USE_COLOR_ALPHA )\n\n\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];\n\n\t\t#elif defined( USE_COLOR )\n\n\t\t\tif ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];\n\n\t\t#endif\n\n\t}\n\n#endif\n',
    morphnormal_vertex:
      '\n#ifdef USE_MORPHNORMALS\n\n\t// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:\n\t// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in normal = sum((target - base) * influence)\n\t// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting\n\tobjectNormal *= morphTargetBaseInfluence;\n\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\n\t\tif ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];\n\n\t}\n\n#endif\n',
    morphtarget_pars_vertex:
      '\n#ifdef USE_MORPHTARGETS\n\n\t#ifndef USE_INSTANCING_MORPH\n\n\t\tuniform float morphTargetBaseInfluence;\n\t\tuniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];\n\n\t#endif\n\n\tuniform sampler2DArray morphTargetsTexture;\n\tuniform ivec2 morphTargetsTextureSize;\n\n\tvec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {\n\n\t\tint texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;\n\t\tint y = texelIndex / morphTargetsTextureSize.x;\n\t\tint x = texelIndex - y * morphTargetsTextureSize.x;\n\n\t\tivec3 morphUV = ivec3( x, y, morphTargetIndex );\n\t\treturn texelFetch( morphTargetsTexture, morphUV, 0 );\n\n\t}\n\n#endif\n',
    morphtarget_vertex:
      '\n#ifdef USE_MORPHTARGETS\n\n\t// morphTargetBaseInfluence is set based on BufferGeometry.morphTargetsRelative value:\n\t// When morphTargetsRelative is false, this is set to 1 - sum(influences); this results in position = sum((target - base) * influence)\n\t// When morphTargetsRelative is true, this is set to 1; as a result, all morph targets are simply added to the base after weighting\n\ttransformed *= morphTargetBaseInfluence;\n\n\tfor ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {\n\n\t\tif ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];\n\n\t}\n\n#endif\n',
    normal_fragment_begin:
      '\nfloat faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\n\n#ifdef FLAT_SHADED\n\n\tvec3 fdx = dFdx( vViewPosition );\n\tvec3 fdy = dFdy( vViewPosition );\n\tvec3 normal = normalize( cross( fdx, fdy ) );\n\n#else\n\n\tvec3 normal = normalize( vNormal );\n\n\t#ifdef DOUBLE_SIDED\n\n\t\tnormal *= faceDirection;\n\n\t#endif\n\n#endif\n\n#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )\n\n\t#ifdef USE_TANGENT\n\n\t\tmat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n\n\t#else\n\n\t\tmat3 tbn = getTangentFrame( - vViewPosition, normal,\n\t\t#if defined( USE_NORMALMAP )\n\t\t\tvNormalMapUv\n\t\t#elif defined( USE_CLEARCOAT_NORMALMAP )\n\t\t\tvClearcoatNormalMapUv\n\t\t#else\n\t\t\tvUv\n\t\t#endif\n\t\t);\n\n\t#endif\n\n\t#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n\n\t\ttbn[0] *= faceDirection;\n\t\ttbn[1] *= faceDirection;\n\n\t#endif\n\n#endif\n\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\t#ifdef USE_TANGENT\n\n\t\tmat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );\n\n\t#else\n\n\t\tmat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );\n\n\t#endif\n\n\t#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )\n\n\t\ttbn2[0] *= faceDirection;\n\t\ttbn2[1] *= faceDirection;\n\n\t#endif\n\n#endif\n\n// non perturbed normal for clearcoat among others\n\nvec3 nonPerturbedNormal = normal;\n\n',
    normal_fragment_maps:
      '\n\n#ifdef USE_NORMALMAP_OBJECTSPACE\n\n\tnormal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals\n\n\t#ifdef FLIP_SIDED\n\n\t\tnormal = - normal;\n\n\t#endif\n\n\t#ifdef DOUBLE_SIDED\n\n\t\tnormal = normal * faceDirection;\n\n\t#endif\n\n\tnormal = normalize( normalMatrix * normal );\n\n#elif defined( USE_NORMALMAP_TANGENTSPACE )\n\n\tvec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;\n\tmapN.xy *= normalScale;\n\n\tnormal = normalize( tbn * mapN );\n\n#elif defined( USE_BUMPMAP )\n\n\tnormal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );\n\n#endif\n',
    normal_pars_fragment:
      '\n#ifndef FLAT_SHADED\n\n\tvarying vec3 vNormal;\n\n\t#ifdef USE_TANGENT\n\n\t\tvarying vec3 vTangent;\n\t\tvarying vec3 vBitangent;\n\n\t#endif\n\n#endif\n',
    normal_pars_vertex:
      '\n#ifndef FLAT_SHADED\n\n\tvarying vec3 vNormal;\n\n\t#ifdef USE_TANGENT\n\n\t\tvarying vec3 vTangent;\n\t\tvarying vec3 vBitangent;\n\n\t#endif\n\n#endif\n',
    normal_vertex:
      '\n#ifndef FLAT_SHADED // normal is computed with derivatives when FLAT_SHADED\n\n\tvNormal = normalize( transformedNormal );\n\n\t#ifdef USE_TANGENT\n\n\t\tvTangent = normalize( transformedTangent );\n\t\tvBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );\n\n\t#endif\n\n#endif\n',
    normalmap_pars_fragment:
      '\n#ifdef USE_NORMALMAP\n\n\tuniform sampler2D normalMap;\n\tuniform vec2 normalScale;\n\n#endif\n\n#ifdef USE_NORMALMAP_OBJECTSPACE\n\n\tuniform mat3 normalMatrix;\n\n#endif\n\n#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )\n\n\t// Normal Mapping Without Precomputed Tangents\n\t// http://www.thetenthplanet.de/archives/1180\n\n\tmat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {\n\n\t\tvec3 q0 = dFdx( eye_pos.xyz );\n\t\tvec3 q1 = dFdy( eye_pos.xyz );\n\t\tvec2 st0 = dFdx( uv.st );\n\t\tvec2 st1 = dFdy( uv.st );\n\n\t\tvec3 N = surf_norm; // normalized\n\n\t\tvec3 q1perp = cross( q1, N );\n\t\tvec3 q0perp = cross( N, q0 );\n\n\t\tvec3 T = q1perp * st0.x + q0perp * st1.x;\n\t\tvec3 B = q1perp * st0.y + q0perp * st1.y;\n\n\t\tfloat det = max( dot( T, T ), dot( B, B ) );\n\t\tfloat scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );\n\n\t\treturn mat3( T * scale, B * scale, N );\n\n\t}\n\n#endif\n',
    clearcoat_normal_fragment_begin:
      '\n#ifdef USE_CLEARCOAT\n\n\tvec3 clearcoatNormal = nonPerturbedNormal;\n\n#endif\n',
    clearcoat_normal_fragment_maps:
      '\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\tvec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;\n\tclearcoatMapN.xy *= clearcoatNormalScale;\n\n\tclearcoatNormal = normalize( tbn2 * clearcoatMapN );\n\n#endif\n',
    clearcoat_pars_fragment:
      '\n\n#ifdef USE_CLEARCOATMAP\n\n\tuniform sampler2D clearcoatMap;\n\n#endif\n\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\tuniform sampler2D clearcoatNormalMap;\n\tuniform vec2 clearcoatNormalScale;\n\n#endif\n\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\n\tuniform sampler2D clearcoatRoughnessMap;\n\n#endif\n',
    iridescence_pars_fragment:
      '\n\n#ifdef USE_IRIDESCENCEMAP\n\n\tuniform sampler2D iridescenceMap;\n\n#endif\n\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\n\tuniform sampler2D iridescenceThicknessMap;\n\n#endif\n',
    opaque_fragment:
      '\n#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= material.transmissionAlpha;\n#endif\n\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );\n',
    packing:
      '\nvec3 packNormalToRGB( const in vec3 normal ) {\n\treturn normalize( normal ) * 0.5 + 0.5;\n}\n\nvec3 unpackRGBToNormal( const in vec3 rgb ) {\n\treturn 2.0 * rgb.xyz - 1.0;\n}\n\nconst float PackUpscale = 256. / 255.; // fraction -> 0..1 (including 1)\nconst float UnpackDownscale = 255. / 256.; // 0..1 -> fraction (excluding 1)\nconst float ShiftRight8 = 1. / 256.;\nconst float Inv255 = 1. / 255.;\n\nconst vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );\n\nconst vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );\nconst vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );\nconst vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );\n\nvec4 packDepthToRGBA( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec4( 0., 0., 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec4( 1., 1., 1., 1. );\n\tfloat vuf;\n\tfloat af = modf( v * PackFactors.a, vuf );\n\tfloat bf = modf( vuf * ShiftRight8, vuf );\n\tfloat gf = modf( vuf * ShiftRight8, vuf );\n\treturn vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );\n}\n\nvec3 packDepthToRGB( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec3( 0., 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec3( 1., 1., 1. );\n\tfloat vuf;\n\tfloat bf = modf( v * PackFactors.b, vuf );\n\tfloat gf = modf( vuf * ShiftRight8, vuf );\n\t// the 0.9999 tweak is unimportant, very tiny empirical improvement\n\t// return vec3( vuf * Inv255, gf * PackUpscale, bf * 0.9999 );\n\treturn vec3( vuf * Inv255, gf * PackUpscale, bf );\n}\n\nvec2 packDepthToRG( const in float v ) {\n\tif( v <= 0.0 )\n\t\treturn vec2( 0., 0. );\n\tif( v >= 1.0 )\n\t\treturn vec2( 1., 1. );\n\tfloat vuf;\n\tfloat gf = modf( v * 256., vuf );\n\treturn vec2( vuf * Inv255, gf );\n}\n\nfloat unpackRGBAToDepth( const in vec4 v ) {\n\treturn dot( v, UnpackFactors4 );\n}\n\nfloat unpackRGBToDepth( const in vec3 v ) {\n\treturn dot( v, UnpackFactors3 );\n}\n\nfloat unpackRGToDepth( const in vec2 v ) {\n\treturn v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;\n}\n\nvec4 pack2HalfToRGBA( const in vec2 v ) {\n\tvec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );\n\treturn vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );\n}\n\nvec2 unpackRGBATo2Half( const in vec4 v ) {\n\treturn vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );\n}\n\n// NOTE: viewZ, the z-coordinate in camera space, is negative for points in front of the camera\n\nfloat viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {\n\t// -near maps to 0; -far maps to 1\n\treturn ( viewZ + near ) / ( near - far );\n}\n\nfloat orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {\n\t// maps orthographic depth in [ 0, 1 ] to viewZ\n\treturn depth * ( near - far ) - near;\n}\n\n// NOTE: https://twitter.com/gonnavis/status/1377183786949959682\n\nfloat viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {\n\t// -near maps to 0; -far maps to 1\n\treturn ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );\n}\n\nfloat perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {\n\t// maps perspective depth in [ 0, 1 ] to viewZ\n\treturn ( near * far ) / ( ( far - near ) * depth - far );\n}\n',
    premultiplied_alpha_fragment:
      '\n#ifdef PREMULTIPLIED_ALPHA\n\n\t// Get normal blending with premultipled, use with CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation.\n\tgl_FragColor.rgb *= gl_FragColor.a;\n\n#endif\n',
    project_vertex:
      '\nvec4 mvPosition = vec4( transformed, 1.0 );\n\n#ifdef USE_BATCHING\n\n\tmvPosition = batchingMatrix * mvPosition;\n\n#endif\n\n#ifdef USE_INSTANCING\n\n\tmvPosition = instanceMatrix * mvPosition;\n\n#endif\n\nmvPosition = modelViewMatrix * mvPosition;\n\ngl_Position = projectionMatrix * mvPosition;\n',
    dithering_fragment: '\n#ifdef DITHERING\n\n\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );\n\n#endif\n',
    dithering_pars_fragment:
      '\n#ifdef DITHERING\n\n\t// based on https://www.shadertoy.com/view/MslGR8\n\tvec3 dithering( vec3 color ) {\n\t\t//Calculate grid position\n\t\tfloat grid_position = rand( gl_FragCoord.xy );\n\n\t\t//Shift the individual colors differently, thus making it even harder to see the dithering pattern\n\t\tvec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );\n\n\t\t//modify shift according to grid position.\n\t\tdither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );\n\n\t\t//shift the color by dither_shift\n\t\treturn color + dither_shift_RGB;\n\t}\n\n#endif\n',
    roughnessmap_fragment:
      '\nfloat roughnessFactor = roughness;\n\n#ifdef USE_ROUGHNESSMAP\n\n\tvec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );\n\n\t// reads channel G, compatible with a combined OcclusionRoughnessMetallic (RGB) texture\n\troughnessFactor *= texelRoughness.g;\n\n#endif\n',
    roughnessmap_pars_fragment: '\n#ifdef USE_ROUGHNESSMAP\n\n\tuniform sampler2D roughnessMap;\n\n#endif\n',
    shadowmap_pars_fragment:
      '\n#if NUM_SPOT_LIGHT_COORDS > 0\n\n\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n\n#endif\n\n#if NUM_SPOT_LIGHT_MAPS > 0\n\n\tuniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];\n\n#endif\n\n#ifdef USE_SHADOWMAP\n\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\n\t\tuniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n\n\t\tstruct DirectionalLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\n\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\n\t\tuniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];\n\n\t\tstruct SpotLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\n\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\n\t\tuniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n\n\t\tstruct PointLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t\tfloat shadowCameraNear;\n\t\t\tfloat shadowCameraFar;\n\t\t};\n\n\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t/*\n\t#if NUM_RECT_AREA_LIGHTS > 0\n\n\t\t// TODO (abelnation): create uniforms for area light shadows\n\n\t#endif\n\t*/\n\n\tfloat texture2DCompare( sampler2D depths, vec2 uv, float compare ) {\n\n\t\treturn step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );\n\n\t}\n\n\tvec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {\n\n\t\treturn unpackRGBATo2Half( texture2D( shadow, uv ) );\n\n\t}\n\n\tfloat VSMShadow (sampler2D shadow, vec2 uv, float compare ){\n\n\t\tfloat occlusion = 1.0;\n\n\t\tvec2 distribution = texture2DDistribution( shadow, uv );\n\n\t\tfloat hard_shadow = step( compare , distribution.x ); // Hard Shadow\n\n\t\tif (hard_shadow != 1.0 ) {\n\n\t\t\tfloat distance = compare - distribution.x ;\n\t\t\tfloat variance = max( 0.00000, distribution.y * distribution.y );\n\t\t\tfloat softness_probability = variance / (variance + distance * distance ); // Chebeyshevs inequality\n\t\t\tsoftness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 ); // 0.3 reduces light bleed\n\t\t\tocclusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );\n\n\t\t}\n\t\treturn occlusion;\n\n\t}\n\n\tfloat getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n\n\t\tfloat shadow = 1.0;\n\n\t\tshadowCoord.xyz /= shadowCoord.w;\n\t\tshadowCoord.z += shadowBias;\n\n\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;\n\t\tbool frustumTest = inFrustum && shadowCoord.z <= 1.0;\n\n\t\tif ( frustumTest ) {\n\n\t\t#if defined( SHADOWMAP_TYPE_PCF )\n\n\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n\n\t\t\tfloat dx0 = - texelSize.x * shadowRadius;\n\t\t\tfloat dy0 = - texelSize.y * shadowRadius;\n\t\t\tfloat dx1 = + texelSize.x * shadowRadius;\n\t\t\tfloat dy1 = + texelSize.y * shadowRadius;\n\t\t\tfloat dx2 = dx0 / 2.0;\n\t\t\tfloat dy2 = dy0 / 2.0;\n\t\t\tfloat dx3 = dx1 / 2.0;\n\t\t\tfloat dy3 = dy1 / 2.0;\n\n\t\t\tshadow = (\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )\n\t\t\t) * ( 1.0 / 17.0 );\n\n\t\t#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n\n\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n\t\t\tfloat dx = texelSize.x;\n\t\t\tfloat dy = texelSize.y;\n\n\t\t\tvec2 uv = shadowCoord.xy;\n\t\t\tvec2 f = fract( uv * shadowMapSize + 0.5 );\n\t\t\tuv -= f * texelSize;\n\n\t\t\tshadow = (\n\t\t\t\ttexture2DCompare( shadowMap, uv, shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +\n\t\t\t\ttexture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),\n\t\t\t\t\t f.x ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),\n\t\t\t\t\t f.x ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t f.y ) +\n\t\t\t\tmix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t f.y ) +\n\t\t\t\tmix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t\t  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),\n\t\t\t\t\t\t  f.x ),\n\t\t\t\t\t mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t\t  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),\n\t\t\t\t\t\t  f.x ),\n\t\t\t\t\t f.y )\n\t\t\t) * ( 1.0 / 9.0 );\n\n\t\t#elif defined( SHADOWMAP_TYPE_VSM )\n\n\t\t\tshadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );\n\n\t\t#else // no percentage-closer filtering:\n\n\t\t\tshadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n\n\t\t#endif\n\n\t\t}\n\n\t\treturn mix( 1.0, shadow, shadowIntensity );\n\n\t}\n\n\t// cubeToUV() maps a 3D direction vector suitable for cube texture mapping to a 2D\n\t// vector suitable for 2D texture mapping. This code uses the following layout for the\n\t// 2D texture:\n\t//\n\t// xzXZ\n\t//  y Y\n\t//\n\t// Y - Positive y direction\n\t// y - Negative y direction\n\t// X - Positive x direction\n\t// x - Negative x direction\n\t// Z - Positive z direction\n\t// z - Negative z direction\n\t//\n\t// Source and test bed:\n\t// https://gist.github.com/tschw/da10c43c467ce8afd0c4\n\n\tvec2 cubeToUV( vec3 v, float texelSizeY ) {\n\n\t\t// Number of texels to avoid at the edge of each square\n\n\t\tvec3 absV = abs( v );\n\n\t\t// Intersect unit cube\n\n\t\tfloat scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );\n\t\tabsV *= scaleToCube;\n\n\t\t// Apply scale to avoid seams\n\n\t\t// two texels less per square (one texel will do for NEAREST)\n\t\tv *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );\n\n\t\t// Unwrap\n\n\t\t// space: -1 ... 1 range for each square\n\t\t//\n\t\t// #X##\t\tdim    := ( 4 , 2 )\n\t\t//  # #\t\tcenter := ( 1 , 1 )\n\n\t\tvec2 planar = v.xy;\n\n\t\tfloat almostATexel = 1.5 * texelSizeY;\n\t\tfloat almostOne = 1.0 - almostATexel;\n\n\t\tif ( absV.z >= almostOne ) {\n\n\t\t\tif ( v.z > 0.0 )\n\t\t\t\tplanar.x = 4.0 - v.x;\n\n\t\t} else if ( absV.x >= almostOne ) {\n\n\t\t\tfloat signX = sign( v.x );\n\t\t\tplanar.x = v.z * signX + 2.0 * signX;\n\n\t\t} else if ( absV.y >= almostOne ) {\n\n\t\t\tfloat signY = sign( v.y );\n\t\t\tplanar.x = v.x + 2.0 * signY + 2.0;\n\t\t\tplanar.y = v.z * signY - 2.0;\n\n\t\t}\n\n\t\t// Transform to UV space\n\n\t\t// scale := 0.5 / dim\n\t\t// translate := ( center + 0.5 ) / dim\n\t\treturn vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );\n\n\t}\n\n\tfloat getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {\n\n\t\tfloat shadow = 1.0;\n\n\t\t// for point lights, the uniform @vShadowCoord is re-purposed to hold\n\t\t// the vector from the light to the world-space position of the fragment.\n\t\tvec3 lightToPosition = shadowCoord.xyz;\n\t\t\n\t\tfloat lightToPositionLength = length( lightToPosition );\n\n\t\tif ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {\n\n\t\t\t// dp = normalized distance from light to fragment position\n\t\t\tfloat dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear ); // need to clamp?\n\t\t\tdp += shadowBias;\n\n\t\t\t// bd3D = base direction 3D\n\t\t\tvec3 bd3D = normalize( lightToPosition );\n\n\t\t\tvec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );\n\n\t\t\t#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )\n\n\t\t\t\tvec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;\n\n\t\t\t\tshadow = (\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +\n\t\t\t\t\ttexture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )\n\t\t\t\t) * ( 1.0 / 9.0 );\n\n\t\t\t#else // no percentage-closer filtering\n\n\t\t\t\tshadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );\n\n\t\t\t#endif\n\n\t\t}\n\n\t\treturn mix( 1.0, shadow, shadowIntensity );\n\n\t}\n\n#endif\n',
    shadowmap_pars_vertex:
      '\n\n#if NUM_SPOT_LIGHT_COORDS > 0\n\n\tuniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];\n\tvarying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];\n\n#endif\n\n#ifdef USE_SHADOWMAP\n\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\n\t\tuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n\t\tvarying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n\n\t\tstruct DirectionalLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\n\t\tuniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\n\t\tstruct SpotLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t};\n\n\t\tuniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\n\t\tuniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];\n\t\tvarying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];\n\n\t\tstruct PointLightShadow {\n\t\t\tfloat shadowIntensity;\n\t\t\tfloat shadowBias;\n\t\t\tfloat shadowNormalBias;\n\t\t\tfloat shadowRadius;\n\t\t\tvec2 shadowMapSize;\n\t\t\tfloat shadowCameraNear;\n\t\t\tfloat shadowCameraFar;\n\t\t};\n\n\t\tuniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];\n\n\t#endif\n\n\t/*\n\t#if NUM_RECT_AREA_LIGHTS > 0\n\n\t\t// TODO (abelnation): uniforms for area light shadows\n\n\t#endif\n\t*/\n\n#endif\n',
    shadowmap_vertex:
      '\n\n#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )\n\n\t// Offsetting the position used for querying occlusion along the world normal can be used to reduce shadow acne.\n\tvec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );\n\tvec4 shadowWorldPosition;\n\n#endif\n\n#if defined( USE_SHADOWMAP )\n\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n\n\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );\n\t\t\tvDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;\n\n\t\t}\n\t\t#pragma unroll_loop_end\n\n\t#endif\n\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n\n\t\t\tshadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );\n\t\t\tvPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;\n\n\t\t}\n\t\t#pragma unroll_loop_end\n\n\t#endif\n\n\t/*\n\t#if NUM_RECT_AREA_LIGHTS > 0\n\n\t\t// TODO (abelnation): update vAreaShadowCoord with area light info\n\n\t#endif\n\t*/\n\n#endif\n\n// spot lights can be evaluated without active shadow mapping (when SpotLight.map is used)\n\n#if NUM_SPOT_LIGHT_COORDS > 0\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {\n\n\t\tshadowWorldPosition = worldPosition;\n\t\t#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )\n\t\t\tshadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;\n\t\t#endif\n\t\tvSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n\n',
    shadowmask_pars_fragment:
      '\nfloat getShadowMask() {\n\n\tfloat shadow = 1.0;\n\n\t#ifdef USE_SHADOWMAP\n\n\t#if NUM_DIR_LIGHT_SHADOWS > 0\n\n\tDirectionalLightShadow directionalLight;\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {\n\n\t\tdirectionalLight = directionalLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\n\t}\n\t#pragma unroll_loop_end\n\n\t#endif\n\n\t#if NUM_SPOT_LIGHT_SHADOWS > 0\n\n\tSpotLightShadow spotLight;\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {\n\n\t\tspotLight = spotLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n\n\t}\n\t#pragma unroll_loop_end\n\n\t#endif\n\n\t#if NUM_POINT_LIGHT_SHADOWS > 0\n\n\tPointLightShadow pointLight;\n\n\t#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {\n\n\t\tpointLight = pointLightShadows[ i ];\n\t\tshadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;\n\n\t}\n\t#pragma unroll_loop_end\n\n\t#endif\n\n\t/*\n\t#if NUM_RECT_AREA_LIGHTS > 0\n\n\t\t// TODO (abelnation): update shadow for Area light\n\n\t#endif\n\t*/\n\n\t#endif\n\n\treturn shadow;\n\n}\n',
    skinbase_vertex:
      '\n#ifdef USE_SKINNING\n\n\tmat4 boneMatX = getBoneMatrix( skinIndex.x );\n\tmat4 boneMatY = getBoneMatrix( skinIndex.y );\n\tmat4 boneMatZ = getBoneMatrix( skinIndex.z );\n\tmat4 boneMatW = getBoneMatrix( skinIndex.w );\n\n#endif\n',
    skinning_pars_vertex:
      '\n#ifdef USE_SKINNING\n\n\tuniform mat4 bindMatrix;\n\tuniform mat4 bindMatrixInverse;\n\n\tuniform highp sampler2D boneTexture;\n\n\tmat4 getBoneMatrix( const in float i ) {\n\n\t\tint size = textureSize( boneTexture, 0 ).x;\n\t\tint j = int( i ) * 4;\n\t\tint x = j % size;\n\t\tint y = j / size;\n\t\tvec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );\n\t\tvec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );\n\t\tvec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );\n\t\tvec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );\n\n\t\treturn mat4( v1, v2, v3, v4 );\n\n\t}\n\n#endif\n',
    skinning_vertex:
      '\n#ifdef USE_SKINNING\n\n\tvec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );\n\n\tvec4 skinned = vec4( 0.0 );\n\tskinned += boneMatX * skinVertex * skinWeight.x;\n\tskinned += boneMatY * skinVertex * skinWeight.y;\n\tskinned += boneMatZ * skinVertex * skinWeight.z;\n\tskinned += boneMatW * skinVertex * skinWeight.w;\n\n\ttransformed = ( bindMatrixInverse * skinned ).xyz;\n\n#endif\n',
    skinnormal_vertex:
      '\n#ifdef USE_SKINNING\n\n\tmat4 skinMatrix = mat4( 0.0 );\n\tskinMatrix += skinWeight.x * boneMatX;\n\tskinMatrix += skinWeight.y * boneMatY;\n\tskinMatrix += skinWeight.z * boneMatZ;\n\tskinMatrix += skinWeight.w * boneMatW;\n\tskinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;\n\n\tobjectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;\n\n\t#ifdef USE_TANGENT\n\n\t\tobjectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;\n\n\t#endif\n\n#endif\n',
    specularmap_fragment:
      '\nfloat specularStrength;\n\n#ifdef USE_SPECULARMAP\n\n\tvec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );\n\tspecularStrength = texelSpecular.r;\n\n#else\n\n\tspecularStrength = 1.0;\n\n#endif\n',
    specularmap_pars_fragment: '\n#ifdef USE_SPECULARMAP\n\n\tuniform sampler2D specularMap;\n\n#endif\n',
    tonemapping_fragment:
      '\n#if defined( TONE_MAPPING )\n\n\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n\n#endif\n',
    tonemapping_pars_fragment:
      "\n#ifndef saturate\n// <common> may have defined saturate() already\n#define saturate( a ) clamp( a, 0.0, 1.0 )\n#endif\n\nuniform float toneMappingExposure;\n\n// exposure only\nvec3 LinearToneMapping( vec3 color ) {\n\n\treturn saturate( toneMappingExposure * color );\n\n}\n\n// source: https://www.cs.utah.edu/docs/techreports/2002/pdf/UUCS-02-001.pdf\nvec3 ReinhardToneMapping( vec3 color ) {\n\n\tcolor *= toneMappingExposure;\n\treturn saturate( color / ( vec3( 1.0 ) + color ) );\n\n}\n\n// source: http://filmicworlds.com/blog/filmic-tonemapping-operators/\nvec3 CineonToneMapping( vec3 color ) {\n\n\t// filmic operator by Jim Hejl and Richard Burgess-Dawson\n\tcolor *= toneMappingExposure;\n\tcolor = max( vec3( 0.0 ), color - 0.004 );\n\treturn pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );\n\n}\n\n// source: https://github.com/selfshadow/ltc_code/blob/master/webgl/shaders/ltc/ltc_blit.fs\nvec3 RRTAndODTFit( vec3 v ) {\n\n\tvec3 a = v * ( v + 0.0245786 ) - 0.000090537;\n\tvec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;\n\treturn a / b;\n\n}\n\n// this implementation of ACES is modified to accommodate a brighter viewing environment.\n// the scale factor of 1/0.6 is subjective. see discussion in #19621.\n\nvec3 ACESFilmicToneMapping( vec3 color ) {\n\n\t// sRGB => XYZ => D65_2_D60 => AP1 => RRT_SAT\n\tconst mat3 ACESInputMat = mat3(\n\t\tvec3( 0.59719, 0.07600, 0.02840 ), // transposed from source\n\t\tvec3( 0.35458, 0.90834, 0.13383 ),\n\t\tvec3( 0.04823, 0.01566, 0.83777 )\n\t);\n\n\t// ODT_SAT => XYZ => D60_2_D65 => sRGB\n\tconst mat3 ACESOutputMat = mat3(\n\t\tvec3(  1.60475, -0.10208, -0.00327 ), // transposed from source\n\t\tvec3( -0.53108,  1.10813, -0.07276 ),\n\t\tvec3( -0.07367, -0.00605,  1.07602 )\n\t);\n\n\tcolor *= toneMappingExposure / 0.6;\n\n\tcolor = ACESInputMat * color;\n\n\t// Apply RRT and ODT\n\tcolor = RRTAndODTFit( color );\n\n\tcolor = ACESOutputMat * color;\n\n\t// Clamp to [0, 1]\n\treturn saturate( color );\n\n}\n\n// Matrices for rec 2020 <> rec 709 color space conversion\n// matrix provided in row-major order so it has been transposed\n// https://www.itu.int/pub/R-REP-BT.2407-2017\nconst mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(\n\tvec3( 1.6605, - 0.1246, - 0.0182 ),\n\tvec3( - 0.5876, 1.1329, - 0.1006 ),\n\tvec3( - 0.0728, - 0.0083, 1.1187 )\n);\n\nconst mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(\n\tvec3( 0.6274, 0.0691, 0.0164 ),\n\tvec3( 0.3293, 0.9195, 0.0880 ),\n\tvec3( 0.0433, 0.0113, 0.8956 )\n);\n\n// https://iolite-engine.com/blog_posts/minimal_agx_implementation\n// Mean error^2: 3.6705141e-06\nvec3 agxDefaultContrastApprox( vec3 x ) {\n\n\tvec3 x2 = x * x;\n\tvec3 x4 = x2 * x2;\n\n\treturn + 15.5 * x4 * x2\n\t\t- 40.14 * x4 * x\n\t\t+ 31.96 * x4\n\t\t- 6.868 * x2 * x\n\t\t+ 0.4298 * x2\n\t\t+ 0.1191 * x\n\t\t- 0.00232;\n\n}\n\n// AgX Tone Mapping implementation based on Filament, which in turn is based\n// on Blender's implementation using rec 2020 primaries\n// https://github.com/google/filament/pull/7236\n// Inputs and outputs are encoded as Linear-sRGB.\n\nvec3 AgXToneMapping( vec3 color ) {\n\n\t// AgX constants\n\tconst mat3 AgXInsetMatrix = mat3(\n\t\tvec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n\t\tvec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n\t\tvec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )\n\t);\n\n\t// explicit AgXOutsetMatrix generated from Filaments AgXOutsetMatrixInv\n\tconst mat3 AgXOutsetMatrix = mat3(\n\t\tvec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),\n\t\tvec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),\n\t\tvec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )\n\t);\n\n\t// LOG2_MIN      = -10.0\n\t// LOG2_MAX      =  +6.5\n\t// MIDDLE_GRAY   =  0.18\n\tconst float AgxMinEv = - 12.47393;  // log2( pow( 2, LOG2_MIN ) * MIDDLE_GRAY )\n\tconst float AgxMaxEv = 4.026069;    // log2( pow( 2, LOG2_MAX ) * MIDDLE_GRAY )\n\n\tcolor *= toneMappingExposure;\n\n\tcolor = LINEAR_SRGB_TO_LINEAR_REC2020 * color;\n\n\tcolor = AgXInsetMatrix * color;\n\n\t// Log2 encoding\n\tcolor = max( color, 1e-10 ); // avoid 0 or negative numbers for log2\n\tcolor = log2( color );\n\tcolor = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );\n\n\tcolor = clamp( color, 0.0, 1.0 );\n\n\t// Apply sigmoid\n\tcolor = agxDefaultContrastApprox( color );\n\n\t// Apply AgX look\n\t// v = agxLook(v, look);\n\n\tcolor = AgXOutsetMatrix * color;\n\n\t// Linearize\n\tcolor = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );\n\n\tcolor = LINEAR_REC2020_TO_LINEAR_SRGB * color;\n\n\t// Gamut mapping. Simple clamp for now.\n\tcolor = clamp( color, 0.0, 1.0 );\n\n\treturn color;\n\n}\n\n// https://modelviewer.dev/examples/tone-mapping\n\nvec3 NeutralToneMapping( vec3 color ) {\n\n\tconst float StartCompression = 0.8 - 0.04;\n\tconst float Desaturation = 0.15;\n\n\tcolor *= toneMappingExposure;\n\n\tfloat x = min( color.r, min( color.g, color.b ) );\n\n\tfloat offset = x < 0.08 ? x - 6.25 * x * x : 0.04;\n\n\tcolor -= offset;\n\n\tfloat peak = max( color.r, max( color.g, color.b ) );\n\n\tif ( peak < StartCompression ) return color;\n\n\tfloat d = 1. - StartCompression;\n\n\tfloat newPeak = 1. - d * d / ( peak + d - StartCompression );\n\n\tcolor *= newPeak / peak;\n\n\tfloat g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );\n\n\treturn mix( color, vec3( newPeak ), g );\n\n}\n\nvec3 CustomToneMapping( vec3 color ) { return color; }\n",
    transmission_fragment:
      '\n#ifdef USE_TRANSMISSION\n\n\tmaterial.transmission = transmission;\n\tmaterial.transmissionAlpha = 1.0;\n\tmaterial.thickness = thickness;\n\tmaterial.attenuationDistance = attenuationDistance;\n\tmaterial.attenuationColor = attenuationColor;\n\n\t#ifdef USE_TRANSMISSIONMAP\n\n\t\tmaterial.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;\n\n\t#endif\n\n\t#ifdef USE_THICKNESSMAP\n\n\t\tmaterial.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;\n\n\t#endif\n\n\tvec3 pos = vWorldPosition;\n\tvec3 v = normalize( cameraPosition - pos );\n\tvec3 n = inverseTransformDirection( normal, viewMatrix );\n\n\tvec4 transmitted = getIBLVolumeRefraction(\n\t\tn, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,\n\t\tpos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,\n\t\tmaterial.attenuationColor, material.attenuationDistance );\n\n\tmaterial.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );\n\n\ttotalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );\n\n#endif\n',
    transmission_pars_fragment:
      "\n#ifdef USE_TRANSMISSION\n\n\t// Transmission code is based on glTF-Sampler-Viewer\n\t// https://github.com/KhronosGroup/glTF-Sample-Viewer\n\n\tuniform float transmission;\n\tuniform float thickness;\n\tuniform float attenuationDistance;\n\tuniform vec3 attenuationColor;\n\n\t#ifdef USE_TRANSMISSIONMAP\n\n\t\tuniform sampler2D transmissionMap;\n\n\t#endif\n\n\t#ifdef USE_THICKNESSMAP\n\n\t\tuniform sampler2D thicknessMap;\n\n\t#endif\n\n\tuniform vec2 transmissionSamplerSize;\n\tuniform sampler2D transmissionSamplerMap;\n\n\tuniform mat4 modelMatrix;\n\tuniform mat4 projectionMatrix;\n\n\tvarying vec3 vWorldPosition;\n\n\t// Mipped Bicubic Texture Filtering by N8\n\t// https://www.shadertoy.com/view/Dl2SDW\n\n\tfloat w0( float a ) {\n\n\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );\n\n\t}\n\n\tfloat w1( float a ) {\n\n\t\treturn ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );\n\n\t}\n\n\tfloat w2( float a ){\n\n\t\treturn ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );\n\n\t}\n\n\tfloat w3( float a ) {\n\n\t\treturn ( 1.0 / 6.0 ) * ( a * a * a );\n\n\t}\n\n\t// g0 and g1 are the two amplitude functions\n\tfloat g0( float a ) {\n\n\t\treturn w0( a ) + w1( a );\n\n\t}\n\n\tfloat g1( float a ) {\n\n\t\treturn w2( a ) + w3( a );\n\n\t}\n\n\t// h0 and h1 are the two offset functions\n\tfloat h0( float a ) {\n\n\t\treturn - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );\n\n\t}\n\n\tfloat h1( float a ) {\n\n\t\treturn 1.0 + w3( a ) / ( w2( a ) + w3( a ) );\n\n\t}\n\n\tvec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {\n\n\t\tuv = uv * texelSize.zw + 0.5;\n\n\t\tvec2 iuv = floor( uv );\n\t\tvec2 fuv = fract( uv );\n\n\t\tfloat g0x = g0( fuv.x );\n\t\tfloat g1x = g1( fuv.x );\n\t\tfloat h0x = h0( fuv.x );\n\t\tfloat h1x = h1( fuv.x );\n\t\tfloat h0y = h0( fuv.y );\n\t\tfloat h1y = h1( fuv.y );\n\n\t\tvec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n\t\tvec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;\n\n\t\treturn g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +\n\t\t\tg1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );\n\n\t}\n\n\tvec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {\n\n\t\tvec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );\n\t\tvec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );\n\t\tvec2 fLodSizeInv = 1.0 / fLodSize;\n\t\tvec2 cLodSizeInv = 1.0 / cLodSize;\n\t\tvec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );\n\t\tvec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );\n\t\treturn mix( fSample, cSample, fract( lod ) );\n\n\t}\n\n\tvec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {\n\n\t\t// Direction of refracted light.\n\t\tvec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );\n\n\t\t// Compute rotation-independent scaling of the model matrix.\n\t\tvec3 modelScale;\n\t\tmodelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );\n\t\tmodelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );\n\t\tmodelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );\n\n\t\t// The thickness is specified in local space.\n\t\treturn normalize( refractionVector ) * thickness * modelScale;\n\n\t}\n\n\tfloat applyIorToRoughness( const in float roughness, const in float ior ) {\n\n\t\t// Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and\n\t\t// an IOR of 1.5 results in the default amount of microfacet refraction.\n\t\treturn roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );\n\n\t}\n\n\tvec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {\n\n\t\tfloat lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );\n\t\treturn textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );\n\n\t}\n\n\tvec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {\n\n\t\tif ( isinf( attenuationDistance ) ) {\n\n\t\t\t// Attenuation distance is +∞, i.e. the transmitted color is not attenuated at all.\n\t\t\treturn vec3( 1.0 );\n\n\t\t} else {\n\n\t\t\t// Compute light attenuation using Beer's law.\n\t\t\tvec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;\n\t\t\tvec3 transmittance = exp( - attenuationCoefficient * transmissionDistance ); // Beer's law\n\t\t\treturn transmittance;\n\n\t\t}\n\n\t}\n\n\tvec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,\n\t\tconst in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,\n\t\tconst in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,\n\t\tconst in vec3 attenuationColor, const in float attenuationDistance ) {\n\n\t\tvec4 transmittedLight;\n\t\tvec3 transmittance;\n\n\t\t#ifdef USE_DISPERSION\n\n\t\t\tfloat halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;\n\t\t\tvec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );\n\n\t\t\tfor ( int i = 0; i < 3; i ++ ) {\n\n\t\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );\n\t\t\t\tvec3 refractedRayExit = position + transmissionRay;\n\n\t\t\t\t// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.\n\t\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n\t\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;\n\t\t\t\trefractionCoords += 1.0;\n\t\t\t\trefractionCoords /= 2.0;\n\n\t\t\t\t// Sample framebuffer to get pixel the refracted ray hits.\n\t\t\t\tvec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );\n\t\t\t\ttransmittedLight[ i ] = transmissionSample[ i ];\n\t\t\t\ttransmittedLight.a += transmissionSample.a;\n\n\t\t\t\ttransmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];\n\n\t\t\t}\n\n\t\t\ttransmittedLight.a /= 3.0;\n\n\t\t#else\n\n\t\t\tvec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );\n\t\t\tvec3 refractedRayExit = position + transmissionRay;\n\n\t\t\t// Project refracted vector on the framebuffer, while mapping to normalized device coordinates.\n\t\t\tvec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );\n\t\t\tvec2 refractionCoords = ndcPos.xy / ndcPos.w;\n\t\t\trefractionCoords += 1.0;\n\t\t\trefractionCoords /= 2.0;\n\n\t\t\t// Sample framebuffer to get pixel the refracted ray hits.\n\t\t\ttransmittedLight = getTransmissionSample( refractionCoords, roughness, ior );\n\t\t\ttransmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );\n\n\t\t#endif\n\n\t\tvec3 attenuatedColor = transmittance * transmittedLight.rgb;\n\n\t\t// Get the specular component.\n\t\tvec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );\n\n\t\t// As less light is transmitted, the opacity should be increased. This simple approximation does a decent job\n\t\t// of modulating a CSS background, and has no effect when the buffer is opaque, due to a solid object or clear color.\n\t\tfloat transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;\n\n\t\treturn vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );\n\n\t}\n#endif\n",
    uv_pars_fragment:
      '\n#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\n\tvarying vec2 vUv;\n\n#endif\n#ifdef USE_MAP\n\n\tvarying vec2 vMapUv;\n\n#endif\n#ifdef USE_ALPHAMAP\n\n\tvarying vec2 vAlphaMapUv;\n\n#endif\n#ifdef USE_LIGHTMAP\n\n\tvarying vec2 vLightMapUv;\n\n#endif\n#ifdef USE_AOMAP\n\n\tvarying vec2 vAoMapUv;\n\n#endif\n#ifdef USE_BUMPMAP\n\n\tvarying vec2 vBumpMapUv;\n\n#endif\n#ifdef USE_NORMALMAP\n\n\tvarying vec2 vNormalMapUv;\n\n#endif\n#ifdef USE_EMISSIVEMAP\n\n\tvarying vec2 vEmissiveMapUv;\n\n#endif\n#ifdef USE_METALNESSMAP\n\n\tvarying vec2 vMetalnessMapUv;\n\n#endif\n#ifdef USE_ROUGHNESSMAP\n\n\tvarying vec2 vRoughnessMapUv;\n\n#endif\n#ifdef USE_ANISOTROPYMAP\n\n\tvarying vec2 vAnisotropyMapUv;\n\n#endif\n#ifdef USE_CLEARCOATMAP\n\n\tvarying vec2 vClearcoatMapUv;\n\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\tvarying vec2 vClearcoatNormalMapUv;\n\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\n\tvarying vec2 vClearcoatRoughnessMapUv;\n\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\n\tvarying vec2 vIridescenceMapUv;\n\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\n\tvarying vec2 vIridescenceThicknessMapUv;\n\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\n\tvarying vec2 vSheenColorMapUv;\n\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\n\tvarying vec2 vSheenRoughnessMapUv;\n\n#endif\n#ifdef USE_SPECULARMAP\n\n\tvarying vec2 vSpecularMapUv;\n\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\n\tvarying vec2 vSpecularColorMapUv;\n\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\n\tvarying vec2 vSpecularIntensityMapUv;\n\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\n\tuniform mat3 transmissionMapTransform;\n\tvarying vec2 vTransmissionMapUv;\n\n#endif\n#ifdef USE_THICKNESSMAP\n\n\tuniform mat3 thicknessMapTransform;\n\tvarying vec2 vThicknessMapUv;\n\n#endif\n',
    uv_pars_vertex:
      '\n#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\n\tvarying vec2 vUv;\n\n#endif\n#ifdef USE_MAP\n\n\tuniform mat3 mapTransform;\n\tvarying vec2 vMapUv;\n\n#endif\n#ifdef USE_ALPHAMAP\n\n\tuniform mat3 alphaMapTransform;\n\tvarying vec2 vAlphaMapUv;\n\n#endif\n#ifdef USE_LIGHTMAP\n\n\tuniform mat3 lightMapTransform;\n\tvarying vec2 vLightMapUv;\n\n#endif\n#ifdef USE_AOMAP\n\n\tuniform mat3 aoMapTransform;\n\tvarying vec2 vAoMapUv;\n\n#endif\n#ifdef USE_BUMPMAP\n\n\tuniform mat3 bumpMapTransform;\n\tvarying vec2 vBumpMapUv;\n\n#endif\n#ifdef USE_NORMALMAP\n\n\tuniform mat3 normalMapTransform;\n\tvarying vec2 vNormalMapUv;\n\n#endif\n#ifdef USE_DISPLACEMENTMAP\n\n\tuniform mat3 displacementMapTransform;\n\tvarying vec2 vDisplacementMapUv;\n\n#endif\n#ifdef USE_EMISSIVEMAP\n\n\tuniform mat3 emissiveMapTransform;\n\tvarying vec2 vEmissiveMapUv;\n\n#endif\n#ifdef USE_METALNESSMAP\n\n\tuniform mat3 metalnessMapTransform;\n\tvarying vec2 vMetalnessMapUv;\n\n#endif\n#ifdef USE_ROUGHNESSMAP\n\n\tuniform mat3 roughnessMapTransform;\n\tvarying vec2 vRoughnessMapUv;\n\n#endif\n#ifdef USE_ANISOTROPYMAP\n\n\tuniform mat3 anisotropyMapTransform;\n\tvarying vec2 vAnisotropyMapUv;\n\n#endif\n#ifdef USE_CLEARCOATMAP\n\n\tuniform mat3 clearcoatMapTransform;\n\tvarying vec2 vClearcoatMapUv;\n\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\tuniform mat3 clearcoatNormalMapTransform;\n\tvarying vec2 vClearcoatNormalMapUv;\n\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\n\tuniform mat3 clearcoatRoughnessMapTransform;\n\tvarying vec2 vClearcoatRoughnessMapUv;\n\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\n\tuniform mat3 sheenColorMapTransform;\n\tvarying vec2 vSheenColorMapUv;\n\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\n\tuniform mat3 sheenRoughnessMapTransform;\n\tvarying vec2 vSheenRoughnessMapUv;\n\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\n\tuniform mat3 iridescenceMapTransform;\n\tvarying vec2 vIridescenceMapUv;\n\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\n\tuniform mat3 iridescenceThicknessMapTransform;\n\tvarying vec2 vIridescenceThicknessMapUv;\n\n#endif\n#ifdef USE_SPECULARMAP\n\n\tuniform mat3 specularMapTransform;\n\tvarying vec2 vSpecularMapUv;\n\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\n\tuniform mat3 specularColorMapTransform;\n\tvarying vec2 vSpecularColorMapUv;\n\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\n\tuniform mat3 specularIntensityMapTransform;\n\tvarying vec2 vSpecularIntensityMapUv;\n\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\n\tuniform mat3 transmissionMapTransform;\n\tvarying vec2 vTransmissionMapUv;\n\n#endif\n#ifdef USE_THICKNESSMAP\n\n\tuniform mat3 thicknessMapTransform;\n\tvarying vec2 vThicknessMapUv;\n\n#endif\n',
    uv_vertex:
      '\n#if defined( USE_UV ) || defined( USE_ANISOTROPY )\n\n\tvUv = vec3( uv, 1 ).xy;\n\n#endif\n#ifdef USE_MAP\n\n\tvMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_ALPHAMAP\n\n\tvAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_LIGHTMAP\n\n\tvLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_AOMAP\n\n\tvAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_BUMPMAP\n\n\tvBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_NORMALMAP\n\n\tvNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_DISPLACEMENTMAP\n\n\tvDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_EMISSIVEMAP\n\n\tvEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_METALNESSMAP\n\n\tvMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_ROUGHNESSMAP\n\n\tvRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_ANISOTROPYMAP\n\n\tvAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_CLEARCOATMAP\n\n\tvClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_CLEARCOAT_NORMALMAP\n\n\tvClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_CLEARCOAT_ROUGHNESSMAP\n\n\tvClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_IRIDESCENCEMAP\n\n\tvIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_IRIDESCENCE_THICKNESSMAP\n\n\tvIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_SHEEN_COLORMAP\n\n\tvSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_SHEEN_ROUGHNESSMAP\n\n\tvSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_SPECULARMAP\n\n\tvSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_SPECULAR_COLORMAP\n\n\tvSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_SPECULAR_INTENSITYMAP\n\n\tvSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_TRANSMISSIONMAP\n\n\tvTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;\n\n#endif\n#ifdef USE_THICKNESSMAP\n\n\tvThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;\n\n#endif\n',
    worldpos_vertex:
      '\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n\n\tvec4 worldPosition = vec4( transformed, 1.0 );\n\n\t#ifdef USE_BATCHING\n\n\t\tworldPosition = batchingMatrix * worldPosition;\n\n\t#endif\n\n\t#ifdef USE_INSTANCING\n\n\t\tworldPosition = instanceMatrix * worldPosition;\n\n\t#endif\n\n\tworldPosition = modelMatrix * worldPosition;\n\n#endif\n',
    background_vert:
      '\nvarying vec2 vUv;\nuniform mat3 uvTransform;\n\nvoid main() {\n\n\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n\n\tgl_Position = vec4( position.xy, 1.0, 1.0 );\n\n}\n',
    background_frag:
      '\nuniform sampler2D t2D;\nuniform float backgroundIntensity;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n\tvec4 texColor = texture2D( t2D, vUv );\n\n\t#ifdef DECODE_VIDEO_TEXTURE\n\n\t\t// use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures\n\n\t\ttexColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );\n\n\t#endif\n\n\ttexColor.rgb *= backgroundIntensity;\n\n\tgl_FragColor = texColor;\n\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\n}\n',
    backgroundCube_vert:
      '\nvarying vec3 vWorldDirection;\n\n#include <common>\n\nvoid main() {\n\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\n\tgl_Position.z = gl_Position.w; // set z to camera.far\n\n}\n',
    backgroundCube_frag:
      '\n\n#ifdef ENVMAP_TYPE_CUBE\n\n\tuniform samplerCube envMap;\n\n#elif defined( ENVMAP_TYPE_CUBE_UV )\n\n\tuniform sampler2D envMap;\n\n#endif\n\nuniform float flipEnvMap;\nuniform float backgroundBlurriness;\nuniform float backgroundIntensity;\nuniform mat3 backgroundRotation;\n\nvarying vec3 vWorldDirection;\n\n#include <cube_uv_reflection_fragment>\n\nvoid main() {\n\n\t#ifdef ENVMAP_TYPE_CUBE\n\n\t\tvec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );\n\n\t#elif defined( ENVMAP_TYPE_CUBE_UV )\n\n\t\tvec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );\n\n\t#else\n\n\t\tvec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );\n\n\t#endif\n\n\ttexColor.rgb *= backgroundIntensity;\n\n\tgl_FragColor = texColor;\n\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\n}\n',
    cube_vert:
      '\nvarying vec3 vWorldDirection;\n\n#include <common>\n\nvoid main() {\n\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\n\tgl_Position.z = gl_Position.w; // set z to camera.far\n\n}\n',
    cube_frag:
      '\nuniform samplerCube tCube;\nuniform float tFlip;\nuniform float opacity;\n\nvarying vec3 vWorldDirection;\n\nvoid main() {\n\n\tvec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );\n\n\tgl_FragColor = texColor;\n\tgl_FragColor.a *= opacity;\n\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\n}\n',
    depth_vert:
      '\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\n// This is used for computing an equivalent of gl_FragCoord.z that is as high precision as possible.\n// Some platforms compute gl_FragCoord at a lower precision which makes the manually computed value better for\n// depth-based postprocessing effects. Reproduced on iPad with A10 processor / iPadOS 13.3.1.\nvarying vec2 vHighPrecisionZW;\n\nvoid main() {\n\n\t#include <uv_vertex>\n\n\t#include <batching_vertex>\n\t#include <skinbase_vertex>\n\n\t#include <morphinstance_vertex>\n\n\t#ifdef USE_DISPLACEMENTMAP\n\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinnormal_vertex>\n\n\t#endif\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvHighPrecisionZW = gl_Position.zw;\n\n}\n',
    depth_frag:
      '\n#if DEPTH_PACKING == 3200\n\n\tuniform float opacity;\n\n#endif\n\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvarying vec2 vHighPrecisionZW;\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( 1.0 );\n\t#include <clipping_planes_fragment>\n\n\t#if DEPTH_PACKING == 3200\n\n\t\tdiffuseColor.a = opacity;\n\n\t#endif\n\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\n\t#include <logdepthbuf_fragment>\n\n\t// Higher precision equivalent of gl_FragCoord.z. This assumes depthRange has been left to its default values.\n\tfloat fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;\n\n\t#if DEPTH_PACKING == 3200\n\n\t\tgl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );\n\n\t#elif DEPTH_PACKING == 3201\n\n\t\tgl_FragColor = packDepthToRGBA( fragCoordZ );\n\n\t#elif DEPTH_PACKING == 3202\n\n\t\tgl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );\n\n\t#elif DEPTH_PACKING == 3203\n\n\t\tgl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );\n\n\t#endif\n\n}\n',
    distanceRGBA_vert:
      '\n#define DISTANCE\n\nvarying vec3 vWorldPosition;\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\n\t#include <batching_vertex>\n\t#include <skinbase_vertex>\n\n\t#include <morphinstance_vertex>\n\n\t#ifdef USE_DISPLACEMENTMAP\n\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinnormal_vertex>\n\n\t#endif\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <worldpos_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvWorldPosition = worldPosition.xyz;\n\n}\n',
    distanceRGBA_frag:
      '\n#define DISTANCE\n\nuniform vec3 referencePosition;\nuniform float nearDistance;\nuniform float farDistance;\nvarying vec3 vWorldPosition;\n\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main () {\n\n\tvec4 diffuseColor = vec4( 1.0 );\n\t#include <clipping_planes_fragment>\n\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\n\tfloat dist = length( vWorldPosition - referencePosition );\n\tdist = ( dist - nearDistance ) / ( farDistance - nearDistance );\n\tdist = saturate( dist ); // clamp to [ 0, 1 ]\n\n\tgl_FragColor = packDepthToRGBA( dist );\n\n}\n',
    equirect_vert:
      '\nvarying vec3 vWorldDirection;\n\n#include <common>\n\nvoid main() {\n\n\tvWorldDirection = transformDirection( position, modelMatrix );\n\n\t#include <begin_vertex>\n\t#include <project_vertex>\n\n}\n',
    equirect_frag:
      '\nuniform sampler2D tEquirect;\n\nvarying vec3 vWorldDirection;\n\n#include <common>\n\nvoid main() {\n\n\tvec3 direction = normalize( vWorldDirection );\n\n\tvec2 sampleUV = equirectUv( direction );\n\n\tgl_FragColor = texture2D( tEquirect, sampleUV );\n\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\n}\n',
    linedashed_vert:
      '\nuniform float scale;\nattribute float lineDistance;\n\nvarying float vLineDistance;\n\n#include <common>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\tvLineDistance = scale * lineDistance;\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n\n}\n',
    linedashed_frag:
      '\nuniform vec3 diffuse;\nuniform float opacity;\n\nuniform float dashSize;\nuniform float totalSize;\n\nvarying float vLineDistance;\n\n#include <common>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tif ( mod( vLineDistance, totalSize ) > dashSize ) {\n\n\t\tdiscard;\n\n\t}\n\n\tvec3 outgoingLight = vec3( 0.0 );\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\n\toutgoingLight = diffuseColor.rgb; // simple shader\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\n}\n',
    meshbasic_vert:
      '\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )\n\n\t\t#include <beginnormal_vertex>\n\t\t#include <morphnormal_vertex>\n\t\t#include <skinbase_vertex>\n\t\t#include <skinnormal_vertex>\n\t\t#include <defaultnormal_vertex>\n\n\t#endif\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <fog_vertex>\n\n}\n',
    meshbasic_frag:
      '\nuniform vec3 diffuse;\nuniform float opacity;\n\n#ifndef FLAT_SHADED\n\n\tvarying vec3 vNormal;\n\n#endif\n\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\n\t// accumulation (baked indirect lighting only)\n\t#ifdef USE_LIGHTMAP\n\n\t\tvec4 lightMapTexel = texture2D( lightMap, vLightMapUv );\n\t\treflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;\n\n\t#else\n\n\t\treflectedLight.indirectDiffuse += vec3( 1.0 );\n\n\t#endif\n\n\t// modulation\n\t#include <aomap_fragment>\n\n\treflectedLight.indirectDiffuse *= diffuseColor.rgb;\n\n\tvec3 outgoingLight = reflectedLight.indirectDiffuse;\n\n\t#include <envmap_fragment>\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    meshlambert_vert:
      '\n#define LAMBERT\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvViewPosition = - mvPosition.xyz;\n\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n\n}\n',
    meshlambert_frag:
      '\n#define LAMBERT\n\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_lambert_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\n\t// accumulation\n\t#include <lights_lambert_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\n\t// modulation\n\t#include <aomap_fragment>\n\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n\n\t#include <envmap_fragment>\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    meshmatcap_vert:
      '\n#define MATCAP\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <color_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n\n\tvViewPosition = - mvPosition.xyz;\n\n}\n',
    meshmatcap_frag:
      '\n#define MATCAP\n\nuniform vec3 diffuse;\nuniform float opacity;\nuniform sampler2D matcap;\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\n\tvec3 viewDir = normalize( vViewPosition );\n\tvec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );\n\tvec3 y = cross( viewDir, x );\n\tvec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5; // 0.495 to remove artifacts caused by undersized matcap disks\n\n\t#ifdef USE_MATCAP\n\n\t\tvec4 matcapColor = texture2D( matcap, uv );\n\n\t#else\n\n\t\tvec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 ); // default if matcap is missing\n\n\t#endif\n\n\tvec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    meshnormal_vert:
      '\n#define NORMAL\n\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\n\tvarying vec3 vViewPosition;\n\n#endif\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\n\tvViewPosition = - mvPosition.xyz;\n\n#endif\n\n}\n',
    meshnormal_frag:
      '\n#define NORMAL\n\nuniform float opacity;\n\n#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )\n\n\tvarying vec3 vViewPosition;\n\n#endif\n\n#include <packing>\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );\n\n\t#include <clipping_planes_fragment>\n\t#include <logdepthbuf_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\n\tgl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );\n\n\t#ifdef OPAQUE\n\n\t\tgl_FragColor.a = 1.0;\n\n\t#endif\n\n}\n',
    meshphong_vert:
      '\n#define PHONG\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <envmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvViewPosition = - mvPosition.xyz;\n\n\t#include <worldpos_vertex>\n\t#include <envmap_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n\n}\n',
    meshphong_frag:
      '\n#define PHONG\n\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform vec3 specular;\nuniform float shininess;\nuniform float opacity;\n\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_phong_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <specularmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <specularmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\n\t// accumulation\n\t#include <lights_phong_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\n\t// modulation\n\t#include <aomap_fragment>\n\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;\n\n\t#include <envmap_fragment>\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    meshphysical_vert:
      '\n#define STANDARD\n\nvarying vec3 vViewPosition;\n\n#ifdef USE_TRANSMISSION\n\n\tvarying vec3 vWorldPosition;\n\n#endif\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvViewPosition = - mvPosition.xyz;\n\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n\n#ifdef USE_TRANSMISSION\n\n\tvWorldPosition = worldPosition.xyz;\n\n#endif\n}\n',
    meshphysical_frag:
      '\n#define STANDARD\n\n#ifdef PHYSICAL\n\t#define IOR\n\t#define USE_SPECULAR\n#endif\n\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float roughness;\nuniform float metalness;\nuniform float opacity;\n\n#ifdef IOR\n\tuniform float ior;\n#endif\n\n#ifdef USE_SPECULAR\n\tuniform float specularIntensity;\n\tuniform vec3 specularColor;\n\n\t#ifdef USE_SPECULAR_COLORMAP\n\t\tuniform sampler2D specularColorMap;\n\t#endif\n\n\t#ifdef USE_SPECULAR_INTENSITYMAP\n\t\tuniform sampler2D specularIntensityMap;\n\t#endif\n#endif\n\n#ifdef USE_CLEARCOAT\n\tuniform float clearcoat;\n\tuniform float clearcoatRoughness;\n#endif\n\n#ifdef USE_DISPERSION\n\tuniform float dispersion;\n#endif\n\n#ifdef USE_IRIDESCENCE\n\tuniform float iridescence;\n\tuniform float iridescenceIOR;\n\tuniform float iridescenceThicknessMinimum;\n\tuniform float iridescenceThicknessMaximum;\n#endif\n\n#ifdef USE_SHEEN\n\tuniform vec3 sheenColor;\n\tuniform float sheenRoughness;\n\n\t#ifdef USE_SHEEN_COLORMAP\n\t\tuniform sampler2D sheenColorMap;\n\t#endif\n\n\t#ifdef USE_SHEEN_ROUGHNESSMAP\n\t\tuniform sampler2D sheenRoughnessMap;\n\t#endif\n#endif\n\n#ifdef USE_ANISOTROPY\n\tuniform vec2 anisotropyVector;\n\n\t#ifdef USE_ANISOTROPYMAP\n\t\tuniform sampler2D anisotropyMap;\n\t#endif\n#endif\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <iridescence_fragment>\n#include <cube_uv_reflection_fragment>\n#include <envmap_common_pars_fragment>\n#include <envmap_physical_pars_fragment>\n#include <fog_pars_fragment>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_physical_pars_fragment>\n#include <transmission_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <clearcoat_pars_fragment>\n#include <iridescence_pars_fragment>\n#include <roughnessmap_pars_fragment>\n#include <metalnessmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <roughnessmap_fragment>\n\t#include <metalnessmap_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <clearcoat_normal_fragment_begin>\n\t#include <clearcoat_normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\n\t// accumulation\n\t#include <lights_physical_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\n\t// modulation\n\t#include <aomap_fragment>\n\n\tvec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n\tvec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;\n\n\t#include <transmission_fragment>\n\n\tvec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;\n\n\t#ifdef USE_SHEEN\n\n\t\t// Sheen energy compensation approximation calculation can be found at the end of\n\t\t// https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing\n\t\tfloat sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );\n\n\t\toutgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;\n\n\t#endif\n\n\t#ifdef USE_CLEARCOAT\n\n\t\tfloat dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );\n\n\t\tvec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );\n\n\t\toutgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;\n\n\t#endif\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    meshtoon_vert:
      '\n#define TOON\n\nvarying vec3 vViewPosition;\n\n#include <common>\n#include <batching_pars_vertex>\n#include <uv_pars_vertex>\n#include <displacementmap_pars_vertex>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <normal_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <shadowmap_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\t#include <normal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <displacementmap_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\n\tvViewPosition = - mvPosition.xyz;\n\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n\n}\n',
    meshtoon_frag:
      '\n#define TOON\n\nuniform vec3 diffuse;\nuniform vec3 emissive;\nuniform float opacity;\n\n#include <common>\n#include <packing>\n#include <dithering_pars_fragment>\n#include <color_pars_fragment>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <aomap_pars_fragment>\n#include <lightmap_pars_fragment>\n#include <emissivemap_pars_fragment>\n#include <gradientmap_pars_fragment>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <normal_pars_fragment>\n#include <lights_toon_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <bumpmap_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );\n\tvec3 totalEmissiveRadiance = emissive;\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <color_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\t#include <normal_fragment_begin>\n\t#include <normal_fragment_maps>\n\t#include <emissivemap_fragment>\n\n\t// accumulation\n\t#include <lights_toon_fragment>\n\t#include <lights_fragment_begin>\n\t#include <lights_fragment_maps>\n\t#include <lights_fragment_end>\n\n\t// modulation\n\t#include <aomap_fragment>\n\n\tvec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\t#include <dithering_fragment>\n\n}\n',
    points_vert:
      '\nuniform float size;\nuniform float scale;\n\n#include <common>\n#include <color_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\n#ifdef USE_POINTS_UV\n\n\tvarying vec2 vUv;\n\tuniform mat3 uvTransform;\n\n#endif\n\nvoid main() {\n\n\t#ifdef USE_POINTS_UV\n\n\t\tvUv = ( uvTransform * vec3( uv, 1 ) ).xy;\n\n\t#endif\n\n\t#include <color_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphcolor_vertex>\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <project_vertex>\n\n\tgl_PointSize = size;\n\n\t#ifdef USE_SIZEATTENUATION\n\n\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );\n\n\t\tif ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );\n\n\t#endif\n\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <worldpos_vertex>\n\t#include <fog_vertex>\n\n}\n',
    points_frag:
      '\nuniform vec3 diffuse;\nuniform float opacity;\n\n#include <common>\n#include <color_pars_fragment>\n#include <map_particle_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tvec3 outgoingLight = vec3( 0.0 );\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_particle_fragment>\n\t#include <color_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\n\toutgoingLight = diffuseColor.rgb;\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\t#include <premultiplied_alpha_fragment>\n\n}\n',
    shadow_vert:
      '\n#include <common>\n#include <batching_pars_vertex>\n#include <fog_pars_vertex>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <shadowmap_pars_vertex>\n\nvoid main() {\n\n\t#include <batching_vertex>\n\n\t#include <beginnormal_vertex>\n\t#include <morphinstance_vertex>\n\t#include <morphnormal_vertex>\n\t#include <skinbase_vertex>\n\t#include <skinnormal_vertex>\n\t#include <defaultnormal_vertex>\n\n\t#include <begin_vertex>\n\t#include <morphtarget_vertex>\n\t#include <skinning_vertex>\n\t#include <project_vertex>\n\t#include <logdepthbuf_vertex>\n\n\t#include <worldpos_vertex>\n\t#include <shadowmap_vertex>\n\t#include <fog_vertex>\n\n}\n',
    shadow_frag:
      '\nuniform vec3 color;\nuniform float opacity;\n\n#include <common>\n#include <packing>\n#include <fog_pars_fragment>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <logdepthbuf_pars_fragment>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n\nvoid main() {\n\n\t#include <logdepthbuf_fragment>\n\n\tgl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );\n\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\n}\n',
    sprite_vert:
      '\nuniform float rotation;\nuniform vec2 center;\n\n#include <common>\n#include <uv_pars_vertex>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\n\nvoid main() {\n\n\t#include <uv_vertex>\n\n\tvec4 mvPosition = modelViewMatrix[ 3 ];\n\n\tvec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );\n\n\t#ifndef USE_SIZEATTENUATION\n\n\t\tbool isPerspective = isPerspectiveMatrix( projectionMatrix );\n\n\t\tif ( isPerspective ) scale *= - mvPosition.z;\n\n\t#endif\n\n\tvec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;\n\n\tvec2 rotatedPosition;\n\trotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;\n\trotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;\n\n\tmvPosition.xy += rotatedPosition;\n\n\tgl_Position = projectionMatrix * mvPosition;\n\n\t#include <logdepthbuf_vertex>\n\t#include <clipping_planes_vertex>\n\t#include <fog_vertex>\n\n}\n',
    sprite_frag:
      '\nuniform vec3 diffuse;\nuniform float opacity;\n\n#include <common>\n#include <uv_pars_fragment>\n#include <map_pars_fragment>\n#include <alphamap_pars_fragment>\n#include <alphatest_pars_fragment>\n#include <alphahash_pars_fragment>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n\nvoid main() {\n\n\tvec4 diffuseColor = vec4( diffuse, opacity );\n\t#include <clipping_planes_fragment>\n\n\tvec3 outgoingLight = vec3( 0.0 );\n\n\t#include <logdepthbuf_fragment>\n\t#include <map_fragment>\n\t#include <alphamap_fragment>\n\t#include <alphatest_fragment>\n\t#include <alphahash_fragment>\n\n\toutgoingLight = diffuseColor.rgb;\n\n\t#include <opaque_fragment>\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n\t#include <fog_fragment>\n\n}\n',
  },
  ga = {
    common: {
      diffuse: { value: new $r(16777215) },
      opacity: { value: 1 },
      map: { value: null },
      mapTransform: { value: new ti() },
      alphaMap: { value: null },
      alphaMapTransform: { value: new ti() },
      alphaTest: { value: 0 },
    },
    specularmap: { specularMap: { value: null }, specularMapTransform: { value: new ti() } },
    envmap: {
      envMap: { value: null },
      envMapRotation: { value: new ti() },
      flipEnvMap: { value: -1 },
      reflectivity: { value: 1 },
      ior: { value: 1.5 },
      refractionRatio: { value: 0.98 },
    },
    aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new ti() } },
    lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new ti() } },
    bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new ti() }, bumpScale: { value: 1 } },
    normalmap: {
      normalMap: { value: null },
      normalMapTransform: { value: new ti() },
      normalScale: { value: new n(1, 1) },
    },
    displacementmap: {
      displacementMap: { value: null },
      displacementMapTransform: { value: new ti() },
      displacementScale: { value: 1 },
      displacementBias: { value: 0 },
    },
    emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new ti() } },
    metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new ti() } },
    roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new ti() } },
    gradientmap: { gradientMap: { value: null } },
    fog: {
      fogDensity: { value: 25e-5 },
      fogNear: { value: 1 },
      fogFar: { value: 2e3 },
      fogColor: { value: new $r(16777215) },
    },
    lights: {
      ambientLightColor: { value: [] },
      lightProbe: { value: [] },
      directionalLights: { value: [], properties: { direction: {}, color: {} } },
      directionalLightShadows: {
        value: [],
        properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
      },
      directionalShadowMap: { value: [] },
      directionalShadowMatrix: { value: [] },
      spotLights: {
        value: [],
        properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} },
      },
      spotLightShadows: {
        value: [],
        properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} },
      },
      spotLightMap: { value: [] },
      spotShadowMap: { value: [] },
      spotLightMatrix: { value: [] },
      pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } },
      pointLightShadows: {
        value: [],
        properties: {
          shadowIntensity: 1,
          shadowBias: {},
          shadowNormalBias: {},
          shadowRadius: {},
          shadowMapSize: {},
          shadowCameraNear: {},
          shadowCameraFar: {},
        },
      },
      pointShadowMap: { value: [] },
      pointShadowMatrix: { value: [] },
      hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } },
      rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } },
      ltc_1: { value: null },
      ltc_2: { value: null },
    },
    points: {
      diffuse: { value: new $r(16777215) },
      opacity: { value: 1 },
      size: { value: 1 },
      scale: { value: 1 },
      map: { value: null },
      alphaMap: { value: null },
      alphaMapTransform: { value: new ti() },
      alphaTest: { value: 0 },
      uvTransform: { value: new ti() },
    },
    sprite: {
      diffuse: { value: new $r(16777215) },
      opacity: { value: 1 },
      center: { value: new n(0.5, 0.5) },
      rotation: { value: 0 },
      map: { value: null },
      mapTransform: { value: new ti() },
      alphaMap: { value: null },
      alphaMapTransform: { value: new ti() },
      alphaTest: { value: 0 },
    },
  },
  va = {
    basic: {
      uniforms: Bs([ga.common, ga.specularmap, ga.envmap, ga.aomap, ga.lightmap, ga.fog]),
      vertexShader: fa.meshbasic_vert,
      fragmentShader: fa.meshbasic_frag,
    },
    lambert: {
      uniforms: Bs([
        ga.common,
        ga.specularmap,
        ga.envmap,
        ga.aomap,
        ga.lightmap,
        ga.emissivemap,
        ga.bumpmap,
        ga.normalmap,
        ga.displacementmap,
        ga.fog,
        ga.lights,
        { emissive: { value: new $r(0) } },
      ]),
      vertexShader: fa.meshlambert_vert,
      fragmentShader: fa.meshlambert_frag,
    },
    phong: {
      uniforms: Bs([
        ga.common,
        ga.specularmap,
        ga.envmap,
        ga.aomap,
        ga.lightmap,
        ga.emissivemap,
        ga.bumpmap,
        ga.normalmap,
        ga.displacementmap,
        ga.fog,
        ga.lights,
        { emissive: { value: new $r(0) }, specular: { value: new $r(1118481) }, shininess: { value: 30 } },
      ]),
      vertexShader: fa.meshphong_vert,
      fragmentShader: fa.meshphong_frag,
    },
    standard: {
      uniforms: Bs([
        ga.common,
        ga.envmap,
        ga.aomap,
        ga.lightmap,
        ga.emissivemap,
        ga.bumpmap,
        ga.normalmap,
        ga.displacementmap,
        ga.roughnessmap,
        ga.metalnessmap,
        ga.fog,
        ga.lights,
        {
          emissive: { value: new $r(0) },
          roughness: { value: 1 },
          metalness: { value: 0 },
          envMapIntensity: { value: 1 },
        },
      ]),
      vertexShader: fa.meshphysical_vert,
      fragmentShader: fa.meshphysical_frag,
    },
    toon: {
      uniforms: Bs([
        ga.common,
        ga.aomap,
        ga.lightmap,
        ga.emissivemap,
        ga.bumpmap,
        ga.normalmap,
        ga.displacementmap,
        ga.gradientmap,
        ga.fog,
        ga.lights,
        { emissive: { value: new $r(0) } },
      ]),
      vertexShader: fa.meshtoon_vert,
      fragmentShader: fa.meshtoon_frag,
    },
    matcap: {
      uniforms: Bs([ga.common, ga.bumpmap, ga.normalmap, ga.displacementmap, ga.fog, { matcap: { value: null } }]),
      vertexShader: fa.meshmatcap_vert,
      fragmentShader: fa.meshmatcap_frag,
    },
    points: { uniforms: Bs([ga.points, ga.fog]), vertexShader: fa.points_vert, fragmentShader: fa.points_frag },
    dashed: {
      uniforms: Bs([ga.common, ga.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]),
      vertexShader: fa.linedashed_vert,
      fragmentShader: fa.linedashed_frag,
    },
    depth: {
      uniforms: Bs([ga.common, ga.displacementmap]),
      vertexShader: fa.depth_vert,
      fragmentShader: fa.depth_frag,
    },
    normal: {
      uniforms: Bs([ga.common, ga.bumpmap, ga.normalmap, ga.displacementmap, { opacity: { value: 1 } }]),
      vertexShader: fa.meshnormal_vert,
      fragmentShader: fa.meshnormal_frag,
    },
    sprite: { uniforms: Bs([ga.sprite, ga.fog]), vertexShader: fa.sprite_vert, fragmentShader: fa.sprite_frag },
    background: {
      uniforms: { uvTransform: { value: new ti() }, t2D: { value: null }, backgroundIntensity: { value: 1 } },
      vertexShader: fa.background_vert,
      fragmentShader: fa.background_frag,
    },
    backgroundCube: {
      uniforms: {
        envMap: { value: null },
        flipEnvMap: { value: -1 },
        backgroundBlurriness: { value: 0 },
        backgroundIntensity: { value: 1 },
        backgroundRotation: { value: new ti() },
      },
      vertexShader: fa.backgroundCube_vert,
      fragmentShader: fa.backgroundCube_frag,
    },
    cube: {
      uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } },
      vertexShader: fa.cube_vert,
      fragmentShader: fa.cube_frag,
    },
    equirect: {
      uniforms: { tEquirect: { value: null } },
      vertexShader: fa.equirect_vert,
      fragmentShader: fa.equirect_frag,
    },
    distanceRGBA: {
      uniforms: Bs([
        ga.common,
        ga.displacementmap,
        { referencePosition: { value: new Jn() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } },
      ]),
      vertexShader: fa.distanceRGBA_vert,
      fragmentShader: fa.distanceRGBA_frag,
    },
    shadow: {
      uniforms: Bs([ga.lights, ga.fog, { color: { value: new $r(0) }, opacity: { value: 1 } }]),
      vertexShader: fa.shadow_vert,
      fragmentShader: fa.shadow_frag,
    },
  };
va.physical = {
  uniforms: Bs([
    va.standard.uniforms,
    {
      clearcoat: { value: 0 },
      clearcoatMap: { value: null },
      clearcoatMapTransform: { value: new ti() },
      clearcoatNormalMap: { value: null },
      clearcoatNormalMapTransform: { value: new ti() },
      clearcoatNormalScale: { value: new n(1, 1) },
      clearcoatRoughness: { value: 0 },
      clearcoatRoughnessMap: { value: null },
      clearcoatRoughnessMapTransform: { value: new ti() },
      dispersion: { value: 0 },
      iridescence: { value: 0 },
      iridescenceMap: { value: null },
      iridescenceMapTransform: { value: new ti() },
      iridescenceIOR: { value: 1.3 },
      iridescenceThicknessMinimum: { value: 100 },
      iridescenceThicknessMaximum: { value: 400 },
      iridescenceThicknessMap: { value: null },
      iridescenceThicknessMapTransform: { value: new ti() },
      sheen: { value: 0 },
      sheenColor: { value: new $r(0) },
      sheenColorMap: { value: null },
      sheenColorMapTransform: { value: new ti() },
      sheenRoughness: { value: 1 },
      sheenRoughnessMap: { value: null },
      sheenRoughnessMapTransform: { value: new ti() },
      transmission: { value: 0 },
      transmissionMap: { value: null },
      transmissionMapTransform: { value: new ti() },
      transmissionSamplerSize: { value: new n() },
      transmissionSamplerMap: { value: null },
      thickness: { value: 0 },
      thicknessMap: { value: null },
      thicknessMapTransform: { value: new ti() },
      attenuationDistance: { value: 0 },
      attenuationColor: { value: new $r(0) },
      specularColor: { value: new $r(1, 1, 1) },
      specularColorMap: { value: null },
      specularColorMapTransform: { value: new ti() },
      specularIntensity: { value: 1 },
      specularIntensityMap: { value: null },
      specularIntensityMapTransform: { value: new ti() },
      anisotropyVector: { value: new n() },
      anisotropyMap: { value: null },
      anisotropyMapTransform: { value: new ti() },
    },
  ]),
  vertexShader: fa.meshphysical_vert,
  fragmentShader: fa.meshphysical_frag,
};
class ya {
  set inputsEnabled(t) {
    this.enabled = t;
  }
  get inputsEnabled() {
    return this.enabled;
  }
  onCancelled;
  cancel() {
    this.onCancelled && this.onCancelled();
  }
  restart() {
    ((this.enabled = !1), (this.enabled = !0));
  }
}
class xa {
  constructor() {
    ((this.isPass = !0), (this.enabled = !0), (this.needsSwap = !0), (this.clear = !1), (this.renderToScreen = !1));
  }
  setSize() {}
  render() {
    console.error('THREE.Pass: .render() must be implemented in derived pass.');
  }
  dispose() {}
}
const _a = new da(-1, 1, 1, -1, 0, 1);
const ba = new (class extends ws {
  constructor() {
    (super(),
      this.setAttribute('position', new vs([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)),
      this.setAttribute('uv', new vs([0, 2, 0, 0, 2, 0], 2)));
  }
})();
class Sa {
  constructor(t) {
    this._mesh = new zs(ba, t);
  }
  dispose() {
    this._mesh.geometry.dispose();
  }
  render(t) {
    t.render(this._mesh, _a);
  }
  get material() {
    return this._mesh.material;
  }
  set material(t) {
    this._mesh.material = t;
  }
}
class Ta extends xa {
  constructor(t, e, n = null, i = null, r = null) {
    (super(),
      (this.scene = t),
      (this.camera = e),
      (this.overrideMaterial = n),
      (this.clearColor = i),
      (this.clearAlpha = r),
      (this.clear = !0),
      (this.clearDepth = !1),
      (this.needsSwap = !1),
      (this._oldClearColor = new $r()));
  }
  render(t, e, n) {
    const i = t.autoClear;
    let r, s;
    ((t.autoClear = !1),
      null !== this.overrideMaterial &&
        ((s = this.scene.overrideMaterial), (this.scene.overrideMaterial = this.overrideMaterial)),
      null !== this.clearColor &&
        (t.getClearColor(this._oldClearColor), t.setClearColor(this.clearColor, t.getClearAlpha())),
      null !== this.clearAlpha && ((r = t.getClearAlpha()), t.setClearAlpha(this.clearAlpha)),
      1 == this.clearDepth && t.clearDepth(),
      t.setRenderTarget(this.renderToScreen ? null : n),
      !0 === this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil),
      t.render(this.scene, this.camera),
      null !== this.clearColor && t.setClearColor(this._oldClearColor),
      null !== this.clearAlpha && t.setClearAlpha(r),
      null !== this.overrideMaterial && (this.scene.overrideMaterial = s),
      (t.autoClear = i));
  }
}
const Ma = [
  'alphaMap',
  'alphaTest',
  'anisotropy',
  'anisotropyMap',
  'anisotropyRotation',
  'aoMap',
  'aoMapIntensity',
  'attenuationColor',
  'attenuationDistance',
  'bumpMap',
  'clearcoat',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatNormalScale',
  'clearcoatRoughness',
  'color',
  'dispersion',
  'displacementMap',
  'emissive',
  'emissiveIntensity',
  'emissiveMap',
  'envMap',
  'envMapIntensity',
  'gradientMap',
  'ior',
  'iridescence',
  'iridescenceIOR',
  'iridescenceMap',
  'iridescenceThicknessMap',
  'lightMap',
  'lightMapIntensity',
  'map',
  'matcap',
  'metalness',
  'metalnessMap',
  'normalMap',
  'normalScale',
  'opacity',
  'roughness',
  'roughnessMap',
  'sheen',
  'sheenColor',
  'sheenColorMap',
  'sheenRoughnessMap',
  'shininess',
  'specular',
  'specularColor',
  'specularColorMap',
  'specularIntensity',
  'specularIntensityMap',
  'specularMap',
  'thickness',
  'transmission',
  'transmissionMap',
];
var wa = class {
  constructor(t) {
    ((this.renderObjects = new WeakMap()),
      (this.hasNode = this.containsNode(t)),
      (this.hasAnimation = !0 === t.object.isSkinnedMesh),
      (this.refreshUniforms = Ma),
      (this.renderId = 0));
  }
  firstInitialization(t) {
    return !1 === this.renderObjects.has(t) && (this.getRenderObjectData(t), !0);
  }
  needsVelocity(t) {
    const e = t.getMRT();
    return null !== e && e.has('velocity');
  }
  getRenderObjectData(t) {
    let e = this.renderObjects.get(t);
    if (void 0 === e) {
      const { geometry: n, material: i, object: r } = t;
      if (
        ((e = {
          material: this.getMaterialData(i),
          geometry: {
            id: n.id,
            attributes: this.getAttributesData(n.attributes),
            indexVersion: n.index ? n.index.version : null,
            drawRange: { start: n.drawRange.start, count: n.drawRange.count },
          },
          worldMatrix: r.matrixWorld.clone(),
        }),
        r.center && (e.center = r.center.clone()),
        r.morphTargetInfluences && (e.morphTargetInfluences = r.morphTargetInfluences.slice()),
        null !== t.bundle && (e.version = t.bundle.version),
        e.material.transmission > 0)
      ) {
        const { width: n, height: i } = t.context;
        ((e.bufferWidth = n), (e.bufferHeight = i));
      }
      this.renderObjects.set(t, e);
    }
    return e;
  }
  getAttributesData(t) {
    const e = {};
    for (const n in t) {
      const i = t[n];
      e[n] = { version: i.version };
    }
    return e;
  }
  containsNode(t) {
    const e = t.material;
    for (const t in e) if (e[t] && e[t].isNode) return !0;
    return null !== t.renderer.overrideNodes.modelViewMatrix || null !== t.renderer.overrideNodes.modelNormalViewMatrix;
  }
  getMaterialData(t) {
    const e = {};
    for (const n of this.refreshUniforms) {
      const i = t[n];
      null != i &&
        ('object' == typeof i && void 0 !== i.clone
          ? !0 === i.isTexture
            ? (e[n] = { id: i.id, version: i.version })
            : (e[n] = i.clone())
          : (e[n] = i));
    }
    return e;
  }
  equals(t) {
    const { object: e, material: n, geometry: i } = t,
      r = this.getRenderObjectData(t);
    if (!0 !== r.worldMatrix.equals(e.matrixWorld)) return (r.worldMatrix.copy(e.matrixWorld), !1);
    const s = r.material;
    for (const t in s) {
      const e = s[t],
        i = n[t];
      if (void 0 !== e.equals) {
        if (!1 === e.equals(i)) return (e.copy(i), !1);
      } else if (!0 === i.isTexture) {
        if (e.id !== i.id || e.version !== i.version) return ((e.id = i.id), (e.version = i.version), !1);
      } else if (e !== i) return ((s[t] = i), !1);
    }
    if (s.transmission > 0) {
      const { width: e, height: n } = t.context;
      if (r.bufferWidth !== e || r.bufferHeight !== n) return ((r.bufferWidth = e), (r.bufferHeight = n), !1);
    }
    const a = r.geometry,
      o = i.attributes,
      l = a.attributes,
      c = Object.keys(l),
      u = Object.keys(o);
    if (a.id !== i.id) return ((a.id = i.id), !1);
    if (c.length !== u.length) return ((r.geometry.attributes = this.getAttributesData(o)), !1);
    for (const t of c) {
      const e = l[t],
        n = o[t];
      if (void 0 === n) return (delete l[t], !1);
      if (e.version !== n.version) return ((e.version = n.version), !1);
    }
    const h = i.index,
      d = a.indexVersion,
      p = h ? h.version : null;
    if (d !== p) return ((a.indexVersion = p), !1);
    if (a.drawRange.start !== i.drawRange.start || a.drawRange.count !== i.drawRange.count)
      return ((a.drawRange.start = i.drawRange.start), (a.drawRange.count = i.drawRange.count), !1);
    if (r.morphTargetInfluences) {
      let t = !1;
      for (let n = 0; n < r.morphTargetInfluences.length; n++)
        r.morphTargetInfluences[n] !== e.morphTargetInfluences[n] && (t = !0);
      if (t) return !0;
    }
    return r.center && !1 === r.center.equals(e.center)
      ? (r.center.copy(e.center), !0)
      : (null !== t.bundle && (r.version = t.bundle.version), !0);
  }
  needsRefresh(t, e) {
    if (this.hasNode || this.hasAnimation || this.firstInitialization(t) || this.needsVelocity(e.renderer)) return !0;
    const { renderId: n } = e;
    if (this.renderId !== n) return ((this.renderId = n), !0);
    const i = !0 === t.object.static,
      r = null !== t.bundle && !0 === t.bundle.static && this.getRenderObjectData(t).version === t.bundle.version;
    if (i || r) return !1;
    return !0 !== this.equals(t);
  }
};
function Na(t, e = 0) {
  let n = 3735928559 ^ e,
    i = 1103547991 ^ e;
  if (t instanceof Array)
    for (let e, r = 0; r < t.length; r++)
      ((e = t[r]), (n = Math.imul(n ^ e, 2654435761)), (i = Math.imul(i ^ e, 1597334677)));
  else
    for (let e, r = 0; r < t.length; r++)
      ((e = t.charCodeAt(r)), (n = Math.imul(n ^ e, 2654435761)), (i = Math.imul(i ^ e, 1597334677)));
  return (
    (n = Math.imul(n ^ (n >>> 16), 2246822507)),
    (n ^= Math.imul(i ^ (i >>> 13), 3266489909)),
    (i = Math.imul(i ^ (i >>> 16), 2246822507)),
    (i ^= Math.imul(n ^ (n >>> 13), 3266489909)),
    4294967296 * (2097151 & i) + (n >>> 0)
  );
}
const Aa = (t) => Na(t),
  Ca = (t) => Na(t),
  Ea = (...t) => Na(t);
function Pa(t, e = !1) {
  const n = [];
  !0 === t.isNode && (n.push(t.id), (t = t.getSelf()));
  for (const { property: i, childNode: r } of Ia(t)) n.push(Na(i.slice(0, -4)), r.getCacheKey(e));
  return Na(n);
}
function* Ia(t, e = !1) {
  for (const n in t) {
    if (!0 === n.startsWith('_')) continue;
    const i = t[n];
    if (!0 === Array.isArray(i))
      for (let t = 0; t < i.length; t++) {
        const r = i[t];
        r &&
          (!0 === r.isNode || (e && 'function' == typeof r.toJSON)) &&
          (yield { property: n, index: t, childNode: r });
      }
    else if (i && !0 === i.isNode) yield { property: n, childNode: i };
    else if ('object' == typeof i)
      for (const t in i) {
        const r = i[t];
        r &&
          (!0 === r.isNode || (e && 'function' == typeof r.toJSON)) &&
          (yield { property: n, index: t, childNode: r });
      }
  }
}
const Ra = new Map([
    [1, 'float'],
    [2, 'vec2'],
    [3, 'vec3'],
    [4, 'vec4'],
    [9, 'mat3'],
    [16, 'mat4'],
  ]),
  La = new WeakMap();
function Da(t) {
  return Ra.get(t);
}
function Oa(t) {
  if (/[iu]?vec\d/.test(t))
    return t.startsWith('ivec') ? Int32Array : t.startsWith('uvec') ? Uint32Array : Float32Array;
  if (/mat\d/.test(t)) return Float32Array;
  if (/float/.test(t)) return Float32Array;
  if (/uint/.test(t)) return Uint32Array;
  if (/int/.test(t)) return Int32Array;
  throw new Error(`THREE.NodeUtils: Unsupported type: ${t}`);
}
function Ua(t) {
  return /float|int|uint/.test(t)
    ? 1
    : /vec2/.test(t)
      ? 2
      : /vec3/.test(t)
        ? 3
        : /vec4/.test(t) || /mat2/.test(t)
          ? 4
          : /mat3/.test(t)
            ? 9
            : /mat4/.test(t)
              ? 16
              : void console.error('THREE.TSL: Unsupported type:', t);
}
function za(t) {
  return /float|int|uint/.test(t)
    ? 1
    : /vec2/.test(t)
      ? 2
      : /vec3/.test(t)
        ? 3
        : /vec4/.test(t) || /mat2/.test(t)
          ? 4
          : /mat3/.test(t)
            ? 12
            : /mat4/.test(t)
              ? 16
              : void console.error('THREE.TSL: Unsupported type:', t);
}
function Va(t) {
  return /float|int|uint/.test(t)
    ? 4
    : /vec2/.test(t)
      ? 8
      : /vec3/.test(t) || /vec4/.test(t)
        ? 16
        : /mat2/.test(t)
          ? 8
          : /mat3/.test(t)
            ? 48
            : /mat4/.test(t)
              ? 64
              : void console.error('THREE.TSL: Unsupported type:', t);
}
function Fa(t) {
  if (null == t) return null;
  const e = typeof t;
  return !0 === t.isNode
    ? 'node'
    : 'number' === e
      ? 'float'
      : 'boolean' === e
        ? 'bool'
        : 'string' === e
          ? 'string'
          : 'function' === e
            ? 'shader'
            : !0 === t.isVector2
              ? 'vec2'
              : !0 === t.isVector3
                ? 'vec3'
                : !0 === t.isVector4
                  ? 'vec4'
                  : !0 === t.isMatrix2
                    ? 'mat2'
                    : !0 === t.isMatrix3
                      ? 'mat3'
                      : !0 === t.isMatrix4
                        ? 'mat4'
                        : !0 === t.isColor
                          ? 'color'
                          : t instanceof ArrayBuffer
                            ? 'ArrayBuffer'
                            : null;
}
function ka(t, ...e) {
  const i = t ? t.slice(-4) : void 0;
  return (
    1 === e.length &&
      ('vec2' === i
        ? (e = [e[0], e[0]])
        : 'vec3' === i
          ? (e = [e[0], e[0], e[0]])
          : 'vec4' === i && (e = [e[0], e[0], e[0], e[0]])),
    'color' === t
      ? new $r(...e)
      : 'vec2' === i
        ? new n(...e)
        : 'vec3' === i
          ? new Jn(...e)
          : 'vec4' === i
            ? new Ni(...e)
            : 'mat2' === i
              ? new ma(...e)
              : 'mat3' === i
                ? new ti(...e)
                : 'mat4' === i
                  ? new ir(...e)
                  : 'bool' === t
                    ? e[0] || !1
                    : 'float' === t || 'int' === t || 'uint' === t
                      ? e[0] || 0
                      : 'string' === t
                        ? e[0] || ''
                        : 'ArrayBuffer' === t
                          ? Ga(e[0])
                          : null
  );
}
function Ba(t) {
  let e = La.get(t);
  return (void 0 === e && ((e = {}), La.set(t, e)), e);
}
function Ha(t) {
  let e = '';
  const n = new Uint8Array(t);
  for (let t = 0; t < n.length; t++) e += String.fromCharCode(n[t]);
  return btoa(e);
}
function Ga(t) {
  return Uint8Array.from(atob(t), (t) => t.charCodeAt(0)).buffer;
}
var Wa = Object.freeze({
  __proto__: null,
  arrayBufferToBase64: Ha,
  base64ToArrayBuffer: Ga,
  getByteBoundaryFromType: Va,
  getCacheKey: Pa,
  getDataFromObject: Ba,
  getLengthFromType: Ua,
  getMemoryLengthFromType: za,
  getNodeChildren: Ia,
  getTypeFromLength: Da,
  getTypedArrayFromType: Oa,
  getValueFromType: ka,
  getValueType: Fa,
  hash: Ea,
  hashArray: Ca,
  hashString: Aa,
});
const ja = { VERTEX: 'vertex', FRAGMENT: 'fragment' },
  qa = { NONE: 'none', FRAME: 'frame', RENDER: 'render', OBJECT: 'object' },
  Xa = {
    BOOLEAN: 'bool',
    INTEGER: 'int',
    FLOAT: 'float',
    VECTOR2: 'vec2',
    VECTOR3: 'vec3',
    VECTOR4: 'vec4',
    MATRIX2: 'mat2',
    MATRIX3: 'mat3',
    MATRIX4: 'mat4',
  },
  Ya = { READ_ONLY: 'readOnly', WRITE_ONLY: 'writeOnly', READ_WRITE: 'readWrite' },
  $a = ['fragment', 'vertex'],
  Za = ['setup', 'analyze', 'generate'],
  Ja = [...$a, 'compute'],
  Ka = ['x', 'y', 'z', 'w'],
  Qa = { analyze: 'setup', generate: 'analyze' };
let to = 0;
class eo extends $n {
  static get type() {
    return 'Node';
  }
  constructor(t = null) {
    (super(),
      (this.nodeType = t),
      (this.updateType = qa.NONE),
      (this.updateBeforeType = qa.NONE),
      (this.updateAfterType = qa.NONE),
      (this.uuid = c.generateUUID()),
      (this.version = 0),
      (this.global = !1),
      (this.parents = !1),
      (this.isNode = !0),
      (this._cacheKey = null),
      (this._cacheKeyVersion = 0),
      Object.defineProperty(this, 'id', { value: to++ }));
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  get type() {
    return this.constructor.type;
  }
  onUpdate(t, e) {
    return ((this.updateType = e), (this.update = t.bind(this.getSelf())), this);
  }
  onFrameUpdate(t) {
    return this.onUpdate(t, qa.FRAME);
  }
  onRenderUpdate(t) {
    return this.onUpdate(t, qa.RENDER);
  }
  onObjectUpdate(t) {
    return this.onUpdate(t, qa.OBJECT);
  }
  onReference(t) {
    return ((this.updateReference = t.bind(this.getSelf())), this);
  }
  getSelf() {
    return this.self || this;
  }
  updateReference() {
    return this;
  }
  isGlobal() {
    return this.global;
  }
  *getChildren() {
    for (const { childNode: t } of Ia(this)) yield t;
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  traverse(t) {
    t(this);
    for (const e of this.getChildren()) e.traverse(t);
  }
  getCacheKey(t = !1) {
    return (
      (!0 !== (t = t || this.version !== this._cacheKeyVersion) && null !== this._cacheKey) ||
        ((this._cacheKey = Ea(Pa(this, t), this.customCacheKey())), (this._cacheKeyVersion = this.version)),
      this._cacheKey
    );
  }
  customCacheKey() {
    return 0;
  }
  getScope() {
    return this;
  }
  getHash() {
    return this.uuid;
  }
  getUpdateType() {
    return this.updateType;
  }
  getUpdateBeforeType() {
    return this.updateBeforeType;
  }
  getUpdateAfterType() {
    return this.updateAfterType;
  }
  getElementType(t) {
    const e = this.getNodeType(t);
    return t.getElementType(e);
  }
  getMemberType() {
    return 'void';
  }
  getNodeType(t) {
    const e = t.getNodeProperties(this);
    return e.outputNode ? e.outputNode.getNodeType(t) : this.nodeType;
  }
  getShared(t) {
    const e = this.getHash(t);
    return t.getNodeFromHash(e) || this;
  }
  setup(t) {
    const e = t.getNodeProperties(this);
    let n = 0;
    for (const t of this.getChildren()) e['node' + n++] = t;
    return e.outputNode || null;
  }
  analyze(t, e = null) {
    const n = t.increaseUsage(this);
    if (!0 === this.parents) {
      const n = t.getDataFromNode(this, 'any');
      ((n.stages = n.stages || {}),
        (n.stages[t.shaderStage] = n.stages[t.shaderStage] || []),
        n.stages[t.shaderStage].push(e));
    }
    if (1 === n) {
      const e = t.getNodeProperties(this);
      for (const n of Object.values(e)) n && !0 === n.isNode && n.build(t, this);
    }
  }
  generate(t, e) {
    const { outputNode: n } = t.getNodeProperties(this);
    if (n && !0 === n.isNode) return n.build(t, e);
  }
  updateBefore() {
    console.warn('Abstract function.');
  }
  updateAfter() {
    console.warn('Abstract function.');
  }
  update() {
    console.warn('Abstract function.');
  }
  build(t, e = null) {
    const n = this.getShared(t);
    if (this !== n) return n.build(t, e);
    const i = t.getDataFromNode(this);
    ((i.buildStages = i.buildStages || {}), (i.buildStages[t.buildStage] = !0));
    const r = Qa[t.buildStage];
    if (r && !0 !== i.buildStages[r]) {
      const e = t.getBuildStage();
      (t.setBuildStage(r), this.build(t), t.setBuildStage(e));
    }
    (t.addNode(this), t.addChain(this));
    let s = null;
    const a = t.getBuildStage();
    if ('setup' === a) {
      this.updateReference(t);
      const e = t.getNodeProperties(this);
      if (!0 !== e.initialized) {
        ((e.initialized = !0), (e.outputNode = this.setup(t) || e.outputNode || null));
        for (const n of Object.values(e))
          if (n && !0 === n.isNode) {
            if (!0 === n.parents) {
              const e = t.getNodeProperties(n);
              ((e.parents = e.parents || []), e.parents.push(this));
            }
            n.build(t);
          }
      }
      s = e.outputNode;
    } else if ('analyze' === a) this.analyze(t, e);
    else if ('generate' === a) {
      if (1 === this.generate.length) {
        const n = this.getNodeType(t),
          i = t.getDataFromNode(this);
        ((s = i.snippet),
          void 0 === s
            ? void 0 === i.generated
              ? ((i.generated = !0), (s = this.generate(t) || ''), (i.snippet = s))
              : (console.warn('THREE.Node: Recursion detected.', this), (s = ''))
            : void 0 !== i.flowCodes &&
              void 0 !== t.context.nodeBlock &&
              t.addFlowCodeHierarchy(this, t.context.nodeBlock),
          (s = t.format(s, n, e)));
      } else s = this.generate(t, e) || '';
    }
    return (t.removeChain(this), t.addSequentialNode(this), s);
  }
  getSerializeChildren() {
    return Ia(this);
  }
  serialize(t) {
    const e = this.getSerializeChildren(),
      n = {};
    for (const { property: i, index: r, childNode: s } of e)
      void 0 !== r
        ? (void 0 === n[i] && (n[i] = Number.isInteger(r) ? [] : {}), (n[i][r] = s.toJSON(t.meta).uuid))
        : (n[i] = s.toJSON(t.meta).uuid);
    Object.keys(n).length > 0 && (t.inputNodes = n);
  }
  deserialize(t) {
    if (void 0 !== t.inputNodes) {
      const e = t.meta.nodes;
      for (const n in t.inputNodes)
        if (Array.isArray(t.inputNodes[n])) {
          const i = [];
          for (const r of t.inputNodes[n]) i.push(e[r]);
          this[n] = i;
        } else if ('object' == typeof t.inputNodes[n]) {
          const i = {};
          for (const r in t.inputNodes[n]) {
            const s = t.inputNodes[n][r];
            i[r] = e[s];
          }
          this[n] = i;
        } else {
          const i = t.inputNodes[n];
          this[n] = e[i];
        }
    }
  }
  toJSON(t) {
    const { uuid: e, type: n } = this,
      i = void 0 === t || 'string' == typeof t;
    i && (t = { textures: {}, images: {}, nodes: {} });
    let r = t.nodes[e];
    function s(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (
      (void 0 === r &&
        ((r = { uuid: e, type: n, meta: t, metadata: { version: 4.7, type: 'Node', generator: 'Node.toJSON' } }),
        !0 !== i && (t.nodes[r.uuid] = r),
        this.serialize(r),
        delete r.meta),
      i)
    ) {
      const e = s(t.textures),
        n = s(t.images),
        i = s(t.nodes);
      (e.length > 0 && (r.textures = e), n.length > 0 && (r.images = n), i.length > 0 && (r.nodes = i));
    }
    return r;
  }
}
class no extends eo {
  static get type() {
    return 'ArrayElementNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.indexNode = e), (this.isArrayElementNode = !0));
  }
  getNodeType(t) {
    return this.node.getElementType(t);
  }
  generate(t) {
    const e = this.indexNode.getNodeType(t);
    return `${this.node.build(t)}[ ${this.indexNode.build(t, !t.isVector(e) && t.isInteger(e) ? e : 'uint')} ]`;
  }
}
class io extends eo {
  static get type() {
    return 'ConvertNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.convertTo = e));
  }
  getNodeType(t) {
    const e = this.node.getNodeType(t);
    let n = null;
    for (const i of this.convertTo.split('|')) (null !== n && t.getTypeLength(e) !== t.getTypeLength(i)) || (n = i);
    return n;
  }
  serialize(t) {
    (super.serialize(t), (t.convertTo = this.convertTo));
  }
  deserialize(t) {
    (super.deserialize(t), (this.convertTo = t.convertTo));
  }
  generate(t, e) {
    const n = this.node,
      i = this.getNodeType(t),
      r = n.build(t, i);
    return t.format(r, i, e);
  }
}
class ro extends eo {
  static get type() {
    return 'TempNode';
  }
  constructor(t = null) {
    (super(t), (this.isTempNode = !0));
  }
  hasDependencies(t) {
    return t.getDataFromNode(this).usageCount > 1;
  }
  build(t, e) {
    if ('generate' === t.getBuildStage()) {
      const n = t.getVectorType(this.getNodeType(t, e)),
        i = t.getDataFromNode(this);
      if (void 0 !== i.propertyName) return t.format(i.propertyName, n, e);
      if ('void' !== n && 'void' !== e && this.hasDependencies(t)) {
        const r = super.build(t, n),
          s = t.getVarFromNode(this, null, n),
          a = t.getPropertyName(s);
        return (
          t.addLineFlowCode(`${a} = ${r}`, this),
          (i.snippet = r),
          (i.propertyName = a),
          t.format(i.propertyName, n, e)
        );
      }
    }
    return super.build(t, e);
  }
}
class so extends ro {
  static get type() {
    return 'JoinNode';
  }
  constructor(t = [], e = null) {
    (super(e), (this.nodes = t));
  }
  getNodeType(t) {
    return null !== this.nodeType
      ? t.getVectorType(this.nodeType)
      : t.getTypeFromLength(this.nodes.reduce((e, n) => e + t.getTypeLength(n.getNodeType(t)), 0));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = t.getTypeLength(n),
      r = this.nodes,
      s = t.getComponentType(n),
      a = [];
    let o = 0;
    for (const e of r) {
      if (o >= i) {
        console.error(`THREE.TSL: Length of parameters exceeds maximum length of function '${n}()' type.`);
        break;
      }
      let r,
        l = e.getNodeType(t),
        c = t.getTypeLength(l);
      (o + c > i &&
        (console.error(`THREE.TSL: Length of '${n}()' data exceeds maximum length of output type.`),
        (c = i - o),
        (l = t.getTypeFromLength(c))),
        (o += c),
        (r = e.build(t, l)));
      const u = t.getComponentType(l);
      (u !== s && (r = t.format(r, u, s)), a.push(r));
    }
    const l = `${t.getType(n)}( ${a.join(', ')} )`;
    return t.format(l, n, e);
  }
}
const ao = Ka.join('');
class oo extends eo {
  static get type() {
    return 'SplitNode';
  }
  constructor(t, e = 'x') {
    (super(), (this.node = t), (this.components = e), (this.isSplitNode = !0));
  }
  getVectorLength() {
    let t = this.components.length;
    for (const e of this.components) t = Math.max(Ka.indexOf(e) + 1, t);
    return t;
  }
  getComponentType(t) {
    return t.getComponentType(this.node.getNodeType(t));
  }
  getNodeType(t) {
    return t.getTypeFromLength(this.components.length, this.getComponentType(t));
  }
  generate(t, e) {
    const n = this.node,
      i = t.getTypeLength(n.getNodeType(t));
    let r = null;
    if (i > 1) {
      let s = null;
      this.getVectorLength() >= i && (s = t.getTypeFromLength(this.getVectorLength(), this.getComponentType(t)));
      const a = n.build(t, s);
      r =
        this.components.length === i && this.components === ao.slice(0, this.components.length)
          ? t.format(a, s, e)
          : t.format(`${a}.${this.components}`, this.getNodeType(t), e);
    } else r = n.build(t, e);
    return r;
  }
  serialize(t) {
    (super.serialize(t), (t.components = this.components));
  }
  deserialize(t) {
    (super.deserialize(t), (this.components = t.components));
  }
}
class lo extends ro {
  static get type() {
    return 'SetNode';
  }
  constructor(t, e, n) {
    (super(), (this.sourceNode = t), (this.components = e), (this.targetNode = n));
  }
  getNodeType(t) {
    return this.sourceNode.getNodeType(t);
  }
  generate(t) {
    const { sourceNode: e, components: n, targetNode: i } = this,
      r = this.getNodeType(t),
      s = t.getComponentType(i.getNodeType(t)),
      a = t.getTypeFromLength(n.length, s),
      o = i.build(t, a),
      l = e.build(t, r),
      c = t.getTypeLength(r),
      u = [];
    for (let t = 0; t < c; t++) {
      const e = Ka[t];
      e === n[0] ? (u.push(o), (t += n.length - 1)) : u.push(l + '.' + e);
    }
    return `${t.getType(r)}( ${u.join(', ')} )`;
  }
}
class co extends ro {
  static get type() {
    return 'FlipNode';
  }
  constructor(t, e) {
    (super(), (this.sourceNode = t), (this.components = e));
  }
  getNodeType(t) {
    return this.sourceNode.getNodeType(t);
  }
  generate(t) {
    const { components: e, sourceNode: n } = this,
      i = this.getNodeType(t),
      r = n.build(t),
      s = t.getVarFromNode(this),
      a = t.getPropertyName(s);
    t.addLineFlowCode(a + ' = ' + r, this);
    const o = t.getTypeLength(i),
      l = [];
    let c = 0;
    for (let t = 0; t < o; t++) {
      const n = Ka[t];
      n === e[c] ? (l.push('1.0 - ' + a + '.' + n), c++) : l.push(a + '.' + n);
    }
    return `${t.getType(i)}( ${l.join(', ')} )`;
  }
}
class uo extends eo {
  static get type() {
    return 'InputNode';
  }
  constructor(t, e = null) {
    (super(e), (this.isInputNode = !0), (this.value = t), (this.precision = null));
  }
  getNodeType() {
    return null === this.nodeType ? Fa(this.value) : this.nodeType;
  }
  getInputType(t) {
    return this.getNodeType(t);
  }
  setPrecision(t) {
    return ((this.precision = t), this);
  }
  serialize(t) {
    (super.serialize(t),
      (t.value = this.value),
      this.value && this.value.toArray && (t.value = this.value.toArray()),
      (t.valueType = Fa(this.value)),
      (t.nodeType = this.nodeType),
      'ArrayBuffer' === t.valueType && (t.value = Ha(t.value)),
      (t.precision = this.precision));
  }
  deserialize(t) {
    (super.deserialize(t),
      (this.nodeType = t.nodeType),
      (this.value = Array.isArray(t.value) ? ka(t.valueType, ...t.value) : t.value),
      (this.precision = t.precision || null),
      this.value && this.value.fromArray && (this.value = this.value.fromArray(t.value)));
  }
  generate() {
    console.warn('Abstract function.');
  }
}
const ho = /float|u?int/;
class po extends uo {
  static get type() {
    return 'ConstNode';
  }
  constructor(t, e = null) {
    (super(t, e), (this.isConstNode = !0));
  }
  generateConst(t) {
    return t.generateConst(this.getNodeType(t), this.value);
  }
  generate(t, e) {
    const n = this.getNodeType(t);
    return ho.test(n) && ho.test(e) ? t.generateConst(e, this.value) : t.format(this.generateConst(t), n, e);
  }
}
class mo extends eo {
  static get type() {
    return 'MemberNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.property = e), (this.isMemberNode = !0));
  }
  getNodeType(t) {
    return this.node.getMemberType(t, this.property);
  }
  generate(t) {
    return this.node.build(t) + '.' + this.property;
  }
}
let fo = null;
const go = new Map();
function vo(t, e) {
  if (go.has(t)) console.warn(`THREE.TSL: Redefinition of method chaining '${t}'.`);
  else {
    if ('function' != typeof e) throw new Error(`THREE.TSL: Node element ${t} is not a function`);
    go.set(t, e);
  }
}
const yo = (t) => t.replace(/r|s/g, 'x').replace(/g|t/g, 'y').replace(/b|p/g, 'z').replace(/a|q/g, 'w'),
  xo = (t) => yo(t).split('').sort().join(''),
  _o = {
    setup(t, e) {
      const n = e.shift();
      return t(jo(n), ...e);
    },
    get(t, e, n) {
      if ('string' == typeof e && void 0 === t[e]) {
        if (!0 !== t.isStackNode && 'assign' === e) return (...t) => (fo.assign(n, ...t), n);
        if (go.has(e)) {
          const i = go.get(e);
          return t.isStackNode ? (...t) => n.add(i(...t)) : (...t) => i(n, ...t);
        }
        if ('self' === e) return t;
        if (e.endsWith('Assign') && go.has(e.slice(0, e.length - 6))) {
          const i = go.get(e.slice(0, e.length - 6));
          return t.isStackNode ? (...t) => n.assign(t[0], i(...t)) : (...t) => n.assign(i(n, ...t));
        }
        if (!0 === /^[xyzwrgbastpq]{1,4}$/.test(e)) return ((e = yo(e)), Wo(new oo(n, e)));
        if (!0 === /^set[XYZWRGBASTPQ]{1,4}$/.test(e))
          return ((e = xo(e.slice(3).toLowerCase())), (n) => Wo(new lo(t, e, Wo(n))));
        if (!0 === /^flip[XYZWRGBASTPQ]{1,4}$/.test(e))
          return ((e = xo(e.slice(4).toLowerCase())), () => Wo(new co(Wo(t), e)));
        if ('width' === e || 'height' === e || 'depth' === e)
          return (
            'width' === e ? (e = 'x') : 'height' === e ? (e = 'y') : 'depth' === e && (e = 'z'),
            Wo(new oo(t, e))
          );
        if (!0 === /^\d+$/.test(e)) return Wo(new no(n, new po(Number(e), 'uint')));
        if (!0 === /^get$/.test(e)) return (t) => Wo(new mo(n, t));
      }
      return Reflect.get(t, e, n);
    },
    set: (t, e, n, i) =>
      'string' != typeof e ||
      void 0 !== t[e] ||
      (!0 !== /^[xyzwrgbastpq]{1,4}$/.test(e) &&
        'width' !== e &&
        'height' !== e &&
        'depth' !== e &&
        !0 !== /^\d+$/.test(e))
        ? Reflect.set(t, e, n, i)
        : (i[e].assign(n), !0),
  },
  bo = new WeakMap(),
  So = new WeakMap(),
  To = function (t, e = null) {
    for (const n in t) t[n] = Wo(t[n], e);
    return t;
  },
  Mo = function (t, e = null) {
    const n = t.length;
    for (let i = 0; i < n; i++) t[i] = Wo(t[i], e);
    return t;
  },
  wo = function (t, e = null, n = null, i = null) {
    const r = (t) => Wo(null !== i ? Object.assign(t, i) : t);
    let s,
      a,
      o,
      l = e;
    function c(e) {
      let n;
      return (
        (n = l ? (/[a-z]/i.test(l) ? l + '()' : l) : t.type),
        void 0 !== a && e.length < a
          ? (console.error(`THREE.TSL: "${n}" parameter length is less than minimum required.`),
            e.concat(new Array(a - e.length).fill(0)))
          : void 0 !== o && e.length > o
            ? (console.error(`THREE.TSL: "${n}" parameter length exceeds limit.`), e.slice(0, o))
            : e
      );
    }
    return (
      null === e
        ? (s = (...e) => r(new t(...qo(c(e)))))
        : null !== n
          ? ((n = Wo(n)), (s = (...i) => r(new t(e, ...qo(c(i)), n))))
          : (s = (...n) => r(new t(e, ...qo(c(n))))),
      (s.setParameterLength = (...t) => (1 === t.length ? (a = o = t[0]) : 2 === t.length && ([a, o] = t), s)),
      (s.setName = (t) => ((l = t), s)),
      s
    );
  },
  No = function (t, ...e) {
    return Wo(new t(...qo(e)));
  };
class Ao extends eo {
  constructor(t, e) {
    (super(), (this.shaderNode = t), (this.inputNodes = e), (this.isShaderCallNodeInternal = !0));
  }
  getNodeType(t) {
    return this.shaderNode.nodeType || this.getOutputNode(t).getNodeType(t);
  }
  getMemberType(t, e) {
    return this.getOutputNode(t).getMemberType(t, e);
  }
  call(t) {
    const { shaderNode: e, inputNodes: n } = this,
      i = t.getNodeProperties(e),
      r = e.namespace && e.namespace === t.namespace ? t.getNamespace('once') : 'once';
    if (i[r]) return i[r];
    let s = null;
    if (e.layout) {
      let i = So.get(t.constructor);
      void 0 === i && ((i = new WeakMap()), So.set(t.constructor, i));
      let r = i.get(e);
      (void 0 === r && ((r = Wo(t.buildFunctionNode(e))), i.set(e, r)), t.addInclude(r), (s = Wo(r.call(n))));
    } else {
      const i = e.jsFunc,
        r = null !== n || i.length > 1 ? i(n || [], t) : i(t);
      s = Wo(r);
    }
    return (e.once && (i[r] = s), s);
  }
  setupOutput(t) {
    return (t.addStack(), (t.stack.outputNode = this.call(t)), t.removeStack());
  }
  getOutputNode(t) {
    const e = t.getNodeProperties(this),
      n = t.getOutputNamespace();
    return ((e[n] = e[n] || this.setupOutput(t)), e[n]);
  }
  build(t, e = null) {
    let n = null;
    const i = t.getBuildStage(),
      r = t.getNodeProperties(this),
      s = t.getOutputNamespace(),
      a = this.getOutputNode(t);
    if ('setup' === i) {
      const e = t.getNamespace('initialized');
      (!0 !== r[e] && ((r[e] = !0), (r[s] = this.getOutputNode(t)), r[s].build(t)), (n = r[s]));
    } else 'analyze' === i ? a.build(t, e) : 'generate' === i && (n = a.build(t, e) || '');
    return n;
  }
}
class Co extends eo {
  constructor(t, e) {
    (super(e), (this.jsFunc = t), (this.layout = null), (this.global = !0), (this.once = !1), (this.namespace = null));
  }
  setLayout(t) {
    return ((this.layout = t), this);
  }
  call(t = null) {
    return (jo(t), Wo(new Ao(this, t)));
  }
  setup() {
    return this.call();
  }
}
const Eo = [!1, !0],
  Po = [0, 1, 2, 3],
  Io = [-1, -2],
  Ro = [0.5, 1.5, 1 / 3, 1e-6, 1e6, Math.PI, 2 * Math.PI, 1 / Math.PI, 2 / Math.PI, 1 / (2 * Math.PI), Math.PI / 2],
  Lo = new Map();
for (const t of Eo) Lo.set(t, new po(t));
const Do = new Map();
for (const t of Po) Do.set(t, new po(t, 'uint'));
const Oo = new Map([...Do].map((t) => new po(t.value, 'int')));
for (const t of Io) Oo.set(t, new po(t, 'int'));
const Uo = new Map([...Oo].map((t) => new po(t.value)));
for (const t of Ro) Uo.set(t, new po(t));
for (const t of Ro) Uo.set(-t, new po(-t));
const zo = { bool: Lo, uint: Do, ints: Oo, float: Uo },
  Vo = new Map([...Lo, ...Uo]),
  Fo = (t, e) => (Vo.has(t) ? Vo.get(t) : !0 === t.isNode ? t : new po(t, e)),
  ko = function (t, e = null) {
    return (...n) => {
      if (
        ((0 === n.length || (!['bool', 'float', 'int', 'uint'].includes(t) && n.every((t) => 'object' != typeof t))) &&
          (n = [ka(t, ...n)]),
        1 === n.length && null !== e && e.has(n[0]))
      )
        return Wo(e.get(n[0]));
      if (1 === n.length) {
        const e = Fo(n[0], t);
        return ((t) => {
          try {
            return t.getNodeType();
          } catch (t) {
            return;
          }
        })(e) === t
          ? Wo(e)
          : Wo(new io(e, t));
      }
      const i = n.map((t) => Fo(t));
      return Wo(new so(i, t));
    };
  },
  Bo = (t) => ('object' == typeof t && null !== t ? t.value : t),
  Ho = (t) => (null != t ? t.nodeType || t.convertTo || ('string' == typeof t ? t : null) : null);
function Go(t, e) {
  return new Proxy(new Co(t, e), _o);
}
const Wo = (t, e = null) =>
    (function (t, e = null) {
      const n = Fa(t);
      if ('node' === n) {
        let e = bo.get(t);
        return (void 0 === e && ((e = new Proxy(t, _o)), bo.set(t, e), bo.set(e, e)), e);
      }
      return (null === e && ('float' === n || 'boolean' === n)) || (n && 'shader' !== n && 'string' !== n)
        ? Wo(Fo(t, e))
        : 'shader' === n
          ? Zo(t)
          : t;
    })(t, e),
  jo = (t, e = null) => new To(t, e),
  qo = (t, e = null) => new Mo(t, e),
  Xo = (...t) => new wo(...t),
  Yo = (...t) => new No(...t);
let $o = 0;
const Zo = (t, e = null) => {
    let n = null;
    null !== e &&
      ('object' == typeof e
        ? (n = e.return)
        : ('string' == typeof e ? (n = e) : console.error('THREE.TSL: Invalid layout type.'), (e = null)));
    const i = new Go(t, n),
      r = (...t) => {
        let e;
        jo(t);
        e = t[0] && (t[0].isNode || Object.getPrototypeOf(t[0]) !== Object.prototype) ? [...t] : t[0];
        const r = i.call(e);
        return ('void' === n && r.toStack(), r);
      };
    if (
      ((r.shaderNode = i),
      (r.id = i.id),
      (r.getNodeType = (...t) => i.getNodeType(...t)),
      (r.getCacheKey = (...t) => i.getCacheKey(...t)),
      (r.setLayout = (t) => (i.setLayout(t), r)),
      (r.once = (t = null) => ((i.once = !0), (i.namespace = t), r)),
      null !== e)
    ) {
      if ('object' != typeof e.inputs) {
        const t = { name: 'fn' + $o++, type: n, inputs: [] };
        for (const n in e) 'return' !== n && t.inputs.push({ name: n, type: e[n] });
        e = t;
      }
      r.setLayout(e);
    }
    return r;
  },
  Jo = (t) => {
    fo = t;
  },
  Ko = () => fo,
  Qo = (...t) => fo.If(...t),
  tl = (...t) => fo.Switch(...t);
function el(t) {
  return (fo && fo.add(t), t);
}
vo('toStack', el);
const nl = new ko('color'),
  il = new ko('float', zo.float),
  rl = new ko('int', zo.ints),
  sl = new ko('uint', zo.uint),
  al = new ko('bool', zo.bool),
  ol = new ko('vec2'),
  ll = new ko('ivec2'),
  cl = new ko('uvec2'),
  ul = new ko('bvec2'),
  hl = new ko('vec3'),
  dl = new ko('ivec3'),
  pl = new ko('uvec3'),
  ml = new ko('bvec3'),
  fl = new ko('vec4'),
  gl = new ko('ivec4'),
  vl = new ko('uvec4'),
  yl = new ko('bvec4'),
  xl = new ko('mat2'),
  _l = new ko('mat3'),
  bl = new ko('mat4'),
  Sl = (t = '') => Wo(new po(t, 'string')),
  Tl = (t) => Wo(new po(t, 'ArrayBuffer'));
(vo('toColor', nl),
  vo('toFloat', il),
  vo('toInt', rl),
  vo('toUint', sl),
  vo('toBool', al),
  vo('toVec2', ol),
  vo('toIVec2', ll),
  vo('toUVec2', cl),
  vo('toBVec2', ul),
  vo('toVec3', hl),
  vo('toIVec3', dl),
  vo('toUVec3', pl),
  vo('toBVec3', ml),
  vo('toVec4', fl),
  vo('toIVec4', gl),
  vo('toUVec4', vl),
  vo('toBVec4', yl),
  vo('toMat2', xl),
  vo('toMat3', _l),
  vo('toMat4', bl));
const Ml = Xo(no).setParameterLength(2),
  wl = (t, e) => Wo(new io(Wo(t), e)),
  Nl = (t, e) => Wo(new oo(Wo(t), e));
(vo('element', Ml), vo('convert', wl));
const Al = (t) => (console.warn('THREE.TSL: append() has been renamed to Stack().'), el(t));
vo('append', (t) => (console.warn('THREE.TSL: .append() has been renamed to .toStack().'), el(t)));
const Cl = (...t) => (console.warn('THREE.TSL: tslFn() has been renamed to Fn().'), Zo(...t));
class El extends eo {
  static get type() {
    return 'PropertyNode';
  }
  constructor(t, e = null, n = !1) {
    (super(t), (this.name = e), (this.varying = n), (this.isPropertyNode = !0), (this.global = !0));
  }
  getHash(t) {
    return this.name || super.getHash(t);
  }
  generate(t) {
    let e;
    return (
      !0 === this.varying
        ? ((e = t.getVaryingFromNode(this, this.name)), (e.needsInterpolation = !0))
        : (e = t.getVarFromNode(this, this.name)),
      t.getPropertyName(e)
    );
  }
}
const Pl = (t, e) => Wo(new El(t, e)),
  Il = (t, e) => Wo(new El(t, e, !0)),
  Rl = Yo(El, 'vec4', 'DiffuseColor'),
  Ll = Yo(El, 'vec3', 'EmissiveColor'),
  Dl = Yo(El, 'float', 'Roughness'),
  Ol = Yo(El, 'float', 'Metalness'),
  Ul = Yo(El, 'float', 'Clearcoat'),
  zl = Yo(El, 'float', 'ClearcoatRoughness'),
  Vl = Yo(El, 'vec3', 'Sheen'),
  Fl = Yo(El, 'float', 'SheenRoughness'),
  kl = Yo(El, 'float', 'Iridescence'),
  Bl = Yo(El, 'float', 'IridescenceIOR'),
  Hl = Yo(El, 'float', 'IridescenceThickness'),
  Gl = Yo(El, 'float', 'AlphaT'),
  Wl = Yo(El, 'float', 'Anisotropy'),
  jl = Yo(El, 'vec3', 'AnisotropyT'),
  ql = Yo(El, 'vec3', 'AnisotropyB'),
  Xl = Yo(El, 'color', 'SpecularColor'),
  Yl = Yo(El, 'float', 'SpecularF90'),
  $l = Yo(El, 'float', 'Shininess'),
  Zl = Yo(El, 'vec4', 'Output'),
  Jl = Yo(El, 'float', 'dashSize'),
  Kl = Yo(El, 'float', 'gapSize'),
  Ql = Yo(El, 'float', 'pointWidth'),
  tc = Yo(El, 'float', 'IOR'),
  ec = Yo(El, 'float', 'Transmission'),
  nc = Yo(El, 'float', 'Thickness'),
  ic = Yo(El, 'float', 'AttenuationDistance'),
  rc = Yo(El, 'color', 'AttenuationColor'),
  sc = Yo(El, 'float', 'Dispersion');
class ac extends eo {
  static get type() {
    return 'UniformGroupNode';
  }
  constructor(t, e = !1, n = 1) {
    (super('string'), (this.name = t), (this.shared = e), (this.order = n), (this.isUniformGroup = !0));
  }
  serialize(t) {
    (super.serialize(t), (t.name = this.name), (t.version = this.version), (t.shared = this.shared));
  }
  deserialize(t) {
    (super.deserialize(t), (this.name = t.name), (this.version = t.version), (this.shared = t.shared));
  }
}
const oc = (t) => new ac(t),
  lc = (t, e = 0) => new ac(t, !0, e),
  cc = lc('frame'),
  uc = lc('render'),
  hc = oc('object');
class dc extends uo {
  static get type() {
    return 'UniformNode';
  }
  constructor(t, e = null) {
    (super(t, e), (this.isUniformNode = !0), (this.name = ''), (this.groupNode = hc));
  }
  label(t) {
    return ((this.name = t), this);
  }
  setGroup(t) {
    return ((this.groupNode = t), this);
  }
  getGroup() {
    return this.groupNode;
  }
  getUniformHash(t) {
    return this.getHash(t);
  }
  onUpdate(t, e) {
    const n = this.getSelf();
    return (
      (t = t.bind(n)),
      super.onUpdate((e) => {
        const i = t(e, n);
        void 0 !== i && (this.value = i);
      }, e)
    );
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = this.getUniformHash(t);
    let r = t.getNodeFromHash(i);
    void 0 === r && (t.setHashNode(this, i), (r = this));
    const s = r.getInputType(t),
      a = t.getUniformFromNode(r, s, t.shaderStage, this.name || t.context.label),
      o = t.getPropertyName(a);
    return (void 0 !== t.context.label && delete t.context.label, t.format(o, n, e));
  }
}
const pc = (t, e) => {
  const n = Ho(e || t),
    i = t && !0 === t.isNode ? (t.node && t.node.value) || t.value : t;
  return Wo(new dc(i, n));
};
class mc extends ro {
  static get type() {
    return 'ArrayNode';
  }
  constructor(t, e, n = null) {
    (super(t), (this.count = e), (this.values = n), (this.isArrayNode = !0));
  }
  getNodeType(t) {
    return (null === this.nodeType && (this.nodeType = this.values[0].getNodeType(t)), this.nodeType);
  }
  getElementType(t) {
    return this.getNodeType(t);
  }
  generate(t) {
    const e = this.getNodeType(t);
    return t.generateArray(e, this.count, this.values);
  }
}
const fc = (...t) => {
  let e;
  if (1 === t.length) {
    const n = t[0];
    e = new mc(null, n.length, n);
  } else {
    const n = t[0],
      i = t[1];
    e = new mc(n, i);
  }
  return Wo(e);
};
vo('toArray', (t, e) => fc(Array(e).fill(t)));
class gc extends ro {
  static get type() {
    return 'AssignNode';
  }
  constructor(t, e) {
    (super(), (this.targetNode = t), (this.sourceNode = e), (this.isAssignNode = !0));
  }
  hasDependencies() {
    return !1;
  }
  getNodeType(t, e) {
    return 'void' !== e ? this.targetNode.getNodeType(t) : 'void';
  }
  needsSplitAssign(t) {
    const { targetNode: e } = this;
    if (!1 === t.isAvailable('swizzleAssign') && e.isSplitNode && e.components.length > 1) {
      const n = t.getTypeLength(e.node.getNodeType(t));
      return Ka.join('').slice(0, n) !== e.components;
    }
    return !1;
  }
  setup(t) {
    const { targetNode: e, sourceNode: n } = this,
      i = t.getNodeProperties(this);
    ((i.sourceNode = n), (i.targetNode = e.context({ assign: !0 })));
  }
  generate(t, e) {
    const { targetNode: n, sourceNode: i } = t.getNodeProperties(this),
      r = this.needsSplitAssign(t),
      s = n.getNodeType(t),
      a = n.build(t),
      o = i.build(t, s),
      l = i.getNodeType(t),
      c = t.getDataFromNode(this);
    let u;
    if (!0 === c.initialized) 'void' !== e && (u = a);
    else if (r) {
      const i = t.getVarFromNode(this, null, s),
        r = t.getPropertyName(i);
      t.addLineFlowCode(`${r} = ${o}`, this);
      const l = n.node,
        c = l.node.context({ assign: !0 }).build(t);
      for (let e = 0; e < l.components.length; e++) {
        const n = l.components[e];
        t.addLineFlowCode(`${c}.${n} = ${r}[ ${e} ]`, this);
      }
      'void' !== e && (u = a);
    } else
      ((u = `${a} = ${o}`), ('void' !== e && 'void' !== l) || (t.addLineFlowCode(u, this), 'void' !== e && (u = a)));
    return ((c.initialized = !0), t.format(u, s, e));
  }
}
const vc = Xo(gc).setParameterLength(2);
vo('assign', vc);
class yc extends ro {
  static get type() {
    return 'FunctionCallNode';
  }
  constructor(t = null, e = {}) {
    (super(), (this.functionNode = t), (this.parameters = e));
  }
  setParameters(t) {
    return ((this.parameters = t), this);
  }
  getParameters() {
    return this.parameters;
  }
  getNodeType(t) {
    return this.functionNode.getNodeType(t);
  }
  generate(t) {
    const e = [],
      n = this.functionNode,
      i = n.getInputs(t),
      r = this.parameters,
      s = (e, n) => {
        const i = n.type;
        let r;
        return ((r = 'pointer' === i ? '&' + e.build(t) : e.build(t, i)), r);
      };
    if (Array.isArray(r)) {
      if (r.length > i.length)
        (console.error("THREE.TSL: The number of provided parameters exceeds the expected number of inputs in 'Fn()'."),
          (r.length = i.length));
      else if (r.length < i.length)
        for (
          console.error(
            "THREE.TSL: The number of provided parameters is less than the expected number of inputs in 'Fn()'."
          );
          r.length < i.length;
        )
          r.push(il(0));
      for (let t = 0; t < r.length; t++) e.push(s(r[t], i[t]));
    } else
      for (const t of i) {
        const n = r[t.name];
        void 0 !== n
          ? e.push(s(n, t))
          : (console.error(`THREE.TSL: Input '${t.name}' not found in 'Fn()'.`), e.push(s(il(0), t)));
      }
    return `${n.build(t, 'property')}( ${e.join(', ')} )`;
  }
}
const xc = (t, ...e) => ((e = e.length > 1 || (e[0] && !0 === e[0].isNode) ? qo(e) : jo(e[0])), Wo(new yc(Wo(t), e)));
vo('call', xc);
const _c = {
  '==': 'equal',
  '!=': 'notEqual',
  '<': 'lessThan',
  '>': 'greaterThan',
  '<=': 'lessThanEqual',
  '>=': 'greaterThanEqual',
  '%': 'mod',
};
class bc extends ro {
  static get type() {
    return 'OperatorNode';
  }
  constructor(t, e, n, ...i) {
    if ((super(), i.length > 0)) {
      let r = new bc(t, e, n);
      for (let e = 0; e < i.length - 1; e++) r = new bc(t, r, i[e]);
      ((e = r), (n = i[i.length - 1]));
    }
    ((this.op = t), (this.aNode = e), (this.bNode = n), (this.isOperatorNode = !0));
  }
  getOperatorMethod(t, e) {
    return t.getMethod(_c[this.op], e);
  }
  getNodeType(t) {
    const e = this.op,
      n = this.aNode,
      i = this.bNode,
      r = n.getNodeType(t),
      s = i ? i.getNodeType(t) : null;
    if ('void' === r || 'void' === s) return 'void';
    if ('%' === e) return r;
    if ('~' === e || '&' === e || '|' === e || '^' === e || '>>' === e || '<<' === e) return t.getIntegerType(r);
    if ('!' === e || '&&' === e || '||' === e || '^^' === e) return 'bool';
    if ('==' === e || '!=' === e || '<' === e || '>' === e || '<=' === e || '>=' === e) {
      const e = Math.max(t.getTypeLength(r), t.getTypeLength(s));
      return e > 1 ? `bvec${e}` : 'bool';
    }
    if (t.isMatrix(r)) {
      if ('float' === s) return r;
      if (t.isVector(s)) return t.getVectorFromMatrix(r);
      if (t.isMatrix(s)) return r;
    } else if (t.isMatrix(s)) {
      if ('float' === r) return s;
      if (t.isVector(r)) return t.getVectorFromMatrix(s);
    }
    return t.getTypeLength(s) > t.getTypeLength(r) ? s : r;
  }
  generate(t, e) {
    const n = this.op,
      { aNode: i, bNode: r } = this,
      s = this.getNodeType(t);
    let a = null,
      o = null;
    'void' !== s
      ? ((a = i.getNodeType(t)),
        (o = r ? r.getNodeType(t) : null),
        '<' === n || '>' === n || '<=' === n || '>=' === n || '==' === n || '!=' === n
          ? t.isVector(a)
            ? (o = a)
            : t.isVector(o)
              ? (a = o)
              : a !== o && (a = o = 'float')
          : '>>' === n || '<<' === n
            ? ((a = s), (o = t.changeComponentType(o, 'uint')))
            : '%' === n
              ? ((a = s), (o = t.isInteger(a) && t.isInteger(o) ? o : a))
              : t.isMatrix(a)
                ? 'float' === o
                  ? (o = 'float')
                  : t.isVector(o)
                    ? (o = t.getVectorFromMatrix(a))
                    : t.isMatrix(o) || (a = o = s)
                : (a = t.isMatrix(o)
                    ? 'float' === a
                      ? 'float'
                      : t.isVector(a)
                        ? t.getVectorFromMatrix(o)
                        : (o = s)
                    : (o = s)))
      : (a = o = s);
    const l = i.build(t, a),
      c = r ? r.build(t, o) : null,
      u = t.getFunctionOperator(n);
    if ('void' !== e) {
      const i = t.renderer.coordinateSystem === Wn;
      if ('==' === n || '!=' === n || '<' === n || '>' === n || '<=' === n || '>=' === n)
        return i && t.isVector(a)
          ? t.format(`${this.getOperatorMethod(t, e)}( ${l}, ${c} )`, s, e)
          : t.format(`( ${l} ${n} ${c} )`, s, e);
      if ('%' === n)
        return t.isInteger(o)
          ? t.format(`( ${l} % ${c} )`, s, e)
          : t.format(`${this.getOperatorMethod(t, s)}( ${l}, ${c} )`, s, e);
      if ('!' === n || '~' === n) return t.format(`(${n}${l})`, a, e);
      if (u) return t.format(`${u}( ${l}, ${c} )`, s, e);
      if (t.isMatrix(a) && 'float' === o) return t.format(`( ${c} ${n} ${l} )`, s, e);
      if ('float' === a && t.isMatrix(o)) return t.format(`${l} ${n} ${c}`, s, e);
      {
        let r = `( ${l} ${n} ${c} )`;
        return (!i && 'bool' === s && t.isVector(a) && t.isVector(o) && (r = `all${r}`), t.format(r, s, e));
      }
    }
    if ('void' !== a)
      return u
        ? t.format(`${u}( ${l}, ${c} )`, s, e)
        : t.isMatrix(a) && 'float' === o
          ? t.format(`${c} ${n} ${l}`, s, e)
          : t.format(`${l} ${n} ${c}`, s, e);
  }
  serialize(t) {
    (super.serialize(t), (t.op = this.op));
  }
  deserialize(t) {
    (super.deserialize(t), (this.op = t.op));
  }
}
const Sc = Xo(bc, '+')
    .setParameterLength(2, 1 / 0)
    .setName('add'),
  Tc = Xo(bc, '-')
    .setParameterLength(2, 1 / 0)
    .setName('sub'),
  Mc = Xo(bc, '*')
    .setParameterLength(2, 1 / 0)
    .setName('mul'),
  wc = Xo(bc, '/')
    .setParameterLength(2, 1 / 0)
    .setName('div'),
  Nc = Xo(bc, '%').setParameterLength(2).setName('mod'),
  Ac = Xo(bc, '==').setParameterLength(2).setName('equal'),
  Cc = Xo(bc, '!=').setParameterLength(2).setName('notEqual'),
  Ec = Xo(bc, '<').setParameterLength(2).setName('lessThan'),
  Pc = Xo(bc, '>').setParameterLength(2).setName('greaterThan'),
  Ic = Xo(bc, '<=').setParameterLength(2).setName('lessThanEqual'),
  Rc = Xo(bc, '>=').setParameterLength(2).setName('greaterThanEqual'),
  Lc = Xo(bc, '&&')
    .setParameterLength(2, 1 / 0)
    .setName('and'),
  Dc = Xo(bc, '||')
    .setParameterLength(2, 1 / 0)
    .setName('or'),
  Oc = Xo(bc, '!').setParameterLength(1).setName('not'),
  Uc = Xo(bc, '^^').setParameterLength(2).setName('xor'),
  zc = Xo(bc, '&').setParameterLength(2).setName('bitAnd'),
  Vc = Xo(bc, '~').setParameterLength(2).setName('bitNot'),
  Fc = Xo(bc, '|').setParameterLength(2).setName('bitOr'),
  kc = Xo(bc, '^').setParameterLength(2).setName('bitXor'),
  Bc = Xo(bc, '<<').setParameterLength(2).setName('shiftLeft'),
  Hc = Xo(bc, '>>').setParameterLength(2).setName('shiftRight'),
  Gc = Zo(([t]) => (t.addAssign(1), t)),
  Wc = Zo(([t]) => (t.subAssign(1), t)),
  jc = Zo(([t]) => {
    const e = rl(t).toConst();
    return (t.addAssign(1), e);
  }),
  qc = Zo(([t]) => {
    const e = rl(t).toConst();
    return (t.subAssign(1), e);
  });
(vo('add', Sc),
  vo('sub', Tc),
  vo('mul', Mc),
  vo('div', wc),
  vo('mod', Nc),
  vo('equal', Ac),
  vo('notEqual', Cc),
  vo('lessThan', Ec),
  vo('greaterThan', Pc),
  vo('lessThanEqual', Ic),
  vo('greaterThanEqual', Rc),
  vo('and', Lc),
  vo('or', Dc),
  vo('not', Oc),
  vo('xor', Uc),
  vo('bitAnd', zc),
  vo('bitNot', Vc),
  vo('bitOr', Fc),
  vo('bitXor', kc),
  vo('shiftLeft', Bc),
  vo('shiftRight', Hc),
  vo('incrementBefore', Gc),
  vo('decrementBefore', Wc),
  vo('increment', jc),
  vo('decrement', qc));
const Xc = (t, e) => (
    console.warn('THREE.TSL: "remainder()" is deprecated. Use "mod( int( ... ) )" instead.'),
    Nc(t, e)
  ),
  Yc = (t, e) => (
    console.warn('THREE.TSL: "modInt()" is deprecated. Use "mod( int( ... ) )" instead.'),
    Nc(rl(t), rl(e))
  );
(vo('remainder', Xc), vo('modInt', Yc));
class $c extends ro {
  static get type() {
    return 'MathNode';
  }
  constructor(t, e, n = null, i = null) {
    if ((super(), (t === $c.MAX || t === $c.MIN) && arguments.length > 3)) {
      let r = new $c(t, e, n);
      for (let e = 2; e < arguments.length - 1; e++) r = new $c(t, r, arguments[e]);
      ((e = r), (n = arguments[arguments.length - 1]), (i = null));
    }
    ((this.method = t), (this.aNode = e), (this.bNode = n), (this.cNode = i), (this.isMathNode = !0));
  }
  getInputType(t) {
    const e = this.aNode.getNodeType(t),
      n = this.bNode ? this.bNode.getNodeType(t) : null,
      i = this.cNode ? this.cNode.getNodeType(t) : null,
      r = t.isMatrix(e) ? 0 : t.getTypeLength(e),
      s = t.isMatrix(n) ? 0 : t.getTypeLength(n),
      a = t.isMatrix(i) ? 0 : t.getTypeLength(i);
    return r > s && r > a ? e : s > a ? n : a > r ? i : e;
  }
  getNodeType(t) {
    const e = this.method;
    return e === $c.LENGTH || e === $c.DISTANCE || e === $c.DOT
      ? 'float'
      : e === $c.CROSS
        ? 'vec3'
        : e === $c.ALL || e === $c.ANY
          ? 'bool'
          : e === $c.EQUALS
            ? t.changeComponentType(this.aNode.getNodeType(t), 'bool')
            : this.getInputType(t);
  }
  setup(t) {
    const { aNode: e, bNode: n, method: i } = this;
    let r = null;
    if (i === $c.ONE_MINUS) r = Tc(1, e);
    else if (i === $c.RECIPROCAL) r = wc(1, e);
    else if (i === $c.DIFFERENCE) r = _u(Tc(e, n));
    else if (i === $c.TRANSFORM_DIRECTION) {
      let i = e,
        s = n;
      t.isMatrix(i.getNodeType(t)) ? (s = fl(hl(s), 0)) : (i = fl(hl(i), 0));
      const a = Mc(i, s).xyz;
      r = du(a);
    }
    return null !== r ? r : super.setup(t);
  }
  generate(t, e) {
    if (t.getNodeProperties(this).outputNode) return super.generate(t, e);
    let n = this.method;
    const i = this.getNodeType(t),
      r = this.getInputType(t),
      s = this.aNode,
      a = this.bNode,
      o = this.cNode,
      l = t.renderer.coordinateSystem;
    if (n === $c.NEGATE) return t.format('( - ' + s.build(t, r) + ' )', i, e);
    {
      const c = [];
      return (
        n === $c.CROSS
          ? c.push(s.build(t, i), a.build(t, i))
          : l === Wn && n === $c.STEP
            ? c.push(s.build(t, 1 === t.getTypeLength(s.getNodeType(t)) ? 'float' : r), a.build(t, r))
            : l !== Wn || (n !== $c.MIN && n !== $c.MAX)
              ? n === $c.REFRACT
                ? c.push(s.build(t, r), a.build(t, r), o.build(t, 'float'))
                : n === $c.MIX
                  ? c.push(
                      s.build(t, r),
                      a.build(t, r),
                      o.build(t, 1 === t.getTypeLength(o.getNodeType(t)) ? 'float' : r)
                    )
                  : (l === jn && n === $c.ATAN && null !== a && (n = 'atan2'),
                    'fragment' === t.shaderStage ||
                      (n !== $c.DFDX && n !== $c.DFDY) ||
                      (console.warn(`THREE.TSL: '${n}' is not supported in the ${t.shaderStage} stage.`),
                      (n = '/*' + n + '*/')),
                    c.push(s.build(t, r)),
                    null !== a && c.push(a.build(t, r)),
                    null !== o && c.push(o.build(t, r)))
              : c.push(s.build(t, r), a.build(t, 1 === t.getTypeLength(a.getNodeType(t)) ? 'float' : r)),
        t.format(`${t.getMethod(n, i)}( ${c.join(', ')} )`, i, e)
      );
    }
  }
  serialize(t) {
    (super.serialize(t), (t.method = this.method));
  }
  deserialize(t) {
    (super.deserialize(t), (this.method = t.method));
  }
}
(($c.ALL = 'all'),
  ($c.ANY = 'any'),
  ($c.RADIANS = 'radians'),
  ($c.DEGREES = 'degrees'),
  ($c.EXP = 'exp'),
  ($c.EXP2 = 'exp2'),
  ($c.LOG = 'log'),
  ($c.LOG2 = 'log2'),
  ($c.SQRT = 'sqrt'),
  ($c.INVERSE_SQRT = 'inversesqrt'),
  ($c.FLOOR = 'floor'),
  ($c.CEIL = 'ceil'),
  ($c.NORMALIZE = 'normalize'),
  ($c.FRACT = 'fract'),
  ($c.SIN = 'sin'),
  ($c.COS = 'cos'),
  ($c.TAN = 'tan'),
  ($c.ASIN = 'asin'),
  ($c.ACOS = 'acos'),
  ($c.ATAN = 'atan'),
  ($c.ABS = 'abs'),
  ($c.SIGN = 'sign'),
  ($c.LENGTH = 'length'),
  ($c.NEGATE = 'negate'),
  ($c.ONE_MINUS = 'oneMinus'),
  ($c.DFDX = 'dFdx'),
  ($c.DFDY = 'dFdy'),
  ($c.ROUND = 'round'),
  ($c.RECIPROCAL = 'reciprocal'),
  ($c.TRUNC = 'trunc'),
  ($c.FWIDTH = 'fwidth'),
  ($c.TRANSPOSE = 'transpose'),
  ($c.BITCAST = 'bitcast'),
  ($c.EQUALS = 'equals'),
  ($c.MIN = 'min'),
  ($c.MAX = 'max'),
  ($c.STEP = 'step'),
  ($c.REFLECT = 'reflect'),
  ($c.DISTANCE = 'distance'),
  ($c.DIFFERENCE = 'difference'),
  ($c.DOT = 'dot'),
  ($c.CROSS = 'cross'),
  ($c.POW = 'pow'),
  ($c.TRANSFORM_DIRECTION = 'transformDirection'),
  ($c.MIX = 'mix'),
  ($c.CLAMP = 'clamp'),
  ($c.REFRACT = 'refract'),
  ($c.SMOOTHSTEP = 'smoothstep'),
  ($c.FACEFORWARD = 'faceforward'));
const Zc = il(1e-6),
  Jc = il(1e6),
  Kc = il(Math.PI),
  Qc = il(2 * Math.PI),
  tu = Xo($c, $c.ALL).setParameterLength(1),
  eu = Xo($c, $c.ANY).setParameterLength(1),
  nu = Xo($c, $c.RADIANS).setParameterLength(1),
  iu = Xo($c, $c.DEGREES).setParameterLength(1),
  ru = Xo($c, $c.EXP).setParameterLength(1),
  su = Xo($c, $c.EXP2).setParameterLength(1),
  au = Xo($c, $c.LOG).setParameterLength(1),
  ou = Xo($c, $c.LOG2).setParameterLength(1),
  lu = Xo($c, $c.SQRT).setParameterLength(1),
  cu = Xo($c, $c.INVERSE_SQRT).setParameterLength(1),
  uu = Xo($c, $c.FLOOR).setParameterLength(1),
  hu = Xo($c, $c.CEIL).setParameterLength(1),
  du = Xo($c, $c.NORMALIZE).setParameterLength(1),
  pu = Xo($c, $c.FRACT).setParameterLength(1),
  mu = Xo($c, $c.SIN).setParameterLength(1),
  fu = Xo($c, $c.COS).setParameterLength(1),
  gu = Xo($c, $c.TAN).setParameterLength(1),
  vu = Xo($c, $c.ASIN).setParameterLength(1),
  yu = Xo($c, $c.ACOS).setParameterLength(1),
  xu = Xo($c, $c.ATAN).setParameterLength(1, 2),
  _u = Xo($c, $c.ABS).setParameterLength(1),
  bu = Xo($c, $c.SIGN).setParameterLength(1),
  Su = Xo($c, $c.LENGTH).setParameterLength(1),
  Tu = Xo($c, $c.NEGATE).setParameterLength(1),
  Mu = Xo($c, $c.ONE_MINUS).setParameterLength(1),
  wu = Xo($c, $c.DFDX).setParameterLength(1),
  Nu = Xo($c, $c.DFDY).setParameterLength(1),
  Au = Xo($c, $c.ROUND).setParameterLength(1),
  Cu = Xo($c, $c.RECIPROCAL).setParameterLength(1),
  Eu = Xo($c, $c.TRUNC).setParameterLength(1),
  Pu = Xo($c, $c.FWIDTH).setParameterLength(1),
  Iu = Xo($c, $c.TRANSPOSE).setParameterLength(1),
  Ru = Xo($c, $c.BITCAST).setParameterLength(2),
  Lu = (t, e) => (
    console.warn(
      'THREE.TSL: "equals" is deprecated. Use "equal" inside a vector instead, like: "bvec*( equal( ... ) )"'
    ),
    Ac(t, e)
  ),
  Du = Xo($c, $c.MIN).setParameterLength(2, 1 / 0),
  Ou = Xo($c, $c.MAX).setParameterLength(2, 1 / 0),
  Uu = Xo($c, $c.STEP).setParameterLength(2),
  zu = Xo($c, $c.REFLECT).setParameterLength(2),
  Vu = Xo($c, $c.DISTANCE).setParameterLength(2),
  Fu = Xo($c, $c.DIFFERENCE).setParameterLength(2),
  ku = Xo($c, $c.DOT).setParameterLength(2),
  Bu = Xo($c, $c.CROSS).setParameterLength(2),
  Hu = Xo($c, $c.POW).setParameterLength(2),
  Gu = Xo($c, $c.POW, 2).setParameterLength(1),
  Wu = Xo($c, $c.POW, 3).setParameterLength(1),
  ju = Xo($c, $c.POW, 4).setParameterLength(1),
  qu = Xo($c, $c.TRANSFORM_DIRECTION).setParameterLength(2),
  Xu = (t) => Mc(bu(t), Hu(_u(t), 1 / 3)),
  Yu = (t) => ku(t, t),
  $u = Xo($c, $c.MIX).setParameterLength(3),
  Zu = (t, e = 0, n = 1) => Wo(new $c($c.CLAMP, Wo(t), Wo(e), Wo(n))),
  Ju = (t) => Zu(t),
  Ku = Xo($c, $c.REFRACT).setParameterLength(3),
  Qu = Xo($c, $c.SMOOTHSTEP).setParameterLength(3),
  th = Xo($c, $c.FACEFORWARD).setParameterLength(3),
  eh = Zo(([t]) => {
    const e = ku(t.xy, ol(12.9898, 78.233)),
      n = Nc(e, Kc);
    return pu(mu(n).mul(43758.5453));
  }),
  nh = (t, e, n) => $u(e, n, t),
  ih = (t, e, n) => Qu(e, n, t),
  rh = (t, e) => (console.warn('THREE.TSL: "atan2" is overloaded. Use "atan" instead.'), xu(t, e)),
  sh = th,
  ah = cu;
(vo('all', tu),
  vo('any', eu),
  vo('equals', Lu),
  vo('radians', nu),
  vo('degrees', iu),
  vo('exp', ru),
  vo('exp2', su),
  vo('log', au),
  vo('log2', ou),
  vo('sqrt', lu),
  vo('inverseSqrt', cu),
  vo('floor', uu),
  vo('ceil', hu),
  vo('normalize', du),
  vo('fract', pu),
  vo('sin', mu),
  vo('cos', fu),
  vo('tan', gu),
  vo('asin', vu),
  vo('acos', yu),
  vo('atan', xu),
  vo('abs', _u),
  vo('sign', bu),
  vo('length', Su),
  vo('lengthSq', Yu),
  vo('negate', Tu),
  vo('oneMinus', Mu),
  vo('dFdx', wu),
  vo('dFdy', Nu),
  vo('round', Au),
  vo('reciprocal', Cu),
  vo('trunc', Eu),
  vo('fwidth', Pu),
  vo('atan2', rh),
  vo('min', Du),
  vo('max', Ou),
  vo('step', Uu),
  vo('reflect', zu),
  vo('distance', Vu),
  vo('dot', ku),
  vo('cross', Bu),
  vo('pow', Hu),
  vo('pow2', Gu),
  vo('pow3', Wu),
  vo('pow4', ju),
  vo('transformDirection', qu),
  vo('mix', nh),
  vo('clamp', Zu),
  vo('refract', Ku),
  vo('smoothstep', ih),
  vo('faceForward', th),
  vo('difference', Fu),
  vo('saturate', Ju),
  vo('cbrt', Xu),
  vo('transpose', Iu),
  vo('rand', eh));
class oh extends eo {
  static get type() {
    return 'ConditionalNode';
  }
  constructor(t, e, n = null) {
    (super(), (this.condNode = t), (this.ifNode = e), (this.elseNode = n));
  }
  getNodeType(t) {
    const { ifNode: e, elseNode: n } = t.getNodeProperties(this);
    if (void 0 === e) return (this.setup(t), this.getNodeType(t));
    const i = e.getNodeType(t);
    if (null !== n) {
      const e = n.getNodeType(t);
      if (t.getTypeLength(e) > t.getTypeLength(i)) return e;
    }
    return i;
  }
  setup(t) {
    const e = this.condNode.cache(),
      n = this.ifNode.cache(),
      i = this.elseNode ? this.elseNode.cache() : null,
      r = t.context.nodeBlock;
    ((t.getDataFromNode(n).parentNodeBlock = r), null !== i && (t.getDataFromNode(i).parentNodeBlock = r));
    const s = t.getNodeProperties(this);
    ((s.condNode = e), (s.ifNode = n.context({ nodeBlock: n })), (s.elseNode = i ? i.context({ nodeBlock: i }) : null));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = t.getDataFromNode(this);
    if (void 0 !== i.nodeProperty) return i.nodeProperty;
    const { condNode: r, ifNode: s, elseNode: a } = t.getNodeProperties(this),
      o = t.currentFunctionNode,
      l = 'void' !== e,
      c = l ? Pl(n).build(t) : '';
    i.nodeProperty = c;
    const u = r.build(t, 'bool');
    t.addFlowCode(`\n${t.tab}if ( ${u} ) {\n\n`).addFlowTab();
    let h = s.build(t, n);
    if (
      (h &&
        (l
          ? (h = c + ' = ' + h + ';')
          : ((h = 'return ' + h + ';'),
            null === o &&
              (console.warn(
                "THREE.TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values."
              ),
              (h = '// ' + h)))),
      t.removeFlowTab().addFlowCode(t.tab + '\t' + h + '\n\n' + t.tab + '}'),
      null !== a)
    ) {
      t.addFlowCode(' else {\n\n').addFlowTab();
      let e = a.build(t, n);
      (e &&
        (l
          ? (e = c + ' = ' + e + ';')
          : ((e = 'return ' + e + ';'),
            null === o &&
              (console.warn(
                "THREE.TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values."
              ),
              (e = '// ' + e)))),
        t.removeFlowTab().addFlowCode(t.tab + '\t' + e + '\n\n' + t.tab + '}\n\n'));
    } else t.addFlowCode('\n\n');
    return t.format(c, n, e);
  }
}
const lh = Xo(oh).setParameterLength(2, 3);
vo('select', lh);
const ch = (...t) => (console.warn('THREE.TSL: cond() has been renamed to select().'), lh(...t));
vo('cond', ch);
class uh extends eo {
  static get type() {
    return 'ContextNode';
  }
  constructor(t, e = {}) {
    (super(), (this.isContextNode = !0), (this.node = t), (this.value = e));
  }
  getScope() {
    return this.node.getScope();
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  analyze(t) {
    const e = t.getContext();
    (t.setContext({ ...t.context, ...this.value }), this.node.build(t), t.setContext(e));
  }
  setup(t) {
    const e = t.getContext();
    (t.setContext({ ...t.context, ...this.value }), this.node.build(t), t.setContext(e));
  }
  generate(t, e) {
    const n = t.getContext();
    t.setContext({ ...t.context, ...this.value });
    const i = this.node.build(t, e);
    return (t.setContext(n), i);
  }
}
const hh = Xo(uh).setParameterLength(1, 2),
  dh = (t, e) => hh(t, { label: e });
(vo('context', hh), vo('label', dh));
class ph extends eo {
  static get type() {
    return 'VarNode';
  }
  constructor(t, e = null, n = !1) {
    (super(),
      (this.node = t),
      (this.name = e),
      (this.global = !0),
      (this.isVarNode = !0),
      (this.readOnly = n),
      (this.parents = !0));
  }
  getMemberType(t, e) {
    return this.node.getMemberType(t, e);
  }
  getElementType(t) {
    return this.node.getElementType(t);
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  generate(t) {
    const { node: e, name: n, readOnly: i } = this,
      { renderer: r } = t,
      s = !0 === r.backend.isWebGPUBackend;
    let a = !1,
      o = !1;
    i && ((a = t.isDeterministic(e)), (o = s ? i : a));
    const l = t.getVectorType(this.getNodeType(t)),
      c = e.build(t, l),
      u = t.getVarFromNode(this, n, l, void 0, o),
      h = t.getPropertyName(u);
    let d = h;
    if (o)
      if (s) d = a ? `const ${h}` : `let ${h}`;
      else {
        const n = t.getArrayCount(e);
        d = `const ${t.getVar(u.type, h, n)}`;
      }
    return (t.addLineFlowCode(`${d} = ${c}`, this), h);
  }
}
const mh = Xo(ph),
  fh = (t, e = null) => mh(t, e).toStack(),
  gh = (t, e = null) => mh(t, e, !0).toStack();
(vo('toVar', fh), vo('toConst', gh));
const vh = (t) => (
  console.warn('TSL: "temp( node )" is deprecated. Use "Var( node )" or "node.toVar()" instead.'),
  mh(t)
);
vo('temp', vh);
class yh extends eo {
  static get type() {
    return 'VaryingNode';
  }
  constructor(t, e = null) {
    (super(),
      (this.node = t),
      (this.name = e),
      (this.isVaryingNode = !0),
      (this.interpolationType = null),
      (this.interpolationSampling = null),
      (this.global = !0));
  }
  setInterpolation(t, e = null) {
    return ((this.interpolationType = t), (this.interpolationSampling = e), this);
  }
  getHash(t) {
    return this.name || super.getHash(t);
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  setupVarying(t) {
    const e = t.getNodeProperties(this);
    let n = e.varying;
    if (void 0 === n) {
      const i = this.name,
        r = this.getNodeType(t),
        s = this.interpolationType,
        a = this.interpolationSampling;
      ((e.varying = n = t.getVaryingFromNode(this, i, r, s, a)), (e.node = this.node));
    }
    return (n.needsInterpolation || (n.needsInterpolation = 'fragment' === t.shaderStage), n);
  }
  setup(t) {
    (this.setupVarying(t), t.flowNodeFromShaderStage(ja.VERTEX, this.node));
  }
  analyze(t) {
    (this.setupVarying(t), t.flowNodeFromShaderStage(ja.VERTEX, this.node));
  }
  generate(t) {
    const e = t.getNodeProperties(this),
      n = this.setupVarying(t);
    if (void 0 === e.propertyName) {
      const i = this.getNodeType(t),
        r = t.getPropertyName(n, ja.VERTEX);
      (t.flowNodeFromShaderStage(ja.VERTEX, this.node, i, r), (e.propertyName = r));
    }
    return t.getPropertyName(n);
  }
}
const xh = Xo(yh).setParameterLength(1, 2),
  _h = (t) => xh(t);
(vo('toVarying', xh),
  vo('toVertexStage', _h),
  vo('varying', (...t) => (console.warn('THREE.TSL: .varying() has been renamed to .toVarying().'), xh(...t))),
  vo(
    'vertexStage',
    (...t) => (console.warn('THREE.TSL: .vertexStage() has been renamed to .toVertexStage().'), xh(...t))
  ));
const bh = Zo(([t]) => {
    const e = t.mul(0.9478672986).add(0.0521327014).pow(2.4),
      n = t.mul(0.0773993808),
      i = t.lessThanEqual(0.04045);
    return $u(e, n, i);
  }).setLayout({ name: 'sRGBTransferEOTF', type: 'vec3', inputs: [{ name: 'color', type: 'vec3' }] }),
  Sh = Zo(([t]) => {
    const e = t.pow(0.41666).mul(1.055).sub(0.055),
      n = t.mul(12.92),
      i = t.lessThanEqual(0.0031308);
    return $u(e, n, i);
  }).setLayout({ name: 'sRGBTransferOETF', type: 'vec3', inputs: [{ name: 'color', type: 'vec3' }] }),
  Th = 'WorkingColorSpace';
class Mh extends ro {
  static get type() {
    return 'ColorSpaceNode';
  }
  constructor(t, e, n) {
    (super('vec4'), (this.colorNode = t), (this.source = e), (this.target = n));
  }
  resolveColorSpace(t, e) {
    return e === Th
      ? fi.workingColorSpace
      : 'OutputColorSpace' === e
        ? t.context.outputColorSpace || t.renderer.outputColorSpace
        : e;
  }
  setup(t) {
    const { colorNode: e } = this,
      n = this.resolveColorSpace(t, this.source),
      i = this.resolveColorSpace(t, this.target);
    let r = e;
    return !1 !== fi.enabled && n !== i && n && i
      ? (fi.getTransfer(n) === ln && (r = fl(bh(r.rgb), r.a)),
        fi.getPrimaries(n) !== fi.getPrimaries(i) && (r = fl(_l(fi._getMatrix(new ti(), n, i)).mul(r.rgb), r.a)),
        fi.getTransfer(i) === ln && (r = fl(Sh(r.rgb), r.a)),
        r)
      : r;
  }
}
const wh = (t, e) => Wo(new Mh(Wo(t), Th, e)),
  Nh = (t, e) => Wo(new Mh(Wo(t), e, Th)),
  Ah = (t, e, n) => Wo(new Mh(Wo(t), e, n));
(vo('workingToColorSpace', wh), vo('colorSpaceToWorking', Nh));
let Ch = class extends no {
  static get type() {
    return 'ReferenceElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.referenceNode = t), (this.isReferenceElementNode = !0));
  }
  getNodeType() {
    return this.referenceNode.uniformType;
  }
  generate(t) {
    const e = super.generate(t),
      n = this.referenceNode.getNodeType(),
      i = this.getNodeType();
    return t.format(e, n, i);
  }
};
class Eh extends eo {
  static get type() {
    return 'ReferenceBaseNode';
  }
  constructor(t, e, n = null, i = null) {
    (super(),
      (this.property = t),
      (this.uniformType = e),
      (this.object = n),
      (this.count = i),
      (this.properties = t.split('.')),
      (this.reference = n),
      (this.node = null),
      (this.group = null),
      (this.updateType = qa.OBJECT));
  }
  setGroup(t) {
    return ((this.group = t), this);
  }
  element(t) {
    return Wo(new Ch(this, Wo(t)));
  }
  setNodeType(t) {
    const e = pc(null, t).getSelf();
    (null !== this.group && e.setGroup(this.group), (this.node = e));
  }
  getNodeType(t) {
    return (null === this.node && (this.updateReference(t), this.updateValue()), this.node.getNodeType(t));
  }
  getValueFromReference(t = this.reference) {
    const { properties: e } = this;
    let n = t[e[0]];
    for (let t = 1; t < e.length; t++) n = n[e[t]];
    return n;
  }
  updateReference(t) {
    return ((this.reference = null !== this.object ? this.object : t.object), this.reference);
  }
  setup() {
    return (this.updateValue(), this.node);
  }
  update() {
    this.updateValue();
  }
  updateValue() {
    null === this.node && this.setNodeType(this.uniformType);
    const t = this.getValueFromReference();
    Array.isArray(t) ? (this.node.array = t) : (this.node.value = t);
  }
}
const Ph = (t, e, n) => Wo(new Eh(t, e, n));
class Ih extends Eh {
  static get type() {
    return 'RendererReferenceNode';
  }
  constructor(t, e, n = null) {
    (super(t, e, n), (this.renderer = n), this.setGroup(uc));
  }
  updateReference(t) {
    return ((this.reference = null !== this.renderer ? this.renderer : t.renderer), this.reference);
  }
}
const Rh = (t, e, n = null) => Wo(new Ih(t, e, n));
class Lh extends ro {
  static get type() {
    return 'ToneMappingNode';
  }
  constructor(t, e = Oh, n = null) {
    (super('vec3'), (this.toneMapping = t), (this.exposureNode = e), (this.colorNode = n));
  }
  customCacheKey() {
    return Ea(this.toneMapping);
  }
  setup(t) {
    const e = this.colorNode || t.context.color,
      n = this.toneMapping;
    if (0 === n) return e;
    let i = null;
    const r = t.renderer.library.getToneMappingFunction(n);
    return (
      null !== r
        ? (i = fl(r(e.rgb, this.exposureNode), e.a))
        : (console.error('ToneMappingNode: Unsupported Tone Mapping configuration.', n), (i = e)),
      i
    );
  }
}
const Dh = (t, e, n) => Wo(new Lh(t, Wo(e), Wo(n))),
  Oh = Rh('toneMappingExposure', 'float');
vo('toneMapping', (t, e, n) => Dh(e, n, t));
class Uh extends uo {
  static get type() {
    return 'BufferAttributeNode';
  }
  constructor(t, e = null, n = 0, i = 0) {
    (super(t, e),
      (this.isBufferNode = !0),
      (this.bufferType = e),
      (this.bufferStride = n),
      (this.bufferOffset = i),
      (this.usage = Ln),
      (this.instanced = !1),
      (this.attribute = null),
      (this.global = !0),
      t &&
        !0 === t.isBufferAttribute &&
        ((this.attribute = t), (this.usage = t.usage), (this.instanced = t.isInstancedBufferAttribute)));
  }
  getHash(t) {
    if (0 === this.bufferStride && 0 === this.bufferOffset) {
      let e = t.globalCache.getData(this.value);
      return (void 0 === e && ((e = { node: this }), t.globalCache.setData(this.value, e)), e.node.uuid);
    }
    return this.uuid;
  }
  getNodeType(t) {
    return (null === this.bufferType && (this.bufferType = t.getTypeFromAttribute(this.attribute)), this.bufferType);
  }
  setup(t) {
    if (null !== this.attribute) return;
    const e = this.getNodeType(t),
      n = this.value,
      i = t.getTypeLength(e),
      r = this.bufferStride || i,
      s = this.bufferOffset,
      a = !0 === n.isInterleavedBuffer ? n : new ea(n, r),
      o = new ia(a, i, s);
    (a.setUsage(this.usage), (this.attribute = o), (this.attribute.isInstancedBufferAttribute = this.instanced));
  }
  generate(t) {
    const e = this.getNodeType(t),
      n = t.getBufferAttributeFromNode(this, e),
      i = t.getPropertyName(n);
    let r = null;
    if ('vertex' === t.shaderStage || 'compute' === t.shaderStage) ((this.name = i), (r = i));
    else {
      r = xh(this).build(t, e);
    }
    return r;
  }
  getInputType() {
    return 'bufferAttribute';
  }
  setUsage(t) {
    return (
      (this.usage = t),
      this.attribute && !0 === this.attribute.isBufferAttribute && (this.attribute.usage = t),
      this
    );
  }
  setInstanced(t) {
    return ((this.instanced = t), this);
  }
}
const zh = (t, e = null, n = 0, i = 0) => Wo(new Uh(t, e, n, i)),
  Vh = (t, e = null, n = 0, i = 0) => zh(t, e, n, i).setUsage(Dn),
  Fh = (t, e = null, n = 0, i = 0) => zh(t, e, n, i).setInstanced(!0),
  kh = (t, e = null, n = 0, i = 0) => Vh(t, e, n, i).setInstanced(!0);
vo('toAttribute', (t) => zh(t.value));
class Bh extends eo {
  static get type() {
    return 'ComputeNode';
  }
  constructor(t, e, n = [64]) {
    (super('void'),
      (this.isComputeNode = !0),
      (this.computeNode = t),
      (this.count = e),
      (this.workgroupSize = n),
      (this.dispatchCount = 0),
      (this.version = 1),
      (this.name = ''),
      (this.updateBeforeType = qa.OBJECT),
      (this.onInitFunction = null),
      this.updateDispatchCount());
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  label(t) {
    return ((this.name = t), this);
  }
  updateDispatchCount() {
    const { count: t, workgroupSize: e } = this;
    let n = e[0];
    for (let t = 1; t < e.length; t++) n *= e[t];
    this.dispatchCount = Math.ceil(t / n);
  }
  onInit(t) {
    return ((this.onInitFunction = t), this);
  }
  updateBefore({ renderer: t }) {
    t.compute(this);
  }
  setup(t) {
    const e = this.computeNode.build(t);
    if (e) {
      ((t.getNodeProperties(this).outputComputeNode = e.outputNode), (e.outputNode = null));
    }
    return e;
  }
  generate(t, e) {
    const { shaderStage: n } = t;
    if ('compute' === n) {
      const e = this.computeNode.build(t, 'void');
      '' !== e && t.addLineFlowCode(e, this);
    } else {
      const n = t.getNodeProperties(this).outputComputeNode;
      if (n) return n.build(t, e);
    }
  }
}
const Hh = (t, e, n) => Wo(new Bh(Wo(t), e, n));
vo('compute', Hh);
class Gh extends eo {
  static get type() {
    return 'CacheNode';
  }
  constructor(t, e = !0) {
    (super(), (this.node = t), (this.parent = e), (this.isCacheNode = !0));
  }
  getNodeType(t) {
    const e = t.getCache(),
      n = t.getCacheFromNode(this, this.parent);
    t.setCache(n);
    const i = this.node.getNodeType(t);
    return (t.setCache(e), i);
  }
  build(t, ...e) {
    const n = t.getCache(),
      i = t.getCacheFromNode(this, this.parent);
    t.setCache(i);
    const r = this.node.build(t, ...e);
    return (t.setCache(n), r);
  }
}
const Wh = (t, e) => Wo(new Gh(Wo(t), e)),
  jh = (t, e) => t.context({ namespace: e });
vo('cache', Wh);
class qh extends eo {
  static get type() {
    return 'BypassNode';
  }
  constructor(t, e) {
    (super(), (this.isBypassNode = !0), (this.outputNode = t), (this.callNode = e));
  }
  getNodeType(t) {
    return this.outputNode.getNodeType(t);
  }
  generate(t) {
    const e = this.callNode.build(t, 'void');
    return ('' !== e && t.addLineFlowCode(e, this), this.outputNode.build(t));
  }
}
const Xh = Xo(qh).setParameterLength(2);
vo('bypass', Xh);
class Yh extends eo {
  static get type() {
    return 'RemapNode';
  }
  constructor(t, e, n, i = il(0), r = il(1)) {
    (super(),
      (this.node = t),
      (this.inLowNode = e),
      (this.inHighNode = n),
      (this.outLowNode = i),
      (this.outHighNode = r),
      (this.doClamp = !0));
  }
  setup() {
    const { node: t, inLowNode: e, inHighNode: n, outLowNode: i, outHighNode: r, doClamp: s } = this;
    let a = t.sub(e).div(n.sub(e));
    return (!0 === s && (a = a.clamp()), a.mul(r.sub(i)).add(i));
  }
}
const $h = Xo(Yh, null, null, { doClamp: !1 }).setParameterLength(3, 5),
  Zh = Xo(Yh).setParameterLength(3, 5);
(vo('remap', $h), vo('remapClamp', Zh));
class Jh extends eo {
  static get type() {
    return 'ExpressionNode';
  }
  constructor(t = '', e = 'void') {
    (super(e), (this.snippet = t));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = this.snippet;
    if ('void' !== n) return t.format(i, n, e);
    t.addLineFlowCode(i, this);
  }
}
const Kh = Xo(Jh).setParameterLength(1, 2),
  Qh = (t) => (t ? lh(t, Kh('discard')) : Kh('discard')).toStack(),
  td = () => Kh('return').toStack();
vo('discard', Qh);
class ed extends ro {
  static get type() {
    return 'RenderOutputNode';
  }
  constructor(t, e, n) {
    (super('vec4'),
      (this.colorNode = t),
      (this.toneMapping = e),
      (this.outputColorSpace = n),
      (this.isRenderOutputNode = !0));
  }
  setup({ context: t }) {
    let e = this.colorNode || t.color;
    const n = (null !== this.toneMapping ? this.toneMapping : t.toneMapping) || 0,
      i = (null !== this.outputColorSpace ? this.outputColorSpace : t.outputColorSpace) || '';
    return (
      0 !== n && (e = e.toneMapping(n)),
      '' !== i && i !== fi.workingColorSpace && (e = e.workingToColorSpace(i)),
      e
    );
  }
}
const nd = (t, e = null, n = null) => Wo(new ed(Wo(t), e, n));
vo('renderOutput', nd);
class id extends ro {
  static get type() {
    return 'DebugNode';
  }
  constructor(t, e = null) {
    (super(), (this.node = t), (this.callback = e));
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  setup(t) {
    return this.node.build(t);
  }
  analyze(t) {
    return this.node.build(t);
  }
  generate(t) {
    const e = this.callback,
      n = this.node.build(t),
      i = '--- TSL debug - ' + t.shaderStage + ' shader ---',
      r = '-'.repeat(i.length);
    let s = '';
    return (
      (s += '// #' + i + '#\n'),
      (s += t.flow.code.replace(/^\t/gm, '') + '\n'),
      (s += '/* ... */ ' + n + ' /* ... */\n'),
      (s += '// #' + r + '#\n'),
      null !== e ? e(t, s) : console.log(s),
      n
    );
  }
}
const rd = (t, e = null) => Wo(new id(Wo(t), e));
vo('debug', rd);
class sd extends eo {
  static get type() {
    return 'AttributeNode';
  }
  constructor(t, e = null) {
    (super(e), (this.global = !0), (this._attributeName = t));
  }
  getHash(t) {
    return this.getAttributeName(t);
  }
  getNodeType(t) {
    let e = this.nodeType;
    if (null === e) {
      const n = this.getAttributeName(t);
      if (t.hasGeometryAttribute(n)) {
        const i = t.geometry.getAttribute(n);
        e = t.getTypeFromAttribute(i);
      } else e = 'float';
    }
    return e;
  }
  setAttributeName(t) {
    return ((this._attributeName = t), this);
  }
  getAttributeName() {
    return this._attributeName;
  }
  generate(t) {
    const e = this.getAttributeName(t),
      n = this.getNodeType(t);
    if (!0 === t.hasGeometryAttribute(e)) {
      const i = t.geometry.getAttribute(e),
        r = t.getTypeFromAttribute(i),
        s = t.getAttribute(e, r);
      if ('vertex' === t.shaderStage) return t.format(s.name, r, n);
      return xh(this).build(t, n);
    }
    return (console.warn(`AttributeNode: Vertex attribute "${e}" not found on geometry.`), t.generateConst(n));
  }
  serialize(t) {
    (super.serialize(t), (t.global = this.global), (t._attributeName = this._attributeName));
  }
  deserialize(t) {
    (super.deserialize(t), (this.global = t.global), (this._attributeName = t._attributeName));
  }
}
const ad = (t, e = null) => Wo(new sd(t, e)),
  od = (t = 0) => ad('uv' + (t > 0 ? t : ''), 'vec2');
class ld extends eo {
  static get type() {
    return 'TextureSizeNode';
  }
  constructor(t, e = null) {
    (super('uvec2'), (this.isTextureSizeNode = !0), (this.textureNode = t), (this.levelNode = e));
  }
  generate(t, e) {
    const n = this.textureNode.build(t, 'property'),
      i = null === this.levelNode ? '0' : this.levelNode.build(t, 'int');
    return t.format(`${t.getMethod('textureDimensions')}( ${n}, ${i} )`, this.getNodeType(t), e);
  }
}
const cd = Xo(ld).setParameterLength(1, 2);
class ud extends dc {
  static get type() {
    return 'MaxMipLevelNode';
  }
  constructor(t) {
    (super(0), (this._textureNode = t), (this.updateType = qa.FRAME));
  }
  get textureNode() {
    return this._textureNode;
  }
  get texture() {
    return this._textureNode.value;
  }
  update() {
    const t = this.texture,
      e = t.images,
      n = e && e.length > 0 ? (e[0] && e[0].image) || e[0] : t.image;
    if (n && void 0 !== n.width) {
      const { width: t, height: e } = n;
      this.value = Math.log2(Math.max(t, e));
    }
  }
}
const hd = Xo(ud).setParameterLength(1),
  dd = new wi();
class pd extends dc {
  static get type() {
    return 'TextureNode';
  }
  constructor(t = dd, e = null, n = null, i = null) {
    (super(t),
      (this.isTextureNode = !0),
      (this.uvNode = e),
      (this.levelNode = n),
      (this.biasNode = i),
      (this.compareNode = null),
      (this.depthNode = null),
      (this.gradNode = null),
      (this.sampler = !0),
      (this.updateMatrix = !1),
      (this.updateType = qa.NONE),
      (this.referenceNode = null),
      (this._value = t),
      (this._matrixUniform = null),
      this.setUpdateMatrix(null === e));
  }
  set value(t) {
    this.referenceNode ? (this.referenceNode.value = t) : (this._value = t);
  }
  get value() {
    return this.referenceNode ? this.referenceNode.value : this._value;
  }
  getUniformHash() {
    return this.value.uuid;
  }
  getNodeType() {
    return !0 === this.value.isDepthTexture
      ? 'float'
      : this.value.type === Bt
        ? 'uvec4'
        : 1013 === this.value.type
          ? 'ivec4'
          : 'vec4';
  }
  getInputType() {
    return 'texture';
  }
  getDefaultUV() {
    return od(this.value.channel);
  }
  updateReference() {
    return this.value;
  }
  getTransformedUV(t) {
    return (
      null === this._matrixUniform && (this._matrixUniform = pc(this.value.matrix)),
      this._matrixUniform.mul(hl(t, 1)).xy
    );
  }
  setUpdateMatrix(t) {
    return ((this.updateMatrix = t), (this.updateType = t ? qa.OBJECT : qa.NONE), this);
  }
  setupUV(t, e) {
    const n = this.value;
    return (
      t.isFlipY() &&
        ((n.image instanceof ImageBitmap && !0 === n.flipY) ||
          !0 === n.isRenderTargetTexture ||
          !0 === n.isFramebufferTexture ||
          !0 === n.isDepthTexture) &&
        (e = this.sampler ? e.flipY() : e.setY(rl(cd(this, this.levelNode).y).sub(e.y).sub(1))),
      e
    );
  }
  setup(t) {
    const e = t.getNodeProperties(this);
    e.referenceNode = this.referenceNode;
    const n = this.value;
    if (!n || !0 !== n.isTexture)
      throw new Error('THREE.TSL: `texture( value )` function expects a valid instance of THREE.Texture().');
    let i = this.uvNode;
    ((null !== i && !0 !== t.context.forceUVContext) || !t.context.getUV || (i = t.context.getUV(this, t)),
      i || (i = this.getDefaultUV()),
      !0 === this.updateMatrix && (i = this.getTransformedUV(i)),
      (i = this.setupUV(t, i)));
    let r = this.levelNode;
    (null === r && t.context.getTextureLevel && (r = t.context.getTextureLevel(this)),
      (e.uvNode = i),
      (e.levelNode = r),
      (e.biasNode = this.biasNode),
      (e.compareNode = this.compareNode),
      (e.gradNode = this.gradNode),
      (e.depthNode = this.depthNode));
  }
  generateUV(t, e) {
    return e.build(t, !0 === this.sampler ? 'vec2' : 'ivec2');
  }
  generateSnippet(t, e, n, i, r, s, a, o) {
    const l = this.value;
    let c;
    return (
      (c = i
        ? t.generateTextureLevel(l, e, n, i, s)
        : r
          ? t.generateTextureBias(l, e, n, r, s)
          : o
            ? t.generateTextureGrad(l, e, n, o, s)
            : a
              ? t.generateTextureCompare(l, e, n, a, s)
              : !1 === this.sampler
                ? t.generateTextureLoad(l, e, n, s)
                : t.generateTexture(l, e, n, s)),
      c
    );
  }
  generate(t, e) {
    const n = this.value,
      i = t.getNodeProperties(this),
      r = super.generate(t, 'property');
    if (/^sampler/.test(e)) return r + '_sampler';
    if (t.isReference(e)) return r;
    {
      const s = t.getDataFromNode(this);
      let a = s.propertyName;
      if (void 0 === a) {
        const { uvNode: e, levelNode: n, biasNode: o, compareNode: l, depthNode: c, gradNode: u } = i,
          h = this.generateUV(t, e),
          d = n ? n.build(t, 'float') : null,
          p = o ? o.build(t, 'float') : null,
          m = c ? c.build(t, 'int') : null,
          f = l ? l.build(t, 'float') : null,
          g = u ? [u[0].build(t, 'vec2'), u[1].build(t, 'vec2')] : null,
          v = t.getVarFromNode(this);
        a = t.getPropertyName(v);
        const y = this.generateSnippet(t, r, h, d, p, m, f, g);
        (t.addLineFlowCode(`${a} = ${y}`, this), (s.snippet = y), (s.propertyName = a));
      }
      let o = a;
      const l = this.getNodeType(t);
      return (
        t.needsToWorkingColorSpace(n) && (o = Nh(Kh(o, l), n.colorSpace).setup(t).build(t, l)),
        t.format(o, l, e)
      );
    }
  }
  setSampler(t) {
    return ((this.sampler = t), this);
  }
  getSampler() {
    return this.sampler;
  }
  uv(t) {
    return (console.warn('THREE.TextureNode: .uv() has been renamed. Use .sample() instead.'), this.sample(t));
  }
  sample(t) {
    const e = this.clone();
    return ((e.uvNode = Wo(t)), (e.referenceNode = this.getSelf()), Wo(e));
  }
  blur(t) {
    const e = this.clone();
    ((e.biasNode = Wo(t).mul(hd(e))), (e.referenceNode = this.getSelf()));
    const n = e.value;
    return (
      !1 === e.generateMipmaps &&
        ((n && !1 === n.generateMipmaps) || n.minFilter === Nt || n.magFilter === Nt) &&
        (console.warn(
          'THREE.TSL: texture().blur() requires mipmaps and sampling. Use .generateMipmaps=true and .minFilter/.magFilter=THREE.LinearFilter in the Texture.'
        ),
        (e.biasNode = null)),
      Wo(e)
    );
  }
  level(t) {
    const e = this.clone();
    return ((e.levelNode = Wo(t)), (e.referenceNode = this.getSelf()), Wo(e));
  }
  size(t) {
    return cd(this, t);
  }
  bias(t) {
    const e = this.clone();
    return ((e.biasNode = Wo(t)), (e.referenceNode = this.getSelf()), Wo(e));
  }
  compare(t) {
    const e = this.clone();
    return ((e.compareNode = Wo(t)), (e.referenceNode = this.getSelf()), Wo(e));
  }
  grad(t, e) {
    const n = this.clone();
    return ((n.gradNode = [Wo(t), Wo(e)]), (n.referenceNode = this.getSelf()), Wo(n));
  }
  depth(t) {
    const e = this.clone();
    return ((e.depthNode = Wo(t)), (e.referenceNode = this.getSelf()), Wo(e));
  }
  serialize(t) {
    (super.serialize(t),
      (t.value = this.value.toJSON(t.meta).uuid),
      (t.sampler = this.sampler),
      (t.updateMatrix = this.updateMatrix),
      (t.updateType = this.updateType));
  }
  deserialize(t) {
    (super.deserialize(t),
      (this.value = t.meta.textures[t.value]),
      (this.sampler = t.sampler),
      (this.updateMatrix = t.updateMatrix),
      (this.updateType = t.updateType));
  }
  update() {
    const t = this.value,
      e = this._matrixUniform;
    (null !== e && (e.value = t.matrix), !0 === t.matrixAutoUpdate && t.updateMatrix());
  }
  clone() {
    const t = new this.constructor(this.value, this.uvNode, this.levelNode, this.biasNode);
    return (
      (t.sampler = this.sampler),
      (t.depthNode = this.depthNode),
      (t.compareNode = this.compareNode),
      (t.gradNode = this.gradNode),
      t
    );
  }
}
const md = Xo(pd).setParameterLength(1, 4).setName('texture'),
  fd = (t = dd, e = null, n = null, i = null) => {
    let r;
    return (
      t && !0 === t.isTextureNode
        ? ((r = Wo(t.clone())),
          (r.referenceNode = t.getSelf()),
          null !== e && (r.uvNode = Wo(e)),
          null !== n && (r.levelNode = Wo(n)),
          null !== i && (r.biasNode = Wo(i)))
        : (r = md(t, e, n, i)),
      r
    );
  },
  gd = (t = dd) => fd(t),
  vd = (...t) => fd(...t).setSampler(!1),
  yd = (t) => (!0 === t.isNode ? t : fd(t)).convert('sampler'),
  xd = (t) => (!0 === t.isNode ? t : fd(t)).convert('samplerComparison');
class _d extends dc {
  static get type() {
    return 'BufferNode';
  }
  constructor(t, e, n = 0) {
    (super(t, e), (this.isBufferNode = !0), (this.bufferType = e), (this.bufferCount = n));
  }
  getElementType(t) {
    return this.getNodeType(t);
  }
  getInputType() {
    return 'buffer';
  }
}
const bd = (t, e, n) => Wo(new _d(t, e, n));
class Sd extends no {
  static get type() {
    return 'UniformArrayElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.isArrayBufferElementNode = !0));
  }
  generate(t) {
    const e = super.generate(t),
      n = this.getNodeType(),
      i = this.node.getPaddedType();
    return t.format(e, i, n);
  }
}
class Td extends _d {
  static get type() {
    return 'UniformArrayNode';
  }
  constructor(t, e = null) {
    (super(null),
      (this.array = t),
      (this.elementType = null === e ? Fa(t[0]) : e),
      (this.paddedType = this.getPaddedType()),
      (this.updateType = qa.RENDER),
      (this.isArrayBufferNode = !0));
  }
  getNodeType() {
    return this.paddedType;
  }
  getElementType() {
    return this.elementType;
  }
  getPaddedType() {
    const t = this.elementType;
    let e = 'vec4';
    return (
      'mat2' === t
        ? (e = 'mat2')
        : !0 === /mat/.test(t)
          ? (e = 'mat4')
          : 'i' === t.charAt(0)
            ? (e = 'ivec4')
            : 'u' === t.charAt(0) && (e = 'uvec4'),
      e
    );
  }
  update() {
    const { array: t, value: e } = this,
      n = this.elementType;
    if ('float' === n || 'int' === n || 'uint' === n)
      for (let n = 0; n < t.length; n++) {
        e[4 * n] = t[n];
      }
    else if ('color' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.r), (e[i + 1] = r.g), (e[i + 2] = r.b || 0));
      }
    else if ('mat2' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.elements[0]), (e[i + 1] = r.elements[1]), (e[i + 2] = r.elements[2]), (e[i + 3] = r.elements[3]));
      }
    else if ('mat3' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 16 * n,
          r = t[n];
        ((e[i] = r.elements[0]),
          (e[i + 1] = r.elements[1]),
          (e[i + 2] = r.elements[2]),
          (e[i + 4] = r.elements[3]),
          (e[i + 5] = r.elements[4]),
          (e[i + 6] = r.elements[5]),
          (e[i + 8] = r.elements[6]),
          (e[i + 9] = r.elements[7]),
          (e[i + 10] = r.elements[8]),
          (e[i + 15] = 1));
      }
    else if ('mat4' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 16 * n,
          r = t[n];
        for (let t = 0; t < r.elements.length; t++) e[i + t] = r.elements[t];
      }
    else
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.x), (e[i + 1] = r.y), (e[i + 2] = r.z || 0), (e[i + 3] = r.w || 0));
      }
  }
  setup(t) {
    const e = this.array.length,
      n = this.elementType;
    let i = Float32Array;
    const r = this.paddedType,
      s = t.getTypeLength(r);
    return (
      'i' === n.charAt(0) && (i = Int32Array),
      'u' === n.charAt(0) && (i = Uint32Array),
      (this.value = new i(e * s)),
      (this.bufferCount = e),
      (this.bufferType = r),
      super.setup(t)
    );
  }
  element(t) {
    return Wo(new Sd(this, Wo(t)));
  }
}
const Md = (t, e) => Wo(new Td(t, e)),
  wd = (t, e) => (console.warn('THREE.TSL: uniforms() has been renamed to uniformArray().'), Wo(new Td(t, e)));
const Nd = Xo(
    class extends eo {
      constructor(t) {
        (super('float'), (this.name = t), (this.isBuiltinNode = !0));
      }
      generate() {
        return this.name;
      }
    }
  ).setParameterLength(1),
  Ad = pc(0, 'uint').label('u_cameraIndex').setGroup(lc('cameraIndex')).toVarying('v_cameraIndex'),
  Cd = pc('float')
    .label('cameraNear')
    .setGroup(uc)
    .onRenderUpdate(({ camera: t }) => t.near),
  Ed = pc('float')
    .label('cameraFar')
    .setGroup(uc)
    .onRenderUpdate(({ camera: t }) => t.far),
  Pd = Zo(({ camera: t }) => {
    let e;
    if (t.isArrayCamera && t.cameras.length > 0) {
      const n = [];
      for (const e of t.cameras) n.push(e.projectionMatrix);
      e = Md(n)
        .setGroup(uc)
        .label('cameraProjectionMatrices')
        .element(t.isMultiViewCamera ? Nd('gl_ViewID_OVR') : Ad)
        .toVar('cameraProjectionMatrix');
    } else
      e = pc('mat4')
        .label('cameraProjectionMatrix')
        .setGroup(uc)
        .onRenderUpdate(({ camera: t }) => t.projectionMatrix);
    return e;
  }).once()(),
  Id = Zo(({ camera: t }) => {
    let e;
    if (t.isArrayCamera && t.cameras.length > 0) {
      const n = [];
      for (const e of t.cameras) n.push(e.projectionMatrixInverse);
      e = Md(n)
        .setGroup(uc)
        .label('cameraProjectionMatricesInverse')
        .element(t.isMultiViewCamera ? Nd('gl_ViewID_OVR') : Ad)
        .toVar('cameraProjectionMatrixInverse');
    } else
      e = pc('mat4')
        .label('cameraProjectionMatrixInverse')
        .setGroup(uc)
        .onRenderUpdate(({ camera: t }) => t.projectionMatrixInverse);
    return e;
  }).once()(),
  Rd = Zo(({ camera: t }) => {
    let e;
    if (t.isArrayCamera && t.cameras.length > 0) {
      const n = [];
      for (const e of t.cameras) n.push(e.matrixWorldInverse);
      e = Md(n)
        .setGroup(uc)
        .label('cameraViewMatrices')
        .element(t.isMultiViewCamera ? Nd('gl_ViewID_OVR') : Ad)
        .toVar('cameraViewMatrix');
    } else
      e = pc('mat4')
        .label('cameraViewMatrix')
        .setGroup(uc)
        .onRenderUpdate(({ camera: t }) => t.matrixWorldInverse);
    return e;
  }).once()(),
  Ld = pc('mat4')
    .label('cameraWorldMatrix')
    .setGroup(uc)
    .onRenderUpdate(({ camera: t }) => t.matrixWorld),
  Dd = pc('mat3')
    .label('cameraNormalMatrix')
    .setGroup(uc)
    .onRenderUpdate(({ camera: t }) => t.normalMatrix),
  Od = pc(new Jn())
    .label('cameraPosition')
    .setGroup(uc)
    .onRenderUpdate(({ camera: t }, e) => e.value.setFromMatrixPosition(t.matrixWorld)),
  Ud = new Yi();
class zd extends eo {
  static get type() {
    return 'Object3DNode';
  }
  constructor(t, e = null) {
    (super(), (this.scope = t), (this.object3d = e), (this.updateType = qa.OBJECT), (this.uniformNode = new dc(null)));
  }
  getNodeType() {
    const t = this.scope;
    return t === zd.WORLD_MATRIX
      ? 'mat4'
      : t === zd.POSITION || t === zd.VIEW_POSITION || t === zd.DIRECTION || t === zd.SCALE
        ? 'vec3'
        : t === zd.RADIUS
          ? 'float'
          : void 0;
  }
  update(t) {
    const e = this.object3d,
      n = this.uniformNode,
      i = this.scope;
    if (i === zd.WORLD_MATRIX) n.value = e.matrixWorld;
    else if (i === zd.POSITION) ((n.value = n.value || new Jn()), n.value.setFromMatrixPosition(e.matrixWorld));
    else if (i === zd.SCALE) ((n.value = n.value || new Jn()), n.value.setFromMatrixScale(e.matrixWorld));
    else if (i === zd.DIRECTION) ((n.value = n.value || new Jn()), e.getWorldDirection(n.value));
    else if (i === zd.VIEW_POSITION) {
      const i = t.camera;
      ((n.value = n.value || new Jn()),
        n.value.setFromMatrixPosition(e.matrixWorld),
        n.value.applyMatrix4(i.matrixWorldInverse));
    } else if (i === zd.RADIUS) {
      const i = t.object.geometry;
      (null === i.boundingSphere && i.computeBoundingSphere(),
        Ud.copy(i.boundingSphere).applyMatrix4(e.matrixWorld),
        (n.value = Ud.radius));
    }
  }
  generate(t) {
    const e = this.scope;
    return (
      e === zd.WORLD_MATRIX
        ? (this.uniformNode.nodeType = 'mat4')
        : e === zd.POSITION || e === zd.VIEW_POSITION || e === zd.DIRECTION || e === zd.SCALE
          ? (this.uniformNode.nodeType = 'vec3')
          : e === zd.RADIUS && (this.uniformNode.nodeType = 'float'),
      this.uniformNode.build(t)
    );
  }
  serialize(t) {
    (super.serialize(t), (t.scope = this.scope));
  }
  deserialize(t) {
    (super.deserialize(t), (this.scope = t.scope));
  }
}
((zd.WORLD_MATRIX = 'worldMatrix'),
  (zd.POSITION = 'position'),
  (zd.SCALE = 'scale'),
  (zd.VIEW_POSITION = 'viewPosition'),
  (zd.DIRECTION = 'direction'),
  (zd.RADIUS = 'radius'));
const Vd = Xo(zd, zd.DIRECTION).setParameterLength(1),
  Fd = Xo(zd, zd.WORLD_MATRIX).setParameterLength(1),
  kd = Xo(zd, zd.POSITION).setParameterLength(1),
  Bd = Xo(zd, zd.SCALE).setParameterLength(1),
  Hd = Xo(zd, zd.VIEW_POSITION).setParameterLength(1),
  Gd = Xo(zd, zd.RADIUS).setParameterLength(1);
class Wd extends zd {
  static get type() {
    return 'ModelNode';
  }
  constructor(t) {
    super(t);
  }
  update(t) {
    ((this.object3d = t.object), super.update(t));
  }
}
const jd = Yo(Wd, Wd.DIRECTION),
  qd = Yo(Wd, Wd.WORLD_MATRIX),
  Xd = Yo(Wd, Wd.POSITION),
  Yd = Yo(Wd, Wd.SCALE),
  $d = Yo(Wd, Wd.VIEW_POSITION),
  Zd = Yo(Wd, Wd.RADIUS),
  Jd = pc(new ti()).onObjectUpdate(({ object: t }, e) => e.value.getNormalMatrix(t.matrixWorld)),
  Kd = pc(new ir()).onObjectUpdate(({ object: t }, e) => e.value.copy(t.matrixWorld).invert()),
  Qd = Zo((t) => t.renderer.overrideNodes.modelViewMatrix || tp)
    .once()()
    .toVar('modelViewMatrix'),
  tp = Rd.mul(qd),
  ep = Zo(
    (t) => (
      (t.context.isHighPrecisionModelViewMatrix = !0),
      pc('mat4').onObjectUpdate(({ object: t, camera: e }) =>
        t.modelViewMatrix.multiplyMatrices(e.matrixWorldInverse, t.matrixWorld)
      )
    )
  )
    .once()()
    .toVar('highpModelViewMatrix'),
  np = Zo((t) => {
    const e = t.context.isHighPrecisionModelViewMatrix;
    return pc('mat3').onObjectUpdate(
      ({ object: t, camera: n }) => (
        !0 !== e && t.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse, t.matrixWorld),
        t.normalMatrix.getNormalMatrix(t.modelViewMatrix)
      )
    );
  })
    .once()()
    .toVar('highpModelNormalViewMatrix'),
  ip = ad('position', 'vec3'),
  rp = ip.toVarying('positionLocal'),
  sp = ip.toVarying('positionPrevious'),
  ap = Zo((t) => qd.mul(rp).xyz.toVarying(t.getNamespace('v_positionWorld')), 'vec3').once('POSITION')(),
  op = Zo(
    (t) =>
      rp
        .transformDirection(qd)
        .toVarying(t.getNamespace('v_positionWorldDirection'))
        .normalize()
        .toVar('positionWorldDirection'),
    'vec3'
  ).once('POSITION')(),
  lp = Zo((t) => t.context.setupPositionView().toVarying(t.getNamespace('v_positionView')), 'vec3').once('POSITION')(),
  cp = lp.negate().toVarying('v_positionViewDirection').normalize().toVar('positionViewDirection');
class up extends eo {
  static get type() {
    return 'FrontFacingNode';
  }
  constructor() {
    (super('bool'), (this.isFrontFacingNode = !0));
  }
  generate(t) {
    const { renderer: e, material: n } = t;
    return e.coordinateSystem === Wn && 1 === n.side ? 'false' : t.getFrontFacing();
  }
}
const hp = Yo(up),
  dp = il(hp).mul(2).sub(1),
  pp = ad('normal', 'vec3'),
  mp = Zo(
    (t) =>
      !1 === t.geometry.hasAttribute('normal')
        ? (console.warn('THREE.TSL: Vertex attribute "normal" not found on geometry.'), hl(0, 1, 0))
        : pp,
    'vec3'
  )
    .once()()
    .toVar('normalLocal'),
  fp = lp.dFdx().cross(lp.dFdy()).normalize().toVar('normalFlat'),
  gp = Zo((t) => {
    let e;
    return ((e = !0 === t.material.flatShading ? fp : xh(Sp(mp), 'v_normalView').normalize()), e);
  }, 'vec3')
    .once()()
    .toVar('normalView'),
  vp = Zo((t) => {
    let e = gp.transformDirection(Rd);
    return (!0 !== t.material.flatShading && (e = xh(e, 'v_normalWorld')), e);
  }, 'vec3')
    .once()()
    .normalize()
    .toVar('normalWorld'),
  yp = Zo((t) => {
    let e = t.context.setupNormal().context({ getUV: null });
    return (!0 !== t.material.flatShading && (e = e.mul(dp)), e);
  }, 'vec3')
    .once()()
    .toVar('transformedNormalView'),
  xp = yp.transformDirection(Rd).toVar('transformedNormalWorld'),
  _p = Zo((t) => {
    let e = t.context.setupClearcoatNormal().context({ getUV: null });
    return (!0 !== t.material.flatShading && (e = e.mul(dp)), e);
  }, 'vec3')
    .once()()
    .toVar('transformedClearcoatNormalView'),
  bp = Zo(([t, e = qd]) => {
    const n = _l(e),
      i = t.div(hl(n[0].dot(n[0]), n[1].dot(n[1]), n[2].dot(n[2])));
    return n.mul(i).xyz;
  }),
  Sp = Zo(([t], e) => {
    const n = e.renderer.overrideNodes.modelNormalViewMatrix;
    if (null !== n) return n.transformDirection(t);
    const i = Jd.mul(t);
    return Rd.transformDirection(i);
  }),
  Tp = new pr(),
  Mp = new ir(),
  wp = pc(0)
    .onReference(({ material: t }) => t)
    .onObjectUpdate(({ material: t }) => t.refractionRatio),
  Np = pc(1)
    .onReference(({ material: t }) => t)
    .onObjectUpdate(function ({ material: t, scene: e }) {
      return t.envMap ? t.envMapIntensity : e.environmentIntensity;
    }),
  Ap = pc(new ir())
    .onReference(function (t) {
      return t.material;
    })
    .onObjectUpdate(function ({ material: t, scene: e }) {
      const n = null !== e.environment && null === t.envMap ? e.environmentRotation : t.envMapRotation;
      return (n ? (Tp.copy(n), Mp.makeRotationFromEuler(Tp)) : Mp.identity(), Mp);
    }),
  Cp = cp.negate().reflect(yp),
  Ep = cp.negate().refract(yp, wp),
  Pp = Cp.transformDirection(Rd).toVar('reflectVector'),
  Ip = Ep.transformDirection(Rd).toVar('reflectVector'),
  Rp = new Ks();
class Lp extends pd {
  static get type() {
    return 'CubeTextureNode';
  }
  constructor(t, e = null, n = null, i = null) {
    (super(t, e, n, i), (this.isCubeTextureNode = !0));
  }
  getInputType() {
    return 'cubeTexture';
  }
  getDefaultUV() {
    const t = this.value;
    return t.mapping === yt
      ? Pp
      : 302 === t.mapping
        ? Ip
        : (console.error('THREE.CubeTextureNode: Mapping "%s" not supported.', t.mapping), hl(0, 0, 0));
  }
  setUpdateMatrix() {}
  setupUV(t, e) {
    const n = this.value;
    return ((t.renderer.coordinateSystem !== jn && n.isRenderTargetTexture) || (e = hl(e.x.negate(), e.yz)), Ap.mul(e));
  }
  generateUV(t, e) {
    return e.build(t, 'vec3');
  }
}
const Dp = Xo(Lp).setParameterLength(1, 4).setName('cubeTexture'),
  Op = (t = Rp, e = null, n = null, i = null) => {
    let r;
    return (
      t && !0 === t.isCubeTextureNode
        ? ((r = Wo(t.clone())),
          (r.referenceNode = t.getSelf()),
          null !== e && (r.uvNode = Wo(e)),
          null !== n && (r.levelNode = Wo(n)),
          null !== i && (r.biasNode = Wo(i)))
        : (r = Dp(t, e, n, i)),
      r
    );
  },
  Up = (t = Rp) => Dp(t);
class zp extends no {
  static get type() {
    return 'ReferenceElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.referenceNode = t), (this.isReferenceElementNode = !0));
  }
  getNodeType() {
    return this.referenceNode.uniformType;
  }
  generate(t) {
    const e = super.generate(t),
      n = this.referenceNode.getNodeType(),
      i = this.getNodeType();
    return t.format(e, n, i);
  }
}
class Vp extends eo {
  static get type() {
    return 'ReferenceNode';
  }
  constructor(t, e, n = null, i = null) {
    (super(),
      (this.property = t),
      (this.uniformType = e),
      (this.object = n),
      (this.count = i),
      (this.properties = t.split('.')),
      (this.reference = n),
      (this.node = null),
      (this.group = null),
      (this.name = null),
      (this.updateType = qa.OBJECT));
  }
  element(t) {
    return Wo(new zp(this, Wo(t)));
  }
  setGroup(t) {
    return ((this.group = t), this);
  }
  label(t) {
    return ((this.name = t), this);
  }
  setNodeType(t) {
    let e = null;
    ((e =
      null !== this.count
        ? bd(null, t, this.count)
        : Array.isArray(this.getValueFromReference())
          ? Md(null, t)
          : 'texture' === t
            ? fd(null)
            : 'cubeTexture' === t
              ? Op(null)
              : pc(null, t)),
      null !== this.group && e.setGroup(this.group),
      null !== this.name && e.label(this.name),
      (this.node = e.getSelf()));
  }
  getNodeType(t) {
    return (null === this.node && (this.updateReference(t), this.updateValue()), this.node.getNodeType(t));
  }
  getValueFromReference(t = this.reference) {
    const { properties: e } = this;
    let n = t[e[0]];
    for (let t = 1; t < e.length; t++) n = n[e[t]];
    return n;
  }
  updateReference(t) {
    return ((this.reference = null !== this.object ? this.object : t.object), this.reference);
  }
  setup() {
    return (this.updateValue(), this.node);
  }
  update() {
    this.updateValue();
  }
  updateValue() {
    null === this.node && this.setNodeType(this.uniformType);
    const t = this.getValueFromReference();
    Array.isArray(t) ? (this.node.array = t) : (this.node.value = t);
  }
}
const Fp = (t, e, n) => Wo(new Vp(t, e, n)),
  kp = (t, e, n, i) => Wo(new Vp(t, e, i, n));
class Bp extends Vp {
  static get type() {
    return 'MaterialReferenceNode';
  }
  constructor(t, e, n = null) {
    (super(t, e, n), (this.material = n), (this.isMaterialReferenceNode = !0));
  }
  updateReference(t) {
    return ((this.reference = null !== this.material ? this.material : t.material), this.reference);
  }
}
const Hp = (t, e, n = null) => Wo(new Bp(t, e, n)),
  Gp = Zo((t) => (!1 === t.geometry.hasAttribute('tangent') && t.geometry.computeTangents(), ad('tangent', 'vec4')))(),
  Wp = Gp.xyz.toVar('tangentLocal'),
  jp = Qd.mul(fl(Wp, 0)).xyz.toVarying('v_tangentView').normalize().toVar('tangentView'),
  qp = jp.transformDirection(Rd).toVarying('v_tangentWorld').normalize().toVar('tangentWorld'),
  Xp = jp.toVar('transformedTangentView'),
  Yp = Xp.transformDirection(Rd).normalize().toVar('transformedTangentWorld'),
  $p = Zo(([t, e], n) => {
    let i = t.mul(Gp.w).xyz;
    return (!0 !== n.material.flatShading && (i = xh(i, e)), i);
  }).once(),
  Zp = $p(pp.cross(Gp), 'v_bitangentGeometry').normalize().toVar('bitangentGeometry'),
  Jp = $p(mp.cross(Wp), 'v_bitangentLocal').normalize().toVar('bitangentLocal'),
  Kp = $p(gp.cross(jp), 'v_bitangentView').normalize().toVar('bitangentView'),
  Qp = $p(vp.cross(qp), 'v_bitangentWorld').normalize().toVar('bitangentWorld'),
  tm = $p(yp.cross(Xp), 'v_transformedBitangentView').normalize().toVar('transformedBitangentView'),
  em = tm.transformDirection(Rd).normalize().toVar('transformedBitangentWorld'),
  nm = _l(jp, Kp, gp),
  im = cp.mul(nm),
  rm = (t, e) => t.sub(im.mul(e)),
  sm = (() => {
    let t = ql.cross(cp);
    return (
      (t = t.cross(ql).normalize()),
      (t = $u(t, yp, Wl.mul(Dl.oneMinus()).oneMinus().pow2().pow2()).normalize()),
      t
    );
  })(),
  am = Zo((t) => {
    const { eye_pos: e, surf_norm: n, mapN: i, uv: r } = t,
      s = e.dFdx(),
      a = e.dFdy(),
      o = r.dFdx(),
      l = r.dFdy(),
      c = n,
      u = a.cross(c),
      h = c.cross(s),
      d = u.mul(o.x).add(h.mul(l.x)),
      p = u.mul(o.y).add(h.mul(l.y)),
      m = d.dot(d).max(p.dot(p)),
      f = dp.mul(m.inverseSqrt());
    return Sc(d.mul(i.x, f), p.mul(i.y, f), c.mul(i.z)).normalize();
  });
class om extends ro {
  static get type() {
    return 'NormalMapNode';
  }
  constructor(t, e = null) {
    (super('vec3'), (this.node = t), (this.scaleNode = e), (this.normalMapType = 0));
  }
  setup(t) {
    const { normalMapType: e, scaleNode: n } = this;
    let i = this.node.mul(2).sub(1);
    null !== n && (i = hl(i.xy.mul(n), i.z));
    let r = null;
    if (1 === e) r = Sp(i);
    else if (0 === e) {
      r =
        !0 === t.hasGeometryAttribute('tangent')
          ? nm.mul(i).normalize()
          : am({ eye_pos: lp, surf_norm: gp, mapN: i, uv: od() });
    }
    return r;
  }
}
const lm = Xo(om).setParameterLength(1, 2),
  cm = Zo(({ textureNode: t, bumpScale: e }) => {
    const n = (e) => t.cache().context({ getUV: (t) => e(t.uvNode || od()), forceUVContext: !0 }),
      i = il(n((t) => t));
    return ol(il(n((t) => t.add(t.dFdx()))).sub(i), il(n((t) => t.add(t.dFdy()))).sub(i)).mul(e);
  }),
  um = Zo((t) => {
    const { surf_pos: e, surf_norm: n, dHdxy: i } = t,
      r = e.dFdx().normalize(),
      s = n,
      a = e.dFdy().normalize().cross(s),
      o = s.cross(r),
      l = r.dot(a).mul(dp),
      c = l.sign().mul(i.x.mul(a).add(i.y.mul(o)));
    return l.abs().mul(n).sub(c).normalize();
  });
class hm extends ro {
  static get type() {
    return 'BumpMapNode';
  }
  constructor(t, e = null) {
    (super('vec3'), (this.textureNode = t), (this.scaleNode = e));
  }
  setup() {
    const t = null !== this.scaleNode ? this.scaleNode : 1,
      e = cm({ textureNode: this.textureNode, bumpScale: t });
    return um({ surf_pos: lp, surf_norm: gp, dHdxy: e });
  }
}
const dm = Xo(hm).setParameterLength(1, 2),
  pm = new Map();
class mm extends eo {
  static get type() {
    return 'MaterialNode';
  }
  constructor(t) {
    (super(), (this.scope = t));
  }
  getCache(t, e) {
    let n = pm.get(t);
    return (void 0 === n && ((n = Hp(t, e)), pm.set(t, n)), n);
  }
  getFloat(t) {
    return this.getCache(t, 'float');
  }
  getColor(t) {
    return this.getCache(t, 'color');
  }
  getTexture(t) {
    return this.getCache('map' === t ? 'map' : t + 'Map', 'texture');
  }
  setup(t) {
    const e = t.context.material,
      n = this.scope;
    let i = null;
    if (n === mm.COLOR) {
      const t = void 0 !== e.color ? this.getColor(n) : hl();
      i = e.map && !0 === e.map.isTexture ? t.mul(this.getTexture('map')) : t;
    } else if (n === mm.OPACITY) {
      const t = this.getFloat(n);
      i = e.alphaMap && !0 === e.alphaMap.isTexture ? t.mul(this.getTexture('alpha')) : t;
    } else if (n === mm.SPECULAR_STRENGTH)
      i = e.specularMap && !0 === e.specularMap.isTexture ? this.getTexture('specular').r : il(1);
    else if (n === mm.SPECULAR_INTENSITY) {
      const t = this.getFloat(n);
      i = e.specularIntensityMap && !0 === e.specularIntensityMap.isTexture ? t.mul(this.getTexture(n).a) : t;
    } else if (n === mm.SPECULAR_COLOR) {
      const t = this.getColor(n);
      i = e.specularColorMap && !0 === e.specularColorMap.isTexture ? t.mul(this.getTexture(n).rgb) : t;
    } else if (n === mm.ROUGHNESS) {
      const t = this.getFloat(n);
      i = e.roughnessMap && !0 === e.roughnessMap.isTexture ? t.mul(this.getTexture(n).g) : t;
    } else if (n === mm.METALNESS) {
      const t = this.getFloat(n);
      i = e.metalnessMap && !0 === e.metalnessMap.isTexture ? t.mul(this.getTexture(n).b) : t;
    } else if (n === mm.EMISSIVE) {
      const t = this.getFloat('emissiveIntensity'),
        r = this.getColor(n).mul(t);
      i = e.emissiveMap && !0 === e.emissiveMap.isTexture ? r.mul(this.getTexture(n)) : r;
    } else if (n === mm.NORMAL)
      e.normalMap
        ? ((i = lm(this.getTexture('normal'), this.getCache('normalScale', 'vec2'))),
          (i.normalMapType = e.normalMapType))
        : (i = e.bumpMap ? dm(this.getTexture('bump').r, this.getFloat('bumpScale')) : gp);
    else if (n === mm.CLEARCOAT) {
      const t = this.getFloat(n);
      i = e.clearcoatMap && !0 === e.clearcoatMap.isTexture ? t.mul(this.getTexture(n).r) : t;
    } else if (n === mm.CLEARCOAT_ROUGHNESS) {
      const t = this.getFloat(n);
      i = e.clearcoatRoughnessMap && !0 === e.clearcoatRoughnessMap.isTexture ? t.mul(this.getTexture(n).r) : t;
    } else if (n === mm.CLEARCOAT_NORMAL)
      i = e.clearcoatNormalMap ? lm(this.getTexture(n), this.getCache(n + 'Scale', 'vec2')) : gp;
    else if (n === mm.SHEEN) {
      const t = this.getColor('sheenColor').mul(this.getFloat('sheen'));
      i = e.sheenColorMap && !0 === e.sheenColorMap.isTexture ? t.mul(this.getTexture('sheenColor').rgb) : t;
    } else if (n === mm.SHEEN_ROUGHNESS) {
      const t = this.getFloat(n);
      ((i = e.sheenRoughnessMap && !0 === e.sheenRoughnessMap.isTexture ? t.mul(this.getTexture(n).a) : t),
        (i = i.clamp(0.07, 1)));
    } else if (n === mm.ANISOTROPY)
      if (e.anisotropyMap && !0 === e.anisotropyMap.isTexture) {
        const t = this.getTexture(n);
        i = xl(Km.x, Km.y, Km.y.negate(), Km.x).mul(t.rg.mul(2).sub(ol(1)).normalize().mul(t.b));
      } else i = Km;
    else if (n === mm.IRIDESCENCE_THICKNESS) {
      const t = Fp('1', 'float', e.iridescenceThicknessRange);
      if (e.iridescenceThicknessMap) {
        const r = Fp('0', 'float', e.iridescenceThicknessRange);
        i = t.sub(r).mul(this.getTexture(n).g).add(r);
      } else i = t;
    } else if (n === mm.TRANSMISSION) {
      const t = this.getFloat(n);
      i = e.transmissionMap ? t.mul(this.getTexture(n).r) : t;
    } else if (n === mm.THICKNESS) {
      const t = this.getFloat(n);
      i = e.thicknessMap ? t.mul(this.getTexture(n).g) : t;
    } else if (n === mm.IOR) i = this.getFloat(n);
    else if (n === mm.LIGHT_MAP) i = this.getTexture(n).rgb.mul(this.getFloat('lightMapIntensity'));
    else if (n === mm.AO) i = this.getTexture(n).r.sub(1).mul(this.getFloat('aoMapIntensity')).add(1);
    else if (n === mm.LINE_DASH_OFFSET) i = e.dashOffset ? this.getFloat(n) : il(0);
    else {
      const e = this.getNodeType(t);
      i = this.getCache(n, e);
    }
    return i;
  }
}
((mm.ALPHA_TEST = 'alphaTest'),
  (mm.COLOR = 'color'),
  (mm.OPACITY = 'opacity'),
  (mm.SHININESS = 'shininess'),
  (mm.SPECULAR = 'specular'),
  (mm.SPECULAR_STRENGTH = 'specularStrength'),
  (mm.SPECULAR_INTENSITY = 'specularIntensity'),
  (mm.SPECULAR_COLOR = 'specularColor'),
  (mm.REFLECTIVITY = 'reflectivity'),
  (mm.ROUGHNESS = 'roughness'),
  (mm.METALNESS = 'metalness'),
  (mm.NORMAL = 'normal'),
  (mm.CLEARCOAT = 'clearcoat'),
  (mm.CLEARCOAT_ROUGHNESS = 'clearcoatRoughness'),
  (mm.CLEARCOAT_NORMAL = 'clearcoatNormal'),
  (mm.EMISSIVE = 'emissive'),
  (mm.ROTATION = 'rotation'),
  (mm.SHEEN = 'sheen'),
  (mm.SHEEN_ROUGHNESS = 'sheenRoughness'),
  (mm.ANISOTROPY = 'anisotropy'),
  (mm.IRIDESCENCE = 'iridescence'),
  (mm.IRIDESCENCE_IOR = 'iridescenceIOR'),
  (mm.IRIDESCENCE_THICKNESS = 'iridescenceThickness'),
  (mm.IOR = 'ior'),
  (mm.TRANSMISSION = 'transmission'),
  (mm.THICKNESS = 'thickness'),
  (mm.ATTENUATION_DISTANCE = 'attenuationDistance'),
  (mm.ATTENUATION_COLOR = 'attenuationColor'),
  (mm.LINE_SCALE = 'scale'),
  (mm.LINE_DASH_SIZE = 'dashSize'),
  (mm.LINE_GAP_SIZE = 'gapSize'),
  (mm.LINE_WIDTH = 'linewidth'),
  (mm.LINE_DASH_OFFSET = 'dashOffset'),
  (mm.POINT_SIZE = 'size'),
  (mm.DISPERSION = 'dispersion'),
  (mm.LIGHT_MAP = 'light'),
  (mm.AO = 'ao'));
const fm = Yo(mm, mm.ALPHA_TEST),
  gm = Yo(mm, mm.COLOR),
  vm = Yo(mm, mm.SHININESS),
  ym = Yo(mm, mm.EMISSIVE),
  xm = Yo(mm, mm.OPACITY),
  _m = Yo(mm, mm.SPECULAR),
  bm = Yo(mm, mm.SPECULAR_INTENSITY),
  Sm = Yo(mm, mm.SPECULAR_COLOR),
  Tm = Yo(mm, mm.SPECULAR_STRENGTH),
  Mm = Yo(mm, mm.REFLECTIVITY),
  wm = Yo(mm, mm.ROUGHNESS),
  Nm = Yo(mm, mm.METALNESS),
  Am = Yo(mm, mm.NORMAL),
  Cm = Yo(mm, mm.CLEARCOAT),
  Em = Yo(mm, mm.CLEARCOAT_ROUGHNESS),
  Pm = Yo(mm, mm.CLEARCOAT_NORMAL),
  Im = Yo(mm, mm.ROTATION),
  Rm = Yo(mm, mm.SHEEN),
  Lm = Yo(mm, mm.SHEEN_ROUGHNESS),
  Dm = Yo(mm, mm.ANISOTROPY),
  Om = Yo(mm, mm.IRIDESCENCE),
  Um = Yo(mm, mm.IRIDESCENCE_IOR),
  zm = Yo(mm, mm.IRIDESCENCE_THICKNESS),
  Vm = Yo(mm, mm.TRANSMISSION),
  Fm = Yo(mm, mm.THICKNESS),
  km = Yo(mm, mm.IOR),
  Bm = Yo(mm, mm.ATTENUATION_DISTANCE),
  Hm = Yo(mm, mm.ATTENUATION_COLOR),
  Gm = Yo(mm, mm.LINE_SCALE),
  Wm = Yo(mm, mm.LINE_DASH_SIZE),
  jm = Yo(mm, mm.LINE_GAP_SIZE),
  qm = Yo(mm, mm.LINE_WIDTH),
  Xm = Yo(mm, mm.LINE_DASH_OFFSET),
  Ym = Yo(mm, mm.POINT_SIZE),
  $m = Yo(mm, mm.DISPERSION),
  Zm = Yo(mm, mm.LIGHT_MAP),
  Jm = Yo(mm, mm.AO),
  Km = pc(new n())
    .onReference(function (t) {
      return t.material;
    })
    .onRenderUpdate(function ({ material: t }) {
      this.value.set(t.anisotropy * Math.cos(t.anisotropyRotation), t.anisotropy * Math.sin(t.anisotropyRotation));
    }),
  Qm = Zo((t) => t.context.setupModelViewProjection(), 'vec4')
    .once()()
    .toVarying('v_modelViewProjection');
class tf extends eo {
  static get type() {
    return 'IndexNode';
  }
  constructor(t) {
    (super('uint'), (this.scope = t), (this.isIndexNode = !0));
  }
  generate(t) {
    const e = this.getNodeType(t),
      n = this.scope;
    let i, r;
    if (n === tf.VERTEX) i = t.getVertexIndex();
    else if (n === tf.INSTANCE) i = t.getInstanceIndex();
    else if (n === tf.DRAW) i = t.getDrawIndex();
    else if (n === tf.INVOCATION_LOCAL) i = t.getInvocationLocalIndex();
    else if (n === tf.INVOCATION_SUBGROUP) i = t.getInvocationSubgroupIndex();
    else {
      if (n !== tf.SUBGROUP) throw new Error('THREE.IndexNode: Unknown scope: ' + n);
      i = t.getSubgroupIndex();
    }
    if ('vertex' === t.shaderStage || 'compute' === t.shaderStage) r = i;
    else {
      r = xh(this).build(t, e);
    }
    return r;
  }
}
((tf.VERTEX = 'vertex'),
  (tf.INSTANCE = 'instance'),
  (tf.SUBGROUP = 'subgroup'),
  (tf.INVOCATION_LOCAL = 'invocationLocal'),
  (tf.INVOCATION_SUBGROUP = 'invocationSubgroup'),
  (tf.DRAW = 'draw'));
const ef = Yo(tf, tf.VERTEX),
  nf = Yo(tf, tf.INSTANCE),
  rf = Yo(tf, tf.SUBGROUP),
  sf = Yo(tf, tf.INVOCATION_SUBGROUP),
  af = Yo(tf, tf.INVOCATION_LOCAL),
  of = Yo(tf, tf.DRAW);
class lf extends eo {
  static get type() {
    return 'InstanceNode';
  }
  constructor(t, e, n = null) {
    (super('void'),
      (this.count = t),
      (this.instanceMatrix = e),
      (this.instanceColor = n),
      (this.instanceMatrixNode = null),
      (this.instanceColorNode = null),
      (this.updateType = qa.FRAME),
      (this.buffer = null),
      (this.bufferColor = null));
  }
  setup(t) {
    const { count: e, instanceMatrix: n, instanceColor: i } = this;
    let { instanceMatrixNode: r, instanceColorNode: s } = this;
    if (null === r) {
      if (e <= 1e3) r = bd(n.array, 'mat4', Math.max(e, 1)).element(nf);
      else {
        const t = new pa(n.array, 16, 1);
        this.buffer = t;
        const e = n.usage === Dn ? kh : Fh,
          i = [e(t, 'vec4', 16, 0), e(t, 'vec4', 16, 4), e(t, 'vec4', 16, 8), e(t, 'vec4', 16, 12)];
        r = bl(...i);
      }
      this.instanceMatrixNode = r;
    }
    if (i && null === s) {
      const t = new ra(i.array, 3),
        e = i.usage === Dn ? kh : Fh;
      ((this.bufferColor = t), (s = hl(e(t, 'vec3', 3, 0))), (this.instanceColorNode = s));
    }
    const a = r.mul(rp).xyz;
    if ((rp.assign(a), t.hasGeometryAttribute('normal'))) {
      const t = bp(mp, r);
      mp.assign(t);
    }
    null !== this.instanceColorNode && Il('vec3', 'vInstanceColor').assign(this.instanceColorNode);
  }
  update() {
    (this.instanceMatrix.usage !== Dn &&
      null !== this.buffer &&
      this.instanceMatrix.version !== this.buffer.version &&
      (this.buffer.version = this.instanceMatrix.version),
      this.instanceColor &&
        this.instanceColor.usage !== Dn &&
        null !== this.bufferColor &&
        this.instanceColor.version !== this.bufferColor.version &&
        (this.bufferColor.version = this.instanceColor.version));
  }
}
const cf = Xo(lf).setParameterLength(2, 3);
class uf extends lf {
  static get type() {
    return 'InstancedMeshNode';
  }
  constructor(t) {
    const { count: e, instanceMatrix: n, instanceColor: i } = t;
    (super(e, n, i), (this.instancedMesh = t));
  }
}
const hf = Xo(uf).setParameterLength(1);
class df extends eo {
  static get type() {
    return 'BatchNode';
  }
  constructor(t) {
    (super('void'), (this.batchMesh = t), (this.batchingIdNode = null));
  }
  setup(t) {
    null === this.batchingIdNode &&
      (null === t.getDrawIndex() ? (this.batchingIdNode = nf) : (this.batchingIdNode = of));
    const e = Zo(([t]) => {
        const e = rl(cd(vd(this.batchMesh._indirectTexture), 0).x),
          n = rl(t).mod(e),
          i = rl(t).div(e);
        return vd(this.batchMesh._indirectTexture, ll(n, i)).x;
      }).setLayout({ name: 'getIndirectIndex', type: 'uint', inputs: [{ name: 'id', type: 'int' }] }),
      n = e(rl(this.batchingIdNode)),
      i = this.batchMesh._matricesTexture,
      r = rl(cd(vd(i), 0).x),
      s = il(n).mul(4).toInt().toVar(),
      a = s.mod(r),
      o = s.div(r),
      l = bl(vd(i, ll(a, o)), vd(i, ll(a.add(1), o)), vd(i, ll(a.add(2), o)), vd(i, ll(a.add(3), o))),
      c = this.batchMesh._colorsTexture;
    if (null !== c) {
      const t = Zo(([t]) => {
          const e = rl(cd(vd(c), 0).x),
            n = t,
            i = n.mod(e),
            r = n.div(e);
          return vd(c, ll(i, r)).rgb;
        }).setLayout({ name: 'getBatchingColor', type: 'vec3', inputs: [{ name: 'id', type: 'int' }] }),
        e = t(n);
      Il('vec3', 'vBatchColor').assign(e);
    }
    const u = _l(l);
    rp.assign(l.mul(rp));
    const h = mp.div(hl(u[0].dot(u[0]), u[1].dot(u[1]), u[2].dot(u[2]))),
      d = u.mul(h).xyz;
    (mp.assign(d), t.hasGeometryAttribute('tangent') && Wp.mulAssign(u));
  }
}
const pf = Xo(df).setParameterLength(1);
class mf extends no {
  static get type() {
    return 'StorageArrayElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.isStorageArrayElementNode = !0));
  }
  set storageBufferNode(t) {
    this.node = t;
  }
  get storageBufferNode() {
    return this.node;
  }
  getMemberType(t, e) {
    const n = this.storageBufferNode.structTypeNode;
    return n ? n.getMemberType(t, e) : 'void';
  }
  setup(t) {
    return (!1 === t.isAvailable('storageBuffer') && !0 === this.node.isPBO && t.setupPBO(this.node), super.setup(t));
  }
  generate(t, e) {
    let n;
    const i = t.context.assign;
    if (
      ((n =
        !1 === t.isAvailable('storageBuffer')
          ? !0 !== this.node.isPBO ||
            !0 === i ||
            (!this.node.value.isInstancedBufferAttribute && 'compute' === t.shaderStage)
            ? this.node.build(t)
            : t.generatePBO(this)
          : super.generate(t)),
      !0 !== i)
    ) {
      const i = this.getNodeType(t);
      n = t.format(n, i, e);
    }
    return n;
  }
}
const ff = Xo(mf).setParameterLength(2);
class gf extends _d {
  static get type() {
    return 'StorageBufferNode';
  }
  constructor(t, e = null, n = 0) {
    let i,
      r = null;
    (e && e.isStruct
      ? ((i = 'struct'),
        (r = e.layout),
        (t.isStorageBufferAttribute || t.isStorageInstancedBufferAttribute) && (n = t.count))
      : null === e && (t.isStorageBufferAttribute || t.isStorageInstancedBufferAttribute)
        ? ((i = Da(t.itemSize)), (n = t.count))
        : (i = e),
      super(t, i, n),
      (this.isStorageBufferNode = !0),
      (this.structTypeNode = r),
      (this.access = Ya.READ_WRITE),
      (this.isAtomic = !1),
      (this.isPBO = !1),
      (this._attribute = null),
      (this._varying = null),
      (this.global = !0),
      !0 !== t.isStorageBufferAttribute &&
        !0 !== t.isStorageInstancedBufferAttribute &&
        (t.isInstancedBufferAttribute
          ? (t.isStorageInstancedBufferAttribute = !0)
          : (t.isStorageBufferAttribute = !0)));
  }
  getHash(t) {
    if (0 === this.bufferCount) {
      let e = t.globalCache.getData(this.value);
      return (void 0 === e && ((e = { node: this }), t.globalCache.setData(this.value, e)), e.node.uuid);
    }
    return this.uuid;
  }
  getInputType() {
    return this.value.isIndirectStorageBufferAttribute ? 'indirectStorageBuffer' : 'storageBuffer';
  }
  element(t) {
    return ff(this, t);
  }
  setPBO(t) {
    return ((this.isPBO = t), this);
  }
  getPBO() {
    return this.isPBO;
  }
  setAccess(t) {
    return ((this.access = t), this);
  }
  toReadOnly() {
    return this.setAccess(Ya.READ_ONLY);
  }
  setAtomic(t) {
    return ((this.isAtomic = t), this);
  }
  toAtomic() {
    return this.setAtomic(!0);
  }
  getAttributeData() {
    return (
      null === this._attribute && ((this._attribute = zh(this.value)), (this._varying = xh(this._attribute))),
      { attribute: this._attribute, varying: this._varying }
    );
  }
  getNodeType(t) {
    if (null !== this.structTypeNode) return this.structTypeNode.getNodeType(t);
    if (t.isAvailable('storageBuffer') || t.isAvailable('indirectStorageBuffer')) return super.getNodeType(t);
    const { attribute: e } = this.getAttributeData();
    return e.getNodeType(t);
  }
  getMemberType(t, e) {
    return null !== this.structTypeNode ? this.structTypeNode.getMemberType(t, e) : 'void';
  }
  generate(t) {
    if (
      (null !== this.structTypeNode && this.structTypeNode.build(t),
      t.isAvailable('storageBuffer') || t.isAvailable('indirectStorageBuffer'))
    )
      return super.generate(t);
    const { attribute: e, varying: n } = this.getAttributeData(),
      i = n.build(t);
    return (t.registerTransform(i, e), i);
  }
}
const vf = (t, e = null, n = 0) => Wo(new gf(t, e, n)),
  yf = (t, e, n) => (
    console.warn('THREE.TSL: "storageObject()" is deprecated. Use "storage().setPBO( true )" instead.'),
    vf(t, e, n).setPBO(!0)
  ),
  xf = new WeakMap();
class _f extends eo {
  static get type() {
    return 'SkinningNode';
  }
  constructor(t) {
    (super('void'),
      (this.skinnedMesh = t),
      (this.updateType = qa.OBJECT),
      (this.skinIndexNode = ad('skinIndex', 'uvec4')),
      (this.skinWeightNode = ad('skinWeight', 'vec4')),
      (this.bindMatrixNode = Fp('bindMatrix', 'mat4')),
      (this.bindMatrixInverseNode = Fp('bindMatrixInverse', 'mat4')),
      (this.boneMatricesNode = kp('skeleton.boneMatrices', 'mat4', t.skeleton.bones.length)),
      (this.positionNode = rp),
      (this.toPositionNode = rp),
      (this.previousBoneMatricesNode = null));
  }
  getSkinnedPosition(t = this.boneMatricesNode, e = this.positionNode) {
    const { skinIndexNode: n, skinWeightNode: i, bindMatrixNode: r, bindMatrixInverseNode: s } = this,
      a = t.element(n.x),
      o = t.element(n.y),
      l = t.element(n.z),
      c = t.element(n.w),
      u = r.mul(e),
      h = Sc(a.mul(i.x).mul(u), o.mul(i.y).mul(u), l.mul(i.z).mul(u), c.mul(i.w).mul(u));
    return s.mul(h).xyz;
  }
  getSkinnedNormal(t = this.boneMatricesNode, e = mp) {
    const { skinIndexNode: n, skinWeightNode: i, bindMatrixNode: r, bindMatrixInverseNode: s } = this,
      a = t.element(n.x),
      o = t.element(n.y),
      l = t.element(n.z),
      c = t.element(n.w);
    let u = Sc(i.x.mul(a), i.y.mul(o), i.z.mul(l), i.w.mul(c));
    return ((u = s.mul(u).mul(r)), u.transformDirection(e).xyz);
  }
  getPreviousSkinnedPosition(t) {
    const e = t.object;
    return (
      null === this.previousBoneMatricesNode &&
        ((e.skeleton.previousBoneMatrices = new Float32Array(e.skeleton.boneMatrices)),
        (this.previousBoneMatricesNode = kp('skeleton.previousBoneMatrices', 'mat4', e.skeleton.bones.length))),
      this.getSkinnedPosition(this.previousBoneMatricesNode, sp)
    );
  }
  needsPreviousBoneMatrices(t) {
    const e = t.renderer.getMRT();
    return (e && e.has('velocity')) || !0 === Ba(t.object).useVelocity;
  }
  setup(t) {
    this.needsPreviousBoneMatrices(t) && sp.assign(this.getPreviousSkinnedPosition(t));
    const e = this.getSkinnedPosition();
    if ((this.toPositionNode && this.toPositionNode.assign(e), t.hasGeometryAttribute('normal'))) {
      const e = this.getSkinnedNormal();
      (mp.assign(e), t.hasGeometryAttribute('tangent') && Wp.assign(e));
    }
    return e;
  }
  generate(t, e) {
    if ('void' !== e) return super.generate(t, e);
  }
  update(t) {
    const e = t.object && t.object.skeleton ? t.object.skeleton : this.skinnedMesh.skeleton;
    xf.get(e) !== t.frameId &&
      (xf.set(e, t.frameId),
      null !== this.previousBoneMatricesNode && e.previousBoneMatrices.set(e.boneMatrices),
      e.update());
  }
}
const bf = (t) => Wo(new _f(t)),
  Sf = (t, e = null) => {
    const n = new _f(t);
    return (
      (n.positionNode = vf(new ra(t.geometry.getAttribute('position').array, 3), 'vec3')
        .setPBO(!0)
        .toReadOnly()
        .element(nf)
        .toVar()),
      (n.skinIndexNode = vf(new ra(new Uint32Array(t.geometry.getAttribute('skinIndex').array), 4), 'uvec4')
        .setPBO(!0)
        .toReadOnly()
        .element(nf)
        .toVar()),
      (n.skinWeightNode = vf(new ra(t.geometry.getAttribute('skinWeight').array, 4), 'vec4')
        .setPBO(!0)
        .toReadOnly()
        .element(nf)
        .toVar()),
      (n.bindMatrixNode = pc(t.bindMatrix, 'mat4')),
      (n.bindMatrixInverseNode = pc(t.bindMatrixInverse, 'mat4')),
      (n.boneMatricesNode = bd(t.skeleton.boneMatrices, 'mat4', t.skeleton.bones.length)),
      (n.toPositionNode = e),
      Wo(n)
    );
  };
class Tf extends eo {
  static get type() {
    return 'LoopNode';
  }
  constructor(t = []) {
    (super(), (this.params = t));
  }
  getVarName(t) {
    return String.fromCharCode('i'.charCodeAt(0) + t);
  }
  getProperties(t) {
    const e = t.getNodeProperties(this);
    if (void 0 !== e.stackNode) return e;
    const n = {};
    for (let t = 0, e = this.params.length - 1; t < e; t++) {
      const e = this.params[t],
        i = (!0 !== e.isNode && e.name) || this.getVarName(t),
        r = (!0 !== e.isNode && e.type) || 'int';
      n[i] = Kh(i, r);
    }
    const i = t.addStack();
    ((e.returnsNode = this.params[this.params.length - 1](n, t)), (e.stackNode = i));
    const r = this.params[0];
    return (
      !0 !== r.isNode && 'function' == typeof r.update && (e.updateNode = Zo(this.params[0].update)(n)),
      t.removeStack(),
      e
    );
  }
  getNodeType(t) {
    const { returnsNode: e } = this.getProperties(t);
    return e ? e.getNodeType(t) : 'void';
  }
  setup(t) {
    this.getProperties(t);
  }
  generate(t) {
    const e = this.getProperties(t),
      n = this.params,
      i = e.stackNode;
    for (let i = 0, r = n.length - 1; i < r; i++) {
      const r = n[i];
      let s,
        a = !1,
        o = null,
        l = null,
        c = null,
        u = null,
        h = null,
        d = null;
      if (
        (r.isNode
          ? 'bool' === r.getNodeType(t)
            ? ((a = !0), (u = 'bool'), (l = r.build(t, u)))
            : ((u = 'int'), (c = this.getVarName(i)), (o = '0'), (l = r.build(t, u)), (h = '<'))
          : ((u = r.type || 'int'),
            (c = r.name || this.getVarName(i)),
            (o = r.start),
            (l = r.end),
            (h = r.condition),
            (d = r.update),
            'number' == typeof o ? (o = t.generateConst(u, o)) : o && o.isNode && (o = o.build(t, u)),
            'number' == typeof l ? (l = t.generateConst(u, l)) : l && l.isNode && (l = l.build(t, u)),
            void 0 !== o && void 0 === l
              ? ((o += ' - 1'), (l = '0'), (h = '>='))
              : void 0 !== l && void 0 === o && ((o = '0'), (h = '<')),
            void 0 === h && (h = Number(o) > Number(l) ? '>=' : '<')),
        a)
      )
        s = `while ( ${l} )`;
      else {
        const n = { start: o, end: l, condition: h },
          i = n.start,
          r = n.end;
        let a;
        const p = () => (h.includes('<') ? '+=' : '-=');
        if (null != d)
          switch (typeof d) {
            case 'function':
              a = t.flowStagesNode(e.updateNode, 'void').code.replace(/\t|;/g, '');
              break;
            case 'number':
              a = c + ' ' + p() + ' ' + t.generateConst(u, d);
              break;
            case 'string':
              a = c + ' ' + d;
              break;
            default:
              d.isNode
                ? (a = c + ' ' + p() + ' ' + d.build(t))
                : (console.error("THREE.TSL: 'Loop( { update: ... } )' is not a function, string or number."),
                  (a = 'break /* invalid update */'));
          }
        else ((d = 'int' === u || 'uint' === u ? (h.includes('<') ? '++' : '--') : p() + ' 1.'), (a = c + ' ' + d));
        s = `for ( ${t.getVar(u, c) + ' = ' + i}; ${c + ' ' + h + ' ' + r}; ${a} )`;
      }
      t.addFlowCode((0 === i ? '\n' : '') + t.tab + s + ' {\n\n').addFlowTab();
    }
    const r = i.build(t, 'void'),
      s = e.returnsNode ? e.returnsNode.build(t) : '';
    t.removeFlowTab().addFlowCode('\n' + t.tab + r);
    for (let e = 0, n = this.params.length - 1; e < n; e++)
      t.addFlowCode((0 === e ? '' : t.tab) + '}\n\n').removeFlowTab();
    return (t.addFlowTab(), s);
  }
}
const Mf = (...t) => Wo(new Tf(qo(t, 'int'))).toStack(),
  wf = () => Kh('continue').toStack(),
  Nf = () => Kh('break').toStack(),
  Af = (...t) => (console.warn('THREE.TSL: loop() has been renamed to Loop().'), Mf(...t)),
  Cf = new WeakMap(),
  Ef = new Ni(),
  Pf = Zo(({ bufferMap: t, influence: e, stride: n, width: i, depth: r, offset: s }) => {
    const a = rl(ef).mul(n).add(s),
      o = a.div(i),
      l = a.sub(o.mul(i));
    return vd(t, ll(l, o)).depth(r).xyz.mul(e);
  });
class If extends eo {
  static get type() {
    return 'MorphNode';
  }
  constructor(t) {
    (super('void'), (this.mesh = t), (this.morphBaseInfluence = pc(1)), (this.updateType = qa.OBJECT));
  }
  setup(t) {
    const { geometry: e } = t,
      i = void 0 !== e.morphAttributes.position,
      r = e.hasAttribute('normal') && void 0 !== e.morphAttributes.normal,
      s = e.morphAttributes.position || e.morphAttributes.normal || e.morphAttributes.color,
      a = void 0 !== s ? s.length : 0,
      {
        texture: o,
        stride: l,
        size: c,
      } = (function (t) {
        const e = void 0 !== t.morphAttributes.position,
          i = void 0 !== t.morphAttributes.normal,
          r = void 0 !== t.morphAttributes.color,
          s = t.morphAttributes.position || t.morphAttributes.normal || t.morphAttributes.color,
          a = void 0 !== s ? s.length : 0;
        let o = Cf.get(t);
        if (void 0 === o || o.count !== a) {
          void 0 !== o && o.texture.dispose();
          const l = t.morphAttributes.position || [],
            c = t.morphAttributes.normal || [],
            u = t.morphAttributes.color || [];
          let h = 0;
          (!0 === e && (h = 1), !0 === i && (h = 2), !0 === r && (h = 3));
          let d = t.attributes.position.count * h,
            p = 1;
          const m = 4096;
          d > m && ((p = Math.ceil(d / m)), (d = m));
          const f = new Float32Array(d * p * 4 * a),
            g = new Ei(f, d, p, a);
          ((g.type = Ht), (g.needsUpdate = !0));
          const v = 4 * h;
          for (let x = 0; x < a; x++) {
            const _ = l[x],
              b = c[x],
              S = u[x],
              T = d * p * 4 * x;
            for (let M = 0; M < _.count; M++) {
              const w = M * v;
              (!0 === e &&
                (Ef.fromBufferAttribute(_, M),
                (f[T + w + 0] = Ef.x),
                (f[T + w + 1] = Ef.y),
                (f[T + w + 2] = Ef.z),
                (f[T + w + 3] = 0)),
                !0 === i &&
                  (Ef.fromBufferAttribute(b, M),
                  (f[T + w + 4] = Ef.x),
                  (f[T + w + 5] = Ef.y),
                  (f[T + w + 6] = Ef.z),
                  (f[T + w + 7] = 0)),
                !0 === r &&
                  (Ef.fromBufferAttribute(S, M),
                  (f[T + w + 8] = Ef.x),
                  (f[T + w + 9] = Ef.y),
                  (f[T + w + 10] = Ef.z),
                  (f[T + w + 11] = 4 === S.itemSize ? Ef.w : 1)));
            }
          }
          function y() {
            (g.dispose(), Cf.delete(t), t.removeEventListener('dispose', y));
          }
          ((o = { count: a, texture: g, stride: h, size: new n(d, p) }),
            Cf.set(t, o),
            t.addEventListener('dispose', y));
        }
        return o;
      })(e);
    (!0 === i && rp.mulAssign(this.morphBaseInfluence), !0 === r && mp.mulAssign(this.morphBaseInfluence));
    const u = rl(c.width);
    Mf(a, ({ i: t }) => {
      const e = il(0).toVar();
      (this.mesh.count > 1 && null !== this.mesh.morphTexture && void 0 !== this.mesh.morphTexture
        ? e.assign(vd(this.mesh.morphTexture, ll(rl(t).add(1), rl(nf))).r)
        : e.assign(Fp('morphTargetInfluences', 'float').element(t).toVar()),
        Qo(e.notEqual(0), () => {
          (!0 === i && rp.addAssign(Pf({ bufferMap: o, influence: e, stride: l, width: u, depth: t, offset: rl(0) })),
            !0 === r && mp.addAssign(Pf({ bufferMap: o, influence: e, stride: l, width: u, depth: t, offset: rl(1) })));
        }));
    });
  }
  update() {
    const t = this.morphBaseInfluence;
    this.mesh.geometry.morphTargetsRelative
      ? (t.value = 1)
      : (t.value = 1 - this.mesh.morphTargetInfluences.reduce((t, e) => t + e, 0));
  }
}
const Rf = Xo(If).setParameterLength(1);
class Lf extends eo {
  static get type() {
    return 'LightingNode';
  }
  constructor() {
    (super('vec3'), (this.isLightingNode = !0));
  }
}
class Df extends Lf {
  static get type() {
    return 'AONode';
  }
  constructor(t = null) {
    (super(), (this.aoNode = t));
  }
  setup(t) {
    t.context.ambientOcclusion.mulAssign(this.aoNode);
  }
}
class Of extends uh {
  static get type() {
    return 'LightingContextNode';
  }
  constructor(t, e = null, n = null, i = null) {
    (super(t), (this.lightingModel = e), (this.backdropNode = n), (this.backdropAlphaNode = i), (this._value = null));
  }
  getContext() {
    const { backdropNode: t, backdropAlphaNode: e } = this,
      n = {
        directDiffuse: hl().toVar('directDiffuse'),
        directSpecular: hl().toVar('directSpecular'),
        indirectDiffuse: hl().toVar('indirectDiffuse'),
        indirectSpecular: hl().toVar('indirectSpecular'),
      };
    return {
      radiance: hl().toVar('radiance'),
      irradiance: hl().toVar('irradiance'),
      iblIrradiance: hl().toVar('iblIrradiance'),
      ambientOcclusion: il(1).toVar('ambientOcclusion'),
      reflectedLight: n,
      backdrop: t,
      backdropAlpha: e,
    };
  }
  setup(t) {
    return (
      (this.value = this._value || (this._value = this.getContext())),
      (this.value.lightingModel = this.lightingModel || t.context.lightingModel),
      super.setup(t)
    );
  }
}
const Uf = Xo(Of);
class zf extends Lf {
  static get type() {
    return 'IrradianceNode';
  }
  constructor(t) {
    (super(), (this.node = t));
  }
  setup(t) {
    t.context.irradiance.addAssign(this.node);
  }
}
let Vf, Ff;
class kf extends eo {
  static get type() {
    return 'ScreenNode';
  }
  constructor(t) {
    (super(), (this.scope = t), (this.isViewportNode = !0));
  }
  getNodeType() {
    return this.scope === kf.VIEWPORT ? 'vec4' : 'vec2';
  }
  getUpdateType() {
    let t = qa.NONE;
    return ((this.scope !== kf.SIZE && this.scope !== kf.VIEWPORT) || (t = qa.RENDER), (this.updateType = t), t);
  }
  update({ renderer: t }) {
    const e = t.getRenderTarget();
    this.scope === kf.VIEWPORT
      ? null !== e
        ? Ff.copy(e.viewport)
        : (t.getViewport(Ff), Ff.multiplyScalar(t.getPixelRatio()))
      : null !== e
        ? ((Vf.width = e.width), (Vf.height = e.height))
        : t.getDrawingBufferSize(Vf);
  }
  setup() {
    const t = this.scope;
    let e = null;
    return (
      (e = t === kf.SIZE ? pc(Vf || (Vf = new n())) : t === kf.VIEWPORT ? pc(Ff || (Ff = new Ni())) : ol(Gf.div(Hf))),
      e
    );
  }
  generate(t) {
    if (this.scope === kf.COORDINATE) {
      let e = t.getFragCoord();
      if (t.isFlipY()) {
        const n = t.getNodeProperties(Hf).outputNode.build(t);
        e = `${t.getType('vec2')}( ${e}.x, ${n}.y - ${e}.y )`;
      }
      return e;
    }
    return super.generate(t);
  }
}
((kf.COORDINATE = 'coordinate'), (kf.VIEWPORT = 'viewport'), (kf.SIZE = 'size'), (kf.UV = 'uv'));
const Bf = Yo(kf, kf.UV),
  Hf = Yo(kf, kf.SIZE),
  Gf = Yo(kf, kf.COORDINATE),
  Wf = Yo(kf, kf.VIEWPORT),
  jf = Wf.zw,
  qf = Gf.sub(Wf.xy),
  Xf = qf.div(jf),
  Yf = Zo(
    () => (console.warn('THREE.TSL: "viewportResolution" is deprecated. Use "screenSize" instead.'), Hf),
    'vec2'
  ).once()(),
  $f = Zo(
    () => (console.warn('THREE.TSL: "viewportTopLeft" is deprecated. Use "screenUV" instead.'), Bf),
    'vec2'
  ).once()(),
  Zf = Zo(
    () => (console.warn('THREE.TSL: "viewportBottomLeft" is deprecated. Use "screenUV.flipY()" instead.'), Bf.flipY()),
    'vec2'
  ).once()(),
  Jf = new n();
class Kf extends pd {
  static get type() {
    return 'ViewportTextureNode';
  }
  constructor(t = Bf, e = null, n = null) {
    (null === n && ((n = new ca()).minFilter = Dt),
      super(n, t, e),
      (this.generateMipmaps = !1),
      (this.isOutputTextureNode = !0),
      (this.updateBeforeType = qa.FRAME));
  }
  updateBefore(t) {
    const e = t.renderer;
    e.getDrawingBufferSize(Jf);
    const n = this.value;
    (n.image.width === Jf.width && n.image.height === Jf.height) ||
      ((n.image.width = Jf.width), (n.image.height = Jf.height), (n.needsUpdate = !0));
    const i = n.generateMipmaps;
    ((n.generateMipmaps = this.generateMipmaps), e.copyFramebufferToTexture(n), (n.generateMipmaps = i));
  }
  clone() {
    const t = new this.constructor(this.uvNode, this.levelNode, this.value);
    return ((t.generateMipmaps = this.generateMipmaps), t);
  }
}
const Qf = Xo(Kf).setParameterLength(0, 3),
  tg = Xo(Kf, null, null, { generateMipmaps: !0 }).setParameterLength(0, 3);
let eg = null;
class ng extends Kf {
  static get type() {
    return 'ViewportDepthTextureNode';
  }
  constructor(t = Bf, e = null) {
    (null === eg && (eg = new ua()), super(t, e, eg));
  }
}
const ig = Xo(ng).setParameterLength(0, 2);
class rg extends eo {
  static get type() {
    return 'ViewportDepthNode';
  }
  constructor(t, e = null) {
    (super('float'), (this.scope = t), (this.valueNode = e), (this.isViewportDepthNode = !0));
  }
  generate(t) {
    const { scope: e } = this;
    return e === rg.DEPTH_BASE ? t.getFragDepth() : super.generate(t);
  }
  setup({ camera: t }) {
    const { scope: e } = this,
      n = this.valueNode;
    let i = null;
    if (e === rg.DEPTH_BASE) null !== n && (i = hg().assign(n));
    else if (e === rg.DEPTH) i = t.isPerspectiveCamera ? og(lp.z, Cd, Ed) : sg(lp.z, Cd, Ed);
    else if (e === rg.LINEAR_DEPTH)
      if (null !== n)
        if (t.isPerspectiveCamera) {
          const t = lg(n, Cd, Ed);
          i = sg(t, Cd, Ed);
        } else i = n;
      else i = sg(lp.z, Cd, Ed);
    return i;
  }
}
((rg.DEPTH_BASE = 'depthBase'), (rg.DEPTH = 'depth'), (rg.LINEAR_DEPTH = 'linearDepth'));
const sg = (t, e, n) => t.add(e).div(e.sub(n)),
  ag = (t, e, n) => e.sub(n).mul(t).sub(e),
  og = (t, e, n) => e.add(t).mul(n).div(n.sub(e).mul(t)),
  lg = (t, e, n) => e.mul(n).div(n.sub(e).mul(t).sub(n)),
  cg = (t, e, n) => {
    e = e.max(1e-6).toVar();
    const i = ou(t.negate().div(e)),
      r = ou(n.div(e));
    return i.div(r);
  },
  ug = (t, e, n) => {
    const i = t.mul(au(n.div(e)));
    return il(Math.E).pow(i).mul(e).negate();
  },
  hg = Xo(rg, rg.DEPTH_BASE),
  dg = Yo(rg, rg.DEPTH),
  pg = Xo(rg, rg.LINEAR_DEPTH).setParameterLength(0, 1),
  mg = pg(ig());
dg.assign = (t) => hg(t);
class fg extends eo {
  static get type() {
    return 'ClippingNode';
  }
  constructor(t = fg.DEFAULT) {
    (super(), (this.scope = t));
  }
  setup(t) {
    super.setup(t);
    const e = t.clippingContext,
      { intersectionPlanes: n, unionPlanes: i } = e;
    return (
      (this.hardwareClipping = t.material.hardwareClipping),
      this.scope === fg.ALPHA_TO_COVERAGE
        ? this.setupAlphaToCoverage(n, i)
        : this.scope === fg.HARDWARE
          ? this.setupHardwareClipping(i, t)
          : this.setupDefault(n, i)
    );
  }
  setupAlphaToCoverage(t, e) {
    return Zo(() => {
      const n = il().toVar('distanceToPlane'),
        i = il().toVar('distanceToGradient'),
        r = il(1).toVar('clipOpacity'),
        s = e.length;
      if (!1 === this.hardwareClipping && s > 0) {
        const t = Md(e);
        Mf(s, ({ i: e }) => {
          const s = t.element(e);
          (n.assign(lp.dot(s.xyz).negate().add(s.w)), i.assign(n.fwidth().div(2)), r.mulAssign(Qu(i.negate(), i, n)));
        });
      }
      const a = t.length;
      if (a > 0) {
        const e = Md(t),
          s = il(1).toVar('intersectionClipOpacity');
        (Mf(a, ({ i: t }) => {
          const r = e.element(t);
          (n.assign(lp.dot(r.xyz).negate().add(r.w)),
            i.assign(n.fwidth().div(2)),
            s.mulAssign(Qu(i.negate(), i, n).oneMinus()));
        }),
          r.mulAssign(s.oneMinus()));
      }
      (Rl.a.mulAssign(r), Rl.a.equal(0).discard());
    })();
  }
  setupDefault(t, e) {
    return Zo(() => {
      const n = e.length;
      if (!1 === this.hardwareClipping && n > 0) {
        const t = Md(e);
        Mf(n, ({ i: e }) => {
          const n = t.element(e);
          lp.dot(n.xyz).greaterThan(n.w).discard();
        });
      }
      const i = t.length;
      if (i > 0) {
        const e = Md(t),
          n = al(!0).toVar('clipped');
        (Mf(i, ({ i: t }) => {
          const i = e.element(t);
          n.assign(lp.dot(i.xyz).greaterThan(i.w).and(n));
        }),
          n.discard());
      }
    })();
  }
  setupHardwareClipping(t, e) {
    const n = t.length;
    return (
      e.enableHardwareClipping(n),
      Zo(() => {
        const i = Md(t),
          r = Nd(e.getClipDistance());
        Mf(n, ({ i: t }) => {
          const e = i.element(t),
            n = lp.dot(e.xyz).sub(e.w).negate();
          r.element(t).assign(n);
        });
      })()
    );
  }
}
((fg.ALPHA_TO_COVERAGE = 'alphaToCoverage'), (fg.DEFAULT = 'default'), (fg.HARDWARE = 'hardware'));
const gg = Zo(([t]) => pu(Mc(1e4, mu(Mc(17, t.x).add(Mc(0.1, t.y)))).mul(Sc(0.1, _u(mu(Mc(13, t.y).add(t.x))))))),
  vg = Zo(([t]) => gg(ol(gg(t.xy), t.z))),
  yg = Zo(([t]) => {
    const e = Ou(Su(wu(t.xyz)), Su(Nu(t.xyz))),
      n = il(1).div(il(0.05).mul(e)).toVar('pixScale'),
      i = ol(su(uu(ou(n))), su(hu(ou(n)))),
      r = ol(vg(uu(i.x.mul(t.xyz))), vg(uu(i.y.mul(t.xyz)))),
      s = pu(ou(n)),
      a = Sc(Mc(s.oneMinus(), r.x), Mc(s, r.y)),
      o = Du(s, s.oneMinus()),
      l = hl(
        a.mul(a).div(Mc(2, o).mul(Tc(1, o))),
        a.sub(Mc(0.5, o)).div(Tc(1, o)),
        Tc(
          1,
          Tc(1, a)
            .mul(Tc(1, a))
            .div(Mc(2, o).mul(Tc(1, o)))
        )
      ),
      c = a.lessThan(o.oneMinus()).select(a.lessThan(o).select(l.x, l.y), l.z);
    return Zu(c, 1e-6, 1);
  }).setLayout({ name: 'getAlphaHashThreshold', type: 'float', inputs: [{ name: 'position', type: 'vec3' }] });
class xg extends sd {
  static get type() {
    return 'VertexColorNode';
  }
  constructor(t) {
    (super(null, 'vec4'), (this.isVertexColorNode = !0), (this.index = t));
  }
  getAttributeName() {
    const t = this.index;
    return 'color' + (t > 0 ? t : '');
  }
  generate(t) {
    const e = this.getAttributeName(t);
    let n;
    return (
      (n = !0 === t.hasGeometryAttribute(e) ? super.generate(t) : t.generateConst(this.nodeType, new Ni(1, 1, 1, 1))),
      n
    );
  }
  serialize(t) {
    (super.serialize(t), (t.index = this.index));
  }
  deserialize(t) {
    (super.deserialize(t), (this.index = t.index));
  }
}
const _g = (t = 0) => Wo(new xg(t));
var bg = class extends Kr {
  static get type() {
    return 'NodeMaterial';
  }
  get type() {
    return this.constructor.type;
  }
  set type(t) {}
  constructor() {
    (super(),
      (this.isNodeMaterial = !0),
      (this.fog = !0),
      (this.lights = !1),
      (this.hardwareClipping = !1),
      (this.lightsNode = null),
      (this.envNode = null),
      (this.aoNode = null),
      (this.colorNode = null),
      (this.normalNode = null),
      (this.opacityNode = null),
      (this.backdropNode = null),
      (this.backdropAlphaNode = null),
      (this.alphaTestNode = null),
      (this.maskNode = null),
      (this.positionNode = null),
      (this.geometryNode = null),
      (this.depthNode = null),
      (this.receivedShadowPositionNode = null),
      (this.castShadowPositionNode = null),
      (this.receivedShadowNode = null),
      (this.castShadowNode = null),
      (this.outputNode = null),
      (this.mrtNode = null),
      (this.fragmentNode = null),
      (this.vertexNode = null),
      Object.defineProperty(this, 'shadowPositionNode', {
        get: () => this.receivedShadowPositionNode,
        set: (t) => {
          (console.warn('THREE.NodeMaterial: ".shadowPositionNode" was renamed to ".receivedShadowPositionNode".'),
            (this.receivedShadowPositionNode = t));
        },
      }));
  }
  customProgramCacheKey() {
    return this.type + Pa(this);
  }
  build(t) {
    this.setup(t);
  }
  setupObserver(t) {
    return new wa(t);
  }
  setup(t) {
    ((t.context.setupNormal = () => this.setupNormal(t)),
      (t.context.setupPositionView = () => this.setupPositionView(t)),
      (t.context.setupModelViewProjection = () => this.setupModelViewProjection(t)));
    const e = t.renderer,
      n = e.getRenderTarget();
    t.addStack();
    const i = this.setupVertex(t),
      r = this.vertexNode || i;
    let s;
    ((t.stack.outputNode = r),
      this.setupHardwareClipping(t),
      null !== this.geometryNode && (t.stack.outputNode = t.stack.outputNode.bypass(this.geometryNode)),
      t.addFlow('vertex', t.removeStack()),
      t.addStack());
    const a = this.setupClipping(t);
    if (
      ((!0 !== this.depthWrite && !0 !== this.depthTest) ||
        (null !== n ? !0 === n.depthBuffer && this.setupDepth(t) : !0 === e.depth && this.setupDepth(t)),
      null === this.fragmentNode)
    ) {
      (this.setupDiffuseColor(t), this.setupVariants(t));
      const i = this.setupLighting(t);
      null !== a && t.stack.add(a);
      const r = fl(i, Rl.a).max(0);
      ((s = this.setupOutput(t, r)), Zl.assign(s));
      const o = null !== this.outputNode;
      if ((o && (s = this.outputNode), null !== n)) {
        const t = e.getMRT(),
          n = this.mrtNode;
        null !== t ? (o && Zl.assign(s), (s = t), null !== n && (s = t.merge(n))) : null !== n && (s = n);
      }
    } else {
      let e = this.fragmentNode;
      (!0 !== e.isOutputStructNode && (e = fl(e)), (s = this.setupOutput(t, e)));
    }
    ((t.stack.outputNode = s), t.addFlow('fragment', t.removeStack()), (t.observer = this.setupObserver(t)));
  }
  setupClipping(t) {
    if (null === t.clippingContext) return null;
    const { unionPlanes: e, intersectionPlanes: n } = t.clippingContext;
    let i = null;
    if (e.length > 0 || n.length > 0) {
      const e = t.renderer.samples;
      this.alphaToCoverage && e > 1 ? (i = Wo(new fg(fg.ALPHA_TO_COVERAGE))) : t.stack.add(Wo(new fg()));
    }
    return i;
  }
  setupHardwareClipping(t) {
    if (((this.hardwareClipping = !1), null === t.clippingContext)) return;
    const e = t.clippingContext.unionPlanes.length;
    e > 0 &&
      e <= 8 &&
      t.isAvailable('clipDistance') &&
      (t.stack.add(Wo(new fg(fg.HARDWARE))), (this.hardwareClipping = !0));
  }
  setupDepth(t) {
    const { renderer: e, camera: n } = t;
    let i = this.depthNode;
    if (null === i) {
      const t = e.getMRT();
      t && t.has('depth')
        ? (i = t.get('depth'))
        : !0 === e.logarithmicDepthBuffer && (i = n.isPerspectiveCamera ? cg(lp.z, Cd, Ed) : sg(lp.z, Cd, Ed));
    }
    null !== i && dg.assign(i).toStack();
  }
  setupPositionView() {
    return Qd.mul(rp).xyz;
  }
  setupModelViewProjection() {
    return Pd.mul(lp);
  }
  setupVertex(t) {
    return (t.addStack(), this.setupPosition(t), (t.context.vertex = t.removeStack()), Qm);
  }
  setupPosition(t) {
    const { object: e, geometry: n } = t;
    if (
      ((n.morphAttributes.position || n.morphAttributes.normal || n.morphAttributes.color) && Rf(e).toStack(),
      !0 === e.isSkinnedMesh && bf(e).toStack(),
      this.displacementMap)
    ) {
      const t = Hp('displacementMap', 'texture'),
        e = Hp('displacementScale', 'float'),
        n = Hp('displacementBias', 'float');
      rp.addAssign(mp.normalize().mul(t.x.mul(e).add(n)));
    }
    return (
      e.isBatchedMesh && pf(e).toStack(),
      e.isInstancedMesh && e.instanceMatrix && !0 === e.instanceMatrix.isInstancedBufferAttribute && hf(e).toStack(),
      null !== this.positionNode && rp.assign(jh(this.positionNode, 'POSITION')),
      rp
    );
  }
  setupDiffuseColor({ object: t, geometry: e }) {
    null !== this.maskNode && al(this.maskNode).not().discard();
    let n = this.colorNode ? fl(this.colorNode) : gm;
    if ((!0 === this.vertexColors && e.hasAttribute('color') && (n = n.mul(_g())), t.instanceColor)) {
      n = Il('vec3', 'vInstanceColor').mul(n);
    }
    if (t.isBatchedMesh && t._colorsTexture) {
      n = Il('vec3', 'vBatchColor').mul(n);
    }
    Rl.assign(n);
    const i = this.opacityNode ? il(this.opacityNode) : xm;
    Rl.a.assign(Rl.a.mul(i));
    let r = null;
    ((null !== this.alphaTestNode || this.alphaTest > 0) &&
      ((r = null !== this.alphaTestNode ? il(this.alphaTestNode) : fm), Rl.a.lessThanEqual(r).discard()),
      !0 === this.alphaHash && Rl.a.lessThan(yg(rp)).discard());
    !1 === this.transparent && 1 === this.blending && !1 === this.alphaToCoverage
      ? Rl.a.assign(1)
      : null === r && Rl.a.lessThanEqual(0).discard();
  }
  setupVariants() {}
  setupOutgoingLight() {
    return !0 === this.lights ? hl(0) : Rl.rgb;
  }
  setupNormal() {
    return this.normalNode ? hl(this.normalNode) : Am;
  }
  setupEnvironment() {
    let t = null;
    return (
      this.envNode
        ? (t = this.envNode)
        : this.envMap && (t = this.envMap.isCubeTexture ? Hp('envMap', 'cubeTexture') : Hp('envMap', 'texture')),
      t
    );
  }
  setupLightMap(t) {
    let e = null;
    return (t.material.lightMap && (e = new zf(Zm)), e);
  }
  setupLights(t) {
    const e = [],
      n = this.setupEnvironment(t);
    n && n.isLightingNode && e.push(n);
    const i = this.setupLightMap(t);
    if ((i && i.isLightingNode && e.push(i), null !== this.aoNode || t.material.aoMap)) {
      const t = null !== this.aoNode ? this.aoNode : Jm;
      e.push(new Df(t));
    }
    let r = this.lightsNode || t.lightsNode;
    return (e.length > 0 && (r = t.renderer.lighting.createNode([...r.getLights(), ...e])), r);
  }
  setupLightingModel() {}
  setupLighting(t) {
    const { material: e } = t,
      { backdropNode: n, backdropAlphaNode: i, emissiveNode: r } = this,
      s = !0 === this.lights || null !== this.lightsNode ? this.setupLights(t) : null;
    let a = this.setupOutgoingLight(t);
    if (s && s.getScope().hasLights) {
      const e = this.setupLightingModel(t) || null;
      a = Uf(s, e, n, i);
    } else null !== n && (a = hl(null !== i ? $u(a, n, i) : n));
    return (
      ((r && !0 === r.isNode) || (e.emissive && !0 === e.emissive.isColor)) &&
        (Ll.assign(hl(r || ym)), (a = a.add(Ll))),
      a
    );
  }
  setupFog(t, e) {
    const n = t.fogNode;
    return (n && (Zl.assign(e), (e = fl(n))), e);
  }
  setupOutput(t, e) {
    return (!0 === this.fog && (e = this.setupFog(t, e)), e);
  }
  setDefaultValues(t) {
    for (const e in t) {
      const n = t[e];
      void 0 === this[e] && ((this[e] = n), n && n.clone && (this[e] = n.clone()));
    }
    const e = Object.getOwnPropertyDescriptors(t.constructor.prototype);
    for (const t in e)
      void 0 === Object.getOwnPropertyDescriptor(this.constructor.prototype, t) &&
        void 0 !== e[t].get &&
        Object.defineProperty(this.constructor.prototype, t, e[t]);
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    e && (t = { textures: {}, images: {}, nodes: {} });
    const n = Kr.prototype.toJSON.call(this, t),
      i = Ia(this);
    n.inputNodes = {};
    for (const { property: e, childNode: r } of i) n.inputNodes[e] = r.toJSON(t).uuid;
    function r(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (e) {
      const e = r(t.textures),
        i = r(t.images),
        s = r(t.nodes);
      (e.length > 0 && (n.textures = e), i.length > 0 && (n.images = i), s.length > 0 && (n.nodes = s));
    }
    return n;
  }
  copy(t) {
    return (
      (this.lightsNode = t.lightsNode),
      (this.envNode = t.envNode),
      (this.colorNode = t.colorNode),
      (this.normalNode = t.normalNode),
      (this.opacityNode = t.opacityNode),
      (this.backdropNode = t.backdropNode),
      (this.backdropAlphaNode = t.backdropAlphaNode),
      (this.alphaTestNode = t.alphaTestNode),
      (this.maskNode = t.maskNode),
      (this.positionNode = t.positionNode),
      (this.geometryNode = t.geometryNode),
      (this.depthNode = t.depthNode),
      (this.receivedShadowPositionNode = t.receivedShadowPositionNode),
      (this.castShadowPositionNode = t.castShadowPositionNode),
      (this.receivedShadowNode = t.receivedShadowNode),
      (this.castShadowNode = t.castShadowNode),
      (this.outputNode = t.outputNode),
      (this.mrtNode = t.mrtNode),
      (this.fragmentNode = t.fragmentNode),
      (this.vertexNode = t.vertexNode),
      super.copy(t)
    );
  }
};
class Sg extends ro {
  static get type() {
    return 'EquirectUVNode';
  }
  constructor(t = op) {
    (super('vec2'), (this.dirNode = t));
  }
  setup() {
    const t = this.dirNode,
      e = t.z
        .atan(t.x)
        .mul(1 / (2 * Math.PI))
        .add(0.5),
      n = t.y
        .clamp(-1, 1)
        .asin()
        .mul(1 / Math.PI)
        .add(0.5);
    return ol(e, n);
  }
}
const Tg = Xo(Sg).setParameterLength(0, 1);
var Mg = class extends Qs {
  constructor(t = 1, e = {}) {
    (super(t, e), (this.isCubeRenderTarget = !0));
  }
  fromEquirectangularTexture(t, e) {
    const n = e.minFilter,
      i = e.generateMipmaps;
    ((e.generateMipmaps = !0),
      (this.texture.type = e.type),
      (this.texture.colorSpace = e.colorSpace),
      (this.texture.generateMipmaps = e.generateMipmaps),
      (this.texture.minFilter = e.minFilter),
      (this.texture.magFilter = e.magFilter));
    const r = new Fs(5, 5, 5),
      s = Tg(op),
      a = new bg();
    ((a.colorNode = fd(e, s, 0)), (a.side = 1), (a.blending = 0));
    const o = new zs(r, a),
      l = new ta();
    (l.add(o), e.minFilter === Dt && (e.minFilter = It));
    const c = new Js(1, 10, this),
      u = t.getMRT();
    return (
      t.setMRT(null),
      c.update(t, l),
      t.setMRT(u),
      (e.minFilter = n),
      (e.currentGenerateMipmaps = i),
      o.geometry.dispose(),
      o.material.dispose(),
      this
    );
  }
};
const wg = new WeakMap();
class Ng extends ro {
  static get type() {
    return 'CubeMapNode';
  }
  constructor(t) {
    (super('vec3'), (this.envNode = t), (this._cubeTexture = null), (this._cubeTextureNode = Op(null)));
    const e = new Ks();
    ((e.isRenderTargetTexture = !0), (this._defaultTexture = e), (this.updateBeforeType = qa.RENDER));
  }
  updateBefore(t) {
    const { renderer: e, material: n } = t,
      i = this.envNode;
    if (i.isTextureNode || i.isMaterialReferenceNode) {
      const t = i.isTextureNode ? i.value : n[i.property];
      if (t && t.isTexture) {
        const n = t.mapping;
        if (303 === n || 304 === n) {
          if (wg.has(t)) {
            const e = wg.get(t);
            (Cg(e, t.mapping), (this._cubeTexture = e));
          } else {
            const n = t.image;
            if (
              (function (t) {
                return null != t && t.height > 0;
              })(n)
            ) {
              const i = new Mg(n.height);
              (i.fromEquirectangularTexture(e, t),
                Cg(i.texture, t.mapping),
                (this._cubeTexture = i.texture),
                wg.set(t, i.texture),
                t.addEventListener('dispose', Ag));
            } else this._cubeTexture = this._defaultTexture;
          }
          this._cubeTextureNode.value = this._cubeTexture;
        } else this._cubeTextureNode = this.envNode;
      }
    }
  }
  setup(t) {
    return (this.updateBefore(t), this._cubeTextureNode);
  }
}
function Ag(t) {
  const e = t.target;
  e.removeEventListener('dispose', Ag);
  const n = wg.get(e);
  void 0 !== n && (wg.delete(e), n.dispose());
}
function Cg(t, e) {
  303 === e ? (t.mapping = yt) : 304 === e && (t.mapping = 302);
}
const Eg = Xo(Ng).setParameterLength(1);
class Pg extends Lf {
  static get type() {
    return 'BasicEnvironmentNode';
  }
  constructor(t = null) {
    (super(), (this.envNode = t));
  }
  setup(t) {
    t.context.environment = Eg(this.envNode);
  }
}
class Ig extends Lf {
  static get type() {
    return 'BasicLightMapNode';
  }
  constructor(t = null) {
    (super(), (this.lightMapNode = t));
  }
  setup(t) {
    const e = il(1 / Math.PI);
    t.context.irradianceLightMap = this.lightMapNode.mul(e);
  }
}
class Rg {
  start(t) {
    (t.lightsNode.setupLights(t, t.lightsNode.getLightNodes(t)), this.indirect(t));
  }
  finish() {}
  direct() {}
  directRectArea() {}
  indirect() {}
  ambientOcclusion() {}
}
class Lg extends Rg {
  constructor() {
    super();
  }
  indirect({ context: t }) {
    const e = t.ambientOcclusion,
      n = t.reflectedLight,
      i = t.irradianceLightMap;
    (n.indirectDiffuse.assign(fl(0)),
      i ? n.indirectDiffuse.addAssign(i) : n.indirectDiffuse.addAssign(fl(1, 1, 1, 0)),
      n.indirectDiffuse.mulAssign(e),
      n.indirectDiffuse.mulAssign(Rl.rgb));
  }
  finish(t) {
    const { material: e, context: n } = t,
      i = n.outgoingLight,
      r = t.context.environment;
    if (r)
      switch (e.combine) {
        case 0:
          i.rgb.assign($u(i.rgb, i.rgb.mul(r.rgb), Tm.mul(Mm)));
          break;
        case 1:
          i.rgb.assign($u(i.rgb, r.rgb, Tm.mul(Mm)));
          break;
        case 2:
          i.rgb.addAssign(r.rgb.mul(Tm.mul(Mm)));
          break;
        default:
          console.warn('THREE.BasicLightingModel: Unsupported .combine value:', e.combine);
      }
  }
}
const Dg = new Qr();
var Og = class extends bg {
  static get type() {
    return 'MeshBasicNodeMaterial';
  }
  constructor(t) {
    (super(), (this.isMeshBasicNodeMaterial = !0), (this.lights = !0), this.setDefaultValues(Dg), this.setValues(t));
  }
  setupNormal() {
    return gp;
  }
  setupEnvironment(t) {
    const e = super.setupEnvironment(t);
    return e ? new Pg(e) : null;
  }
  setupLightMap(t) {
    let e = null;
    return (t.material.lightMap && (e = new Ig(Zm)), e);
  }
  setupOutgoingLight() {
    return Rl.rgb;
  }
  setupLightingModel() {
    return new Lg();
  }
};
const Ug = Zo(({ f0: t, f90: e, dotVH: n }) => {
    const i = n.mul(-5.55473).sub(6.98316).mul(n).exp2();
    return t.mul(i.oneMinus()).add(e.mul(i));
  }),
  zg = Zo((t) => t.diffuseColor.mul(1 / Math.PI)),
  Vg = Zo(({ alpha: t, dotNL: e, dotNV: n }) => {
    const i = t.pow2(),
      r = e.mul(i.add(i.oneMinus().mul(n.pow2())).sqrt()),
      s = n.mul(i.add(i.oneMinus().mul(e.pow2())).sqrt());
    return wc(0.5, r.add(s).max(Zc));
  }).setLayout({
    name: 'V_GGX_SmithCorrelated',
    type: 'float',
    inputs: [
      { name: 'alpha', type: 'float' },
      { name: 'dotNL', type: 'float' },
      { name: 'dotNV', type: 'float' },
    ],
  }),
  Fg = Zo(({ alphaT: t, alphaB: e, dotTV: n, dotBV: i, dotTL: r, dotBL: s, dotNV: a, dotNL: o }) => {
    const l = o.mul(hl(t.mul(n), e.mul(i), a).length()),
      c = a.mul(hl(t.mul(r), e.mul(s), o).length());
    return wc(0.5, l.add(c)).saturate();
  }).setLayout({
    name: 'V_GGX_SmithCorrelated_Anisotropic',
    type: 'float',
    inputs: [
      { name: 'alphaT', type: 'float', qualifier: 'in' },
      { name: 'alphaB', type: 'float', qualifier: 'in' },
      { name: 'dotTV', type: 'float', qualifier: 'in' },
      { name: 'dotBV', type: 'float', qualifier: 'in' },
      { name: 'dotTL', type: 'float', qualifier: 'in' },
      { name: 'dotBL', type: 'float', qualifier: 'in' },
      { name: 'dotNV', type: 'float', qualifier: 'in' },
      { name: 'dotNL', type: 'float', qualifier: 'in' },
    ],
  }),
  kg = Zo(({ alpha: t, dotNH: e }) => {
    const n = t.pow2(),
      i = e.pow2().mul(n.oneMinus()).oneMinus();
    return n.div(i.pow2()).mul(1 / Math.PI);
  }).setLayout({
    name: 'D_GGX',
    type: 'float',
    inputs: [
      { name: 'alpha', type: 'float' },
      { name: 'dotNH', type: 'float' },
    ],
  }),
  Bg = il(1 / Math.PI),
  Hg = Zo(({ alphaT: t, alphaB: e, dotNH: n, dotTH: i, dotBH: r }) => {
    const s = t.mul(e),
      a = hl(e.mul(i), t.mul(r), s.mul(n)),
      o = a.dot(a),
      l = s.div(o);
    return Bg.mul(s.mul(l.pow2()));
  }).setLayout({
    name: 'D_GGX_Anisotropic',
    type: 'float',
    inputs: [
      { name: 'alphaT', type: 'float', qualifier: 'in' },
      { name: 'alphaB', type: 'float', qualifier: 'in' },
      { name: 'dotNH', type: 'float', qualifier: 'in' },
      { name: 'dotTH', type: 'float', qualifier: 'in' },
      { name: 'dotBH', type: 'float', qualifier: 'in' },
    ],
  }),
  Gg = Zo((t) => {
    const { lightDirection: e, f0: n, f90: i, roughness: r, f: s, USE_IRIDESCENCE: a, USE_ANISOTROPY: o } = t,
      l = t.normalView || yp,
      c = r.pow2(),
      u = e.add(cp).normalize(),
      h = l.dot(e).clamp(),
      d = l.dot(cp).clamp(),
      p = l.dot(u).clamp(),
      m = cp.dot(u).clamp();
    let f,
      g,
      v = Ug({ f0: n, f90: i, dotVH: m });
    if ((Bo(a) && (v = kl.mix(v, s)), Bo(o))) {
      const t = jl.dot(e),
        n = jl.dot(cp),
        i = jl.dot(u),
        r = ql.dot(e),
        s = ql.dot(cp),
        a = ql.dot(u);
      ((f = Fg({ alphaT: Gl, alphaB: c, dotTV: n, dotBV: s, dotTL: t, dotBL: r, dotNV: d, dotNL: h })),
        (g = Hg({ alphaT: Gl, alphaB: c, dotNH: p, dotTH: i, dotBH: a })));
    } else ((f = Vg({ alpha: c, dotNL: h, dotNV: d })), (g = kg({ alpha: c, dotNH: p })));
    return v.mul(f).mul(g);
  }),
  Wg = Zo(({ roughness: t, dotNV: e }) => {
    const n = fl(-1, -0.0275, -0.572, 0.022),
      i = fl(1, 0.0425, 1.04, -0.04),
      r = t.mul(n).add(i),
      s = r.x.mul(r.x).min(e.mul(-9.28).exp2()).mul(r.x).add(r.y);
    return ol(-1.04, 1.04).mul(s).add(r.zw);
  }).setLayout({
    name: 'DFGApprox',
    type: 'vec2',
    inputs: [
      { name: 'roughness', type: 'float' },
      { name: 'dotNV', type: 'vec3' },
    ],
  }),
  jg = Zo((t) => {
    const { dotNV: e, specularColor: n, specularF90: i, roughness: r } = t,
      s = Wg({ dotNV: e, roughness: r });
    return n.mul(s.x).add(i.mul(s.y));
  }),
  qg = Zo(({ f: t, f90: e, dotVH: n }) => {
    const i = n.oneMinus().saturate(),
      r = i.mul(i),
      s = i.mul(r, r).clamp(0, 0.9999);
    return t.sub(hl(e).mul(s)).div(s.oneMinus());
  }).setLayout({
    name: 'Schlick_to_F0',
    type: 'vec3',
    inputs: [
      { name: 'f', type: 'vec3' },
      { name: 'f90', type: 'float' },
      { name: 'dotVH', type: 'float' },
    ],
  }),
  Xg = Zo(({ roughness: t, dotNH: e }) => {
    const n = t.pow2(),
      i = il(1).div(n),
      r = e.pow2().oneMinus().max(0.0078125);
    return il(2)
      .add(i)
      .mul(r.pow(i.mul(0.5)))
      .div(2 * Math.PI);
  }).setLayout({
    name: 'D_Charlie',
    type: 'float',
    inputs: [
      { name: 'roughness', type: 'float' },
      { name: 'dotNH', type: 'float' },
    ],
  }),
  Yg = Zo(({ dotNV: t, dotNL: e }) => il(1).div(il(4).mul(e.add(t).sub(e.mul(t))))).setLayout({
    name: 'V_Neubelt',
    type: 'float',
    inputs: [
      { name: 'dotNV', type: 'float' },
      { name: 'dotNL', type: 'float' },
    ],
  }),
  $g = Zo(({ lightDirection: t }) => {
    const e = t.add(cp).normalize(),
      n = yp.dot(t).clamp(),
      i = yp.dot(cp).clamp(),
      r = yp.dot(e).clamp(),
      s = Xg({ roughness: Fl, dotNH: r }),
      a = Yg({ dotNV: i, dotNL: n });
    return Vl.mul(s).mul(a);
  }),
  Zg = Zo(({ N: t, V: e, roughness: n }) => {
    const i = t.dot(e).saturate(),
      r = ol(n, i.oneMinus().sqrt());
    return (r.assign(r.mul(0.984375).add(0.0078125)), r);
  }).setLayout({
    name: 'LTC_Uv',
    type: 'vec2',
    inputs: [
      { name: 'N', type: 'vec3' },
      { name: 'V', type: 'vec3' },
      { name: 'roughness', type: 'float' },
    ],
  }),
  Jg = Zo(({ f: t }) => {
    const e = t.length();
    return Ou(e.mul(e).add(t.z).div(e.add(1)), 0);
  }).setLayout({ name: 'LTC_ClippedSphereFormFactor', type: 'float', inputs: [{ name: 'f', type: 'vec3' }] }),
  Kg = Zo(({ v1: t, v2: e }) => {
    const n = t.dot(e),
      i = n.abs().toVar(),
      r = i.mul(0.0145206).add(0.4965155).mul(i).add(0.8543985).toVar(),
      s = i.add(4.1616724).mul(i).add(3.417594).toVar(),
      a = r.div(s),
      o = n.greaterThan(0).select(a, Ou(n.mul(n).oneMinus(), 1e-7).inverseSqrt().mul(0.5).sub(a));
    return t.cross(e).mul(o);
  }).setLayout({
    name: 'LTC_EdgeVectorFormFactor',
    type: 'vec3',
    inputs: [
      { name: 'v1', type: 'vec3' },
      { name: 'v2', type: 'vec3' },
    ],
  }),
  Qg = Zo(({ N: t, V: e, P: n, mInv: i, p0: r, p1: s, p2: a, p3: o }) => {
    const l = s.sub(r).toVar(),
      c = o.sub(r).toVar(),
      u = l.cross(c),
      h = hl().toVar();
    return (
      Qo(u.dot(n.sub(r)).greaterThanEqual(0), () => {
        const l = e.sub(t.mul(e.dot(t))).normalize(),
          c = t.cross(l).negate(),
          u = i.mul(_l(l, c, t).transpose()).toVar(),
          d = u.mul(r.sub(n)).normalize().toVar(),
          p = u.mul(s.sub(n)).normalize().toVar(),
          m = u.mul(a.sub(n)).normalize().toVar(),
          f = u.mul(o.sub(n)).normalize().toVar(),
          g = hl(0).toVar();
        (g.addAssign(Kg({ v1: d, v2: p })),
          g.addAssign(Kg({ v1: p, v2: m })),
          g.addAssign(Kg({ v1: m, v2: f })),
          g.addAssign(Kg({ v1: f, v2: d })),
          h.assign(hl(Jg({ f: g }))));
      }),
      h
    );
  }).setLayout({
    name: 'LTC_Evaluate',
    type: 'vec3',
    inputs: [
      { name: 'N', type: 'vec3' },
      { name: 'V', type: 'vec3' },
      { name: 'P', type: 'vec3' },
      { name: 'mInv', type: 'mat3' },
      { name: 'p0', type: 'vec3' },
      { name: 'p1', type: 'vec3' },
      { name: 'p2', type: 'vec3' },
      { name: 'p3', type: 'vec3' },
    ],
  }),
  tv = Zo(({ P: t, p0: e, p1: n, p2: i, p3: r }) => {
    const s = n.sub(e).toVar(),
      a = r.sub(e).toVar(),
      o = s.cross(a),
      l = hl().toVar();
    return (
      Qo(o.dot(t.sub(e)).greaterThanEqual(0), () => {
        const s = e.sub(t).normalize().toVar(),
          a = n.sub(t).normalize().toVar(),
          o = i.sub(t).normalize().toVar(),
          c = r.sub(t).normalize().toVar(),
          u = hl(0).toVar();
        (u.addAssign(Kg({ v1: s, v2: a })),
          u.addAssign(Kg({ v1: a, v2: o })),
          u.addAssign(Kg({ v1: o, v2: c })),
          u.addAssign(Kg({ v1: c, v2: s })),
          l.assign(hl(Jg({ f: u.abs() }))));
      }),
      l
    );
  }).setLayout({
    name: 'LTC_Evaluate',
    type: 'vec3',
    inputs: [
      { name: 'P', type: 'vec3' },
      { name: 'p0', type: 'vec3' },
      { name: 'p1', type: 'vec3' },
      { name: 'p2', type: 'vec3' },
      { name: 'p3', type: 'vec3' },
    ],
  }),
  ev = 1 / 6,
  nv = (t) => Mc(ev, Mc(t, Mc(t, t.negate().add(3)).sub(3)).add(1)),
  iv = (t) => Mc(ev, Mc(t, Mc(t, Mc(3, t).sub(6))).add(4)),
  rv = (t) => Mc(ev, Mc(t, Mc(t, Mc(-3, t).add(3)).add(3)).add(1)),
  sv = (t) => Mc(ev, Hu(t, 3)),
  av = (t) => nv(t).add(iv(t)),
  ov = (t) => rv(t).add(sv(t)),
  lv = (t) => Sc(-1, iv(t).div(nv(t).add(iv(t)))),
  cv = (t) => Sc(1, sv(t).div(rv(t).add(sv(t)))),
  uv = (t, e, n) => {
    const i = t.uvNode,
      r = Mc(i, e.zw).add(0.5),
      s = uu(r),
      a = pu(r),
      o = av(a.x),
      l = ov(a.x),
      c = lv(a.x),
      u = cv(a.x),
      h = lv(a.y),
      d = cv(a.y),
      p = ol(s.x.add(c), s.y.add(h)).sub(0.5).mul(e.xy),
      m = ol(s.x.add(u), s.y.add(h)).sub(0.5).mul(e.xy),
      f = ol(s.x.add(c), s.y.add(d)).sub(0.5).mul(e.xy),
      g = ol(s.x.add(u), s.y.add(d)).sub(0.5).mul(e.xy),
      v = av(a.y).mul(Sc(o.mul(t.sample(p).level(n)), l.mul(t.sample(m).level(n)))),
      y = ov(a.y).mul(Sc(o.mul(t.sample(f).level(n)), l.mul(t.sample(g).level(n))));
    return v.add(y);
  },
  hv = Zo(([t, e = il(3)]) => {
    const n = ol(t.size(rl(e))),
      i = ol(t.size(rl(e.add(1)))),
      r = wc(1, n),
      s = wc(1, i),
      a = uv(t, fl(r, n), uu(e)),
      o = uv(t, fl(s, i), hu(e));
    return pu(e).mix(a, o);
  }),
  dv = Zo(([t, e, n, i, r]) => {
    const s = hl(Ku(e.negate(), du(t), wc(1, i))),
      a = hl(Su(r[0].xyz), Su(r[1].xyz), Su(r[2].xyz));
    return du(s).mul(n.mul(a));
  }).setLayout({
    name: 'getVolumeTransmissionRay',
    type: 'vec3',
    inputs: [
      { name: 'n', type: 'vec3' },
      { name: 'v', type: 'vec3' },
      { name: 'thickness', type: 'float' },
      { name: 'ior', type: 'float' },
      { name: 'modelMatrix', type: 'mat4' },
    ],
  }),
  pv = Zo(([t, e]) => t.mul(Zu(e.mul(2).sub(2), 0, 1))).setLayout({
    name: 'applyIorToRoughness',
    type: 'float',
    inputs: [
      { name: 'roughness', type: 'float' },
      { name: 'ior', type: 'float' },
    ],
  }),
  mv = tg(),
  fv = tg(),
  gv = Zo(([t, e, n], { material: i }) => {
    const r = (1 === i.side ? mv : fv).sample(t),
      s = ou(Hf.x).mul(pv(e, n));
    return hv(r, s);
  }),
  vv = Zo(
    ([t, e, n]) => (
      Qo(n.notEqual(0), () => {
        const i = au(e).negate().div(n);
        return ru(i.negate().mul(t));
      }),
      hl(1)
    )
  ).setLayout({
    name: 'volumeAttenuation',
    type: 'vec3',
    inputs: [
      { name: 'transmissionDistance', type: 'float' },
      { name: 'attenuationColor', type: 'vec3' },
      { name: 'attenuationDistance', type: 'float' },
    ],
  }),
  yv = Zo(([t, e, n, i, r, s, a, o, l, c, u, h, d, p, m]) => {
    let f, g;
    if (m) {
      ((f = fl().toVar()), (g = hl().toVar()));
      const r = u.sub(1).mul(m.mul(0.025)),
        s = hl(u.sub(r), u, u.add(r));
      (Mf({ start: 0, end: 3 }, ({ i: r }) => {
        const u = s.element(r),
          m = dv(t, e, h, u, o),
          v = a.add(m),
          y = c.mul(l.mul(fl(v, 1))),
          x = ol(y.xy.div(y.w)).toVar();
        (x.addAssign(1), x.divAssign(2), x.assign(ol(x.x, x.y.oneMinus())));
        const _ = gv(x, n, u);
        (f.element(r).assign(_.element(r)),
          f.a.addAssign(_.a),
          g.element(r).assign(i.element(r).mul(vv(Su(m), d, p).element(r))));
      }),
        f.a.divAssign(3));
    } else {
      const r = dv(t, e, h, u, o),
        s = a.add(r),
        m = c.mul(l.mul(fl(s, 1))),
        v = ol(m.xy.div(m.w)).toVar();
      (v.addAssign(1),
        v.divAssign(2),
        v.assign(ol(v.x, v.y.oneMinus())),
        (f = gv(v, n, u)),
        (g = i.mul(vv(Su(r), d, p))));
    }
    const v = g.rgb.mul(f.rgb),
      y = t.dot(e).clamp(),
      x = hl(jg({ dotNV: y, specularColor: r, specularF90: s, roughness: n })),
      _ = g.r.add(g.g, g.b).div(3);
    return fl(x.oneMinus().mul(v), f.a.oneMinus().mul(_).oneMinus());
  }),
  xv = _l(3.2404542, -0.969266, 0.0556434, -1.5371385, 1.8760108, -0.2040259, -0.4985314, 0.041556, 1.0572252),
  _v = (t, e) => t.sub(e).div(t.add(e)).pow2(),
  bv = Zo(({ outsideIOR: t, eta2: e, cosTheta1: n, thinFilmThickness: i, baseF0: r }) => {
    const s = $u(t, e, Qu(0, 0.03, i)),
      a = t.div(s).pow2().mul(n.pow2().oneMinus()).oneMinus();
    Qo(a.lessThan(0), () => hl(1));
    const o = a.sqrt(),
      l = _v(s, t),
      c = Ug({ f0: l, f90: 1, dotVH: n }),
      u = c.oneMinus(),
      h = s.lessThan(t).select(Math.PI, 0),
      d = il(Math.PI).sub(h),
      p = ((t) => {
        const e = t.sqrt();
        return hl(1).add(e).div(hl(1).sub(e));
      })(r.clamp(0, 0.9999)),
      m = _v(p, s.toVec3()),
      f = Ug({ f0: m, f90: 1, dotVH: o }),
      g = hl(
        p.x.lessThan(s).select(Math.PI, 0),
        p.y.lessThan(s).select(Math.PI, 0),
        p.z.lessThan(s).select(Math.PI, 0)
      ),
      v = s.mul(i, o, 2),
      y = hl(d).add(g),
      x = c.mul(f).clamp(1e-5, 0.9999),
      _ = x.sqrt(),
      b = u.pow2().mul(f).div(hl(1).sub(x)),
      S = c.add(b).toVar(),
      T = b.sub(u).toVar();
    return (
      Mf({ start: 1, end: 2, condition: '<=', name: 'm' }, ({ m: t }) => {
        T.mulAssign(_);
        const e = ((t, e) => {
          const n = t.mul(2 * Math.PI * 1e-9),
            i = hl(54856e-17, 44201e-17, 52481e-17),
            r = hl(1681e3, 1795300, 2208400),
            s = hl(43278e5, 93046e5, 66121e5),
            a = il(9747e-17 * Math.sqrt(2 * Math.PI * 45282e5))
              .mul(n.mul(2239900).add(e.x).cos())
              .mul(n.pow2().mul(-45282e5).exp());
          let o = i
            .mul(s.mul(2 * Math.PI).sqrt())
            .mul(r.mul(n).add(e).cos())
            .mul(n.pow2().negate().mul(s).exp());
          return ((o = hl(o.x.add(a), o.y, o.z).div(1.0685e-7)), xv.mul(o));
        })(il(t).mul(v), il(t).mul(y)).mul(2);
        S.addAssign(T.mul(e));
      }),
      S.max(hl(0))
    );
  }).setLayout({
    name: 'evalIridescence',
    type: 'vec3',
    inputs: [
      { name: 'outsideIOR', type: 'float' },
      { name: 'eta2', type: 'float' },
      { name: 'cosTheta1', type: 'float' },
      { name: 'thinFilmThickness', type: 'float' },
      { name: 'baseF0', type: 'vec3' },
    ],
  }),
  Sv = Zo(({ normal: t, viewDir: e, roughness: n }) => {
    const i = t.dot(e).saturate(),
      r = n.pow2(),
      s = lh(
        n.lessThan(0.25),
        il(-339.2).mul(r).add(il(161.4).mul(n)).sub(25.9),
        il(-8.48).mul(r).add(il(14.3).mul(n)).sub(9.95)
      ),
      a = lh(
        n.lessThan(0.25),
        il(44).mul(r).sub(il(23.7).mul(n)).add(3.26),
        il(1.97).mul(r).sub(il(3.27).mul(n)).add(0.72)
      );
    return lh(n.lessThan(0.25), 0, il(0.1).mul(n).sub(0.025))
      .add(s.mul(i).add(a).exp())
      .mul(1 / Math.PI)
      .saturate();
  }),
  Tv = hl(0.04),
  Mv = il(1);
class wv extends Rg {
  constructor(t = !1, e = !1, n = !1, i = !1, r = !1, s = !1) {
    (super(),
      (this.clearcoat = t),
      (this.sheen = e),
      (this.iridescence = n),
      (this.anisotropy = i),
      (this.transmission = r),
      (this.dispersion = s),
      (this.clearcoatRadiance = null),
      (this.clearcoatSpecularDirect = null),
      (this.clearcoatSpecularIndirect = null),
      (this.sheenSpecularDirect = null),
      (this.sheenSpecularIndirect = null),
      (this.iridescenceFresnel = null),
      (this.iridescenceF0 = null));
  }
  start(t) {
    if (
      (!0 === this.clearcoat &&
        ((this.clearcoatRadiance = hl().toVar('clearcoatRadiance')),
        (this.clearcoatSpecularDirect = hl().toVar('clearcoatSpecularDirect')),
        (this.clearcoatSpecularIndirect = hl().toVar('clearcoatSpecularIndirect'))),
      !0 === this.sheen &&
        ((this.sheenSpecularDirect = hl().toVar('sheenSpecularDirect')),
        (this.sheenSpecularIndirect = hl().toVar('sheenSpecularIndirect'))),
      !0 === this.iridescence)
    ) {
      const t = yp.dot(cp).clamp();
      ((this.iridescenceFresnel = bv({ outsideIOR: il(1), eta2: Bl, cosTheta1: t, thinFilmThickness: Hl, baseF0: Xl })),
        (this.iridescenceF0 = qg({ f: this.iridescenceFresnel, f90: 1, dotVH: t })));
    }
    if (!0 === this.transmission) {
      const e = ap,
        n = Od.sub(ap).normalize(),
        i = xp,
        r = t.context;
      ((r.backdrop = yv(i, n, Dl, Rl, Xl, Yl, e, qd, Rd, Pd, tc, nc, rc, ic, this.dispersion ? sc : null)),
        (r.backdropAlpha = ec),
        Rl.a.mulAssign($u(1, r.backdrop.a, ec)));
    }
    super.start(t);
  }
  computeMultiscattering(t, e, n) {
    const i = yp.dot(cp).clamp(),
      r = Wg({ roughness: Dl, dotNV: i }),
      s = (this.iridescenceF0 ? kl.mix(Xl, this.iridescenceF0) : Xl).mul(r.x).add(n.mul(r.y)),
      a = r.x.add(r.y).oneMinus(),
      o = Xl.add(Xl.oneMinus().mul(0.047619)),
      l = s.mul(o).div(a.mul(o).oneMinus());
    (t.addAssign(s), e.addAssign(l.mul(a)));
  }
  direct({ lightDirection: t, lightColor: e, reflectedLight: n }) {
    const i = yp.dot(t).clamp().mul(e);
    if (
      (!0 === this.sheen && this.sheenSpecularDirect.addAssign(i.mul($g({ lightDirection: t }))), !0 === this.clearcoat)
    ) {
      const n = _p.dot(t).clamp().mul(e);
      this.clearcoatSpecularDirect.addAssign(
        n.mul(Gg({ lightDirection: t, f0: Tv, f90: Mv, roughness: zl, normalView: _p }))
      );
    }
    (n.directDiffuse.addAssign(i.mul(zg({ diffuseColor: Rl.rgb }))),
      n.directSpecular.addAssign(
        i.mul(
          Gg({
            lightDirection: t,
            f0: Xl,
            f90: 1,
            roughness: Dl,
            iridescence: this.iridescence,
            f: this.iridescenceFresnel,
            USE_IRIDESCENCE: this.iridescence,
            USE_ANISOTROPY: this.anisotropy,
          })
        )
      ));
  }
  directRectArea({
    lightColor: t,
    lightPosition: e,
    halfWidth: n,
    halfHeight: i,
    reflectedLight: r,
    ltc_1: s,
    ltc_2: a,
  }) {
    const o = e.add(n).sub(i),
      l = e.sub(n).sub(i),
      c = e.sub(n).add(i),
      u = e.add(n).add(i),
      h = yp,
      d = cp,
      p = lp.toVar(),
      m = Zg({ N: h, V: d, roughness: Dl }),
      f = s.sample(m).toVar(),
      g = a.sample(m).toVar(),
      v = _l(hl(f.x, 0, f.y), hl(0, 1, 0), hl(f.z, 0, f.w)).toVar(),
      y = Xl.mul(g.x).add(Xl.oneMinus().mul(g.y)).toVar();
    (r.directSpecular.addAssign(t.mul(y).mul(Qg({ N: h, V: d, P: p, mInv: v, p0: o, p1: l, p2: c, p3: u }))),
      r.directDiffuse.addAssign(
        t.mul(Rl).mul(Qg({ N: h, V: d, P: p, mInv: _l(1, 0, 0, 0, 1, 0, 0, 0, 1), p0: o, p1: l, p2: c, p3: u }))
      ));
  }
  indirect(t) {
    (this.indirectDiffuse(t), this.indirectSpecular(t), this.ambientOcclusion(t));
  }
  indirectDiffuse(t) {
    const { irradiance: e, reflectedLight: n } = t.context;
    n.indirectDiffuse.addAssign(e.mul(zg({ diffuseColor: Rl })));
  }
  indirectSpecular(t) {
    const { radiance: e, iblIrradiance: n, reflectedLight: i } = t.context;
    if (
      (!0 === this.sheen &&
        this.sheenSpecularIndirect.addAssign(n.mul(Vl, Sv({ normal: yp, viewDir: cp, roughness: Fl }))),
      !0 === this.clearcoat)
    ) {
      const t = _p.dot(cp).clamp(),
        e = jg({ dotNV: t, specularColor: Tv, specularF90: Mv, roughness: zl });
      this.clearcoatSpecularIndirect.addAssign(this.clearcoatRadiance.mul(e));
    }
    const r = hl().toVar('singleScattering'),
      s = hl().toVar('multiScattering'),
      a = n.mul(1 / Math.PI);
    this.computeMultiscattering(r, s, Yl);
    const o = r.add(s),
      l = Rl.mul(o.r.max(o.g).max(o.b).oneMinus());
    (i.indirectSpecular.addAssign(e.mul(r)),
      i.indirectSpecular.addAssign(s.mul(a)),
      i.indirectDiffuse.addAssign(l.mul(a)));
  }
  ambientOcclusion(t) {
    const { ambientOcclusion: e, reflectedLight: n } = t.context,
      i = yp.dot(cp).clamp().add(e),
      r = Dl.mul(-16).oneMinus().negate().exp2(),
      s = e.sub(i.pow(r).oneMinus()).clamp();
    (!0 === this.clearcoat && this.clearcoatSpecularIndirect.mulAssign(e),
      !0 === this.sheen && this.sheenSpecularIndirect.mulAssign(e),
      n.indirectDiffuse.mulAssign(e),
      n.indirectSpecular.mulAssign(s));
  }
  finish({ context: t }) {
    const { outgoingLight: e } = t;
    if (!0 === this.clearcoat) {
      const t = _p.dot(cp).clamp(),
        n = Ug({ dotVH: t, f0: Tv, f90: Mv }),
        i = e.mul(Ul.mul(n).oneMinus()).add(this.clearcoatSpecularDirect.add(this.clearcoatSpecularIndirect).mul(Ul));
      e.assign(i);
    }
    if (!0 === this.sheen) {
      const t = Vl.r.max(Vl.g).max(Vl.b).mul(0.157).oneMinus(),
        n = e.mul(t).add(this.sheenSpecularDirect, this.sheenSpecularIndirect);
      e.assign(n);
    }
  }
}
const Nv = new la(),
  Av = new Jn(),
  Cv = new Jn(),
  Ev = new Jn(),
  Pv = new ir(),
  Iv = new Jn(0, 0, -1),
  Rv = new Ni(),
  Lv = new Jn(),
  Dv = new Jn(),
  Ov = new Ni(),
  Uv = new n(),
  zv = new Ai(),
  Vv = Bf.flipX();
zv.depthTexture = new ua(1, 1);
let Fv = !1;
class kv extends pd {
  static get type() {
    return 'ReflectorNode';
  }
  constructor(t = {}) {
    (super(t.defaultTexture || zv.texture, Vv),
      (this._reflectorBaseNode = t.reflector || new Bv(this, t)),
      (this._depthNode = null),
      this.setUpdateMatrix(!1));
  }
  get reflector() {
    return this._reflectorBaseNode;
  }
  get target() {
    return this._reflectorBaseNode.target;
  }
  getDepthNode() {
    if (null === this._depthNode) {
      if (!0 !== this._reflectorBaseNode.depth)
        throw new Error(
          'THREE.ReflectorNode: Depth node can only be requested when the reflector is created with { depth: true }. '
        );
      this._depthNode = Wo(new kv({ defaultTexture: zv.depthTexture, reflector: this._reflectorBaseNode }));
    }
    return this._depthNode;
  }
  setup(t) {
    return (t.object.isQuadMesh || this._reflectorBaseNode.build(t), super.setup(t));
  }
  clone() {
    const t = new this.constructor(this.reflectorNode);
    return ((t._reflectorBaseNode = this._reflectorBaseNode), t);
  }
  dispose() {
    (super.dispose(), this._reflectorBaseNode.dispose());
  }
}
class Bv extends eo {
  static get type() {
    return 'ReflectorBaseNode';
  }
  constructor(t, e = {}) {
    super();
    const { target: n = new Pr(), resolution: i = 1, generateMipmaps: r = !1, bounces: s = !0, depth: a = !1 } = e;
    ((this.textureNode = t),
      (this.target = n),
      (this.resolution = i),
      (this.generateMipmaps = r),
      (this.bounces = s),
      (this.depth = a),
      (this.updateBeforeType = s ? qa.RENDER : qa.FRAME),
      (this.virtualCameras = new WeakMap()),
      (this.renderTargets = new Map()),
      (this.forceUpdate = !1),
      (this.hasOutput = !1));
  }
  _updateResolution(t, e) {
    const n = this.resolution;
    (e.getDrawingBufferSize(Uv), t.setSize(Math.round(Uv.width * n), Math.round(Uv.height * n)));
  }
  setup(t) {
    return (this._updateResolution(zv, t.renderer), super.setup(t));
  }
  dispose() {
    super.dispose();
    for (const t of this.renderTargets.values()) t.dispose();
  }
  getVirtualCamera(t) {
    let e = this.virtualCameras.get(t);
    return (void 0 === e && ((e = t.clone()), this.virtualCameras.set(t, e)), e);
  }
  getRenderTarget(t) {
    let e = this.renderTargets.get(t);
    return (
      void 0 === e &&
        ((e = new Ai(0, 0, { type: Gt })),
        !0 === this.generateMipmaps && ((e.texture.minFilter = 1008), (e.texture.generateMipmaps = !0)),
        !0 === this.depth && (e.depthTexture = new ua()),
        this.renderTargets.set(t, e)),
      e
    );
  }
  updateBefore(t) {
    if (!1 === this.bounces && Fv) return !1;
    Fv = !0;
    const { scene: e, camera: n, renderer: i, material: r } = t,
      { target: s } = this,
      a = this.getVirtualCamera(n),
      o = this.getRenderTarget(a);
    (i.getDrawingBufferSize(Uv),
      this._updateResolution(o, i),
      Cv.setFromMatrixPosition(s.matrixWorld),
      Ev.setFromMatrixPosition(n.matrixWorld),
      Pv.extractRotation(s.matrixWorld),
      Av.set(0, 0, 1),
      Av.applyMatrix4(Pv),
      Lv.subVectors(Cv, Ev));
    let l = !1;
    if (!0 === Lv.dot(Av) > 0 && !1 === this.forceUpdate) {
      if (!1 === this.hasOutput) return void (Fv = !1);
      l = !0;
    }
    (Lv.reflect(Av).negate(),
      Lv.add(Cv),
      Pv.extractRotation(n.matrixWorld),
      Iv.set(0, 0, -1),
      Iv.applyMatrix4(Pv),
      Iv.add(Ev),
      Dv.subVectors(Cv, Iv),
      Dv.reflect(Av).negate(),
      Dv.add(Cv),
      (a.coordinateSystem = n.coordinateSystem),
      a.position.copy(Lv),
      a.up.set(0, 1, 0),
      a.up.applyMatrix4(Pv),
      a.up.reflect(Av),
      a.lookAt(Dv),
      (a.near = n.near),
      (a.far = n.far),
      a.updateMatrixWorld(),
      a.projectionMatrix.copy(n.projectionMatrix),
      Nv.setFromNormalAndCoplanarPoint(Av, Cv),
      Nv.applyMatrix4(a.matrixWorldInverse),
      Rv.set(Nv.normal.x, Nv.normal.y, Nv.normal.z, Nv.constant));
    const c = a.projectionMatrix;
    ((Ov.x = (Math.sign(Rv.x) + c.elements[8]) / c.elements[0]),
      (Ov.y = (Math.sign(Rv.y) + c.elements[9]) / c.elements[5]),
      (Ov.z = -1),
      (Ov.w = (1 + c.elements[10]) / c.elements[14]),
      Rv.multiplyScalar(1 / Rv.dot(Ov)));
    ((c.elements[2] = Rv.x),
      (c.elements[6] = Rv.y),
      (c.elements[10] = i.coordinateSystem === jn ? Rv.z - 0 : Rv.z + 1 - 0),
      (c.elements[14] = Rv.w),
      (this.textureNode.value = o.texture),
      !0 === this.depth && (this.textureNode.getDepthNode().value = o.depthTexture),
      (r.visible = !1));
    const u = i.getRenderTarget(),
      h = i.getMRT(),
      d = i.autoClear;
    (i.setMRT(null),
      i.setRenderTarget(o),
      (i.autoClear = !0),
      l ? (i.clear(), (this.hasOutput = !1)) : (i.render(e, a), (this.hasOutput = !0)),
      i.setMRT(h),
      i.setRenderTarget(u),
      (i.autoClear = d),
      (r.visible = !0),
      (Fv = !1),
      (this.forceUpdate = !1));
  }
}
const Hv = (t) => Wo(new kv(t)),
  Gv = new pr(),
  Wv = new ir();
class jv extends eo {
  static get type() {
    return 'SceneNode';
  }
  constructor(t = jv.BACKGROUND_BLURRINESS, e = null) {
    (super(), (this.scope = t), (this.scene = e));
  }
  setup(t) {
    const e = this.scope,
      n = null !== this.scene ? this.scene : t.scene;
    let i;
    return (
      e === jv.BACKGROUND_BLURRINESS
        ? (i = Fp('backgroundBlurriness', 'float', n))
        : e === jv.BACKGROUND_INTENSITY
          ? (i = Fp('backgroundIntensity', 'float', n))
          : e === jv.BACKGROUND_ROTATION
            ? (i = pc('mat4')
                .label('backgroundRotation')
                .setGroup(uc)
                .onRenderUpdate(() => {
                  const t = n.background;
                  return (
                    null !== t && t.isTexture && t.mapping !== vt
                      ? (Gv.copy(n.backgroundRotation),
                        (Gv.x *= -1),
                        (Gv.y *= -1),
                        (Gv.z *= -1),
                        Wv.makeRotationFromEuler(Gv))
                      : Wv.identity(),
                    Wv
                  );
                }))
            : console.error('THREE.SceneNode: Unknown scope:', e),
      i
    );
  }
}
((jv.BACKGROUND_BLURRINESS = 'backgroundBlurriness'),
  (jv.BACKGROUND_INTENSITY = 'backgroundIntensity'),
  (jv.BACKGROUND_ROTATION = 'backgroundRotation'));
const qv = Yo(jv, jv.BACKGROUND_BLURRINESS),
  Xv = Yo(jv, jv.BACKGROUND_INTENSITY),
  Yv = Yo(jv, jv.BACKGROUND_ROTATION),
  $v = Zo(({ texture: t, uv: e }) => {
    const n = 1e-4,
      i = hl().toVar();
    return (
      Qo(e.x.lessThan(n), () => {
        i.assign(hl(1, 0, 0));
      })
        .ElseIf(e.y.lessThan(n), () => {
          i.assign(hl(0, 1, 0));
        })
        .ElseIf(e.z.lessThan(n), () => {
          i.assign(hl(0, 0, 1));
        })
        .ElseIf(e.x.greaterThan(0.9999), () => {
          i.assign(hl(-1, 0, 0));
        })
        .ElseIf(e.y.greaterThan(0.9999), () => {
          i.assign(hl(0, -1, 0));
        })
        .ElseIf(e.z.greaterThan(0.9999), () => {
          i.assign(hl(0, 0, -1));
        })
        .Else(() => {
          const n = 0.01,
            r = t.sample(e.add(hl(-0.01, 0, 0))).r.sub(t.sample(e.add(hl(n, 0, 0))).r),
            s = t.sample(e.add(hl(0, -0.01, 0))).r.sub(t.sample(e.add(hl(0, n, 0))).r),
            a = t.sample(e.add(hl(0, 0, -0.01))).r.sub(t.sample(e.add(hl(0, 0, n))).r);
          i.assign(hl(r, s, a));
        }),
      i.normalize()
    );
  });
class Zv extends pd {
  static get type() {
    return 'Texture3DNode';
  }
  constructor(t, e = null, n = null) {
    (super(t, e, n), (this.isTexture3DNode = !0));
  }
  getInputType() {
    return 'texture3D';
  }
  getDefaultUV() {
    return hl(0.5, 0.5, 0.5);
  }
  setUpdateMatrix() {}
  setupUV(t, e) {
    const n = this.value;
    return (
      !t.isFlipY() ||
        (!0 !== n.isRenderTargetTexture && !0 !== n.isFramebufferTexture) ||
        (e = this.sampler ? e.flipY() : e.setY(rl(cd(this, this.levelNode).y).sub(e.y).sub(1))),
      e
    );
  }
  generateUV(t, e) {
    return e.build(t, 'vec3');
  }
  normal(t) {
    return $v({ texture: this, uv: t });
  }
}
const Jv = Xo(Zv).setParameterLength(1, 3),
  Kv = new n();
class Qv extends pd {
  static get type() {
    return 'PassTextureNode';
  }
  constructor(t, e) {
    (super(e), (this.passNode = t), this.setUpdateMatrix(!1));
  }
  setup(t) {
    return (t.object.isQuadMesh && this.passNode.build(t), super.setup(t));
  }
  clone() {
    return new this.constructor(this.passNode, this.value);
  }
}
class ty extends Qv {
  static get type() {
    return 'PassMultipleTextureNode';
  }
  constructor(t, e, n = !1) {
    (super(t, null), (this.textureName = e), (this.previousTexture = n));
  }
  updateTexture() {
    this.value = this.previousTexture
      ? this.passNode.getPreviousTexture(this.textureName)
      : this.passNode.getTexture(this.textureName);
  }
  setup(t) {
    return (this.updateTexture(), super.setup(t));
  }
  clone() {
    return new this.constructor(this.passNode, this.textureName, this.previousTexture);
  }
}
class ey extends ro {
  static get type() {
    return 'PassNode';
  }
  constructor(t, e, n, i = {}) {
    (super('vec4'),
      (this.scope = t),
      (this.scene = e),
      (this.camera = n),
      (this.options = i),
      (this._pixelRatio = 1),
      (this._width = 1),
      (this._height = 1));
    const r = new ua();
    ((r.isRenderTargetTexture = !0), (r.name = 'depth'));
    const s = new Ai(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Gt, ...i });
    ((s.texture.name = 'output'),
      (s.depthTexture = r),
      (this.renderTarget = s),
      (this._textures = { output: s.texture, depth: r }),
      (this._textureNodes = {}),
      (this._linearDepthNodes = {}),
      (this._viewZNodes = {}),
      (this._previousTextures = {}),
      (this._previousTextureNodes = {}),
      (this._cameraNear = pc(0)),
      (this._cameraFar = pc(0)),
      (this._mrt = null),
      (this._layers = null),
      (this._resolution = 1),
      (this.isPassNode = !0),
      (this.updateBeforeType = qa.FRAME),
      (this.global = !0));
  }
  setResolution(t) {
    return ((this._resolution = t), this);
  }
  getResolution() {
    return this._resolution;
  }
  setLayers(t) {
    return ((this._layers = t), this);
  }
  getLayers() {
    return this._layers;
  }
  setMRT(t) {
    return ((this._mrt = t), this);
  }
  getMRT() {
    return this._mrt;
  }
  getTexture(t) {
    let e = this._textures[t];
    if (void 0 === e) {
      ((e = this.renderTarget.texture.clone()),
        (e.name = t),
        (this._textures[t] = e),
        this.renderTarget.textures.push(e));
    }
    return e;
  }
  getPreviousTexture(t) {
    let e = this._previousTextures[t];
    return (void 0 === e && ((e = this.getTexture(t).clone()), (this._previousTextures[t] = e)), e);
  }
  toggleTexture(t) {
    const e = this._previousTextures[t];
    if (void 0 !== e) {
      const n = this._textures[t],
        i = this.renderTarget.textures.indexOf(n);
      ((this.renderTarget.textures[i] = e),
        (this._textures[t] = e),
        (this._previousTextures[t] = n),
        this._textureNodes[t].updateTexture(),
        this._previousTextureNodes[t].updateTexture());
    }
  }
  getTextureNode(t = 'output') {
    let e = this._textureNodes[t];
    return (void 0 === e && ((e = Wo(new ty(this, t))), e.updateTexture(), (this._textureNodes[t] = e)), e);
  }
  getPreviousTextureNode(t = 'output') {
    let e = this._previousTextureNodes[t];
    return (
      void 0 === e &&
        (void 0 === this._textureNodes[t] && this.getTextureNode(t),
        (e = Wo(new ty(this, t, !0))),
        e.updateTexture(),
        (this._previousTextureNodes[t] = e)),
      e
    );
  }
  getViewZNode(t = 'depth') {
    let e = this._viewZNodes[t];
    if (void 0 === e) {
      const n = this._cameraNear,
        i = this._cameraFar;
      this._viewZNodes[t] = e = lg(this.getTextureNode(t), n, i);
    }
    return e;
  }
  getLinearDepthNode(t = 'depth') {
    let e = this._linearDepthNodes[t];
    if (void 0 === e) {
      const n = this._cameraNear,
        i = this._cameraFar,
        r = this.getViewZNode(t);
      this._linearDepthNodes[t] = e = sg(r, n, i);
    }
    return e;
  }
  setup({ renderer: t }) {
    return (
      (this.renderTarget.samples = void 0 === this.options.samples ? t.samples : this.options.samples),
      !0 === t.backend.isWebGLBackend && (this.renderTarget.samples = 0),
      (this.renderTarget.texture.type = t.getColorBufferType()),
      this.scope === ey.COLOR ? this.getTextureNode() : this.getLinearDepthNode()
    );
  }
  updateBefore(t) {
    const { renderer: e } = t,
      { scene: n } = this;
    let i, r;
    const s = e.getOutputRenderTarget();
    (s && !0 === s.isXRRenderTarget
      ? ((r = 1), (i = e.xr.getCamera()), e.xr.updateCamera(i), Kv.set(s.width, s.height))
      : ((i = this.camera), (r = e.getPixelRatio()), e.getSize(Kv)),
      (this._pixelRatio = r),
      this.setSize(Kv.width, Kv.height));
    const a = e.getRenderTarget(),
      o = e.getMRT(),
      l = i.layers.mask;
    ((this._cameraNear.value = i.near),
      (this._cameraFar.value = i.far),
      null !== this._layers && (i.layers.mask = this._layers.mask));
    for (const t in this._previousTextures) this.toggleTexture(t);
    (e.setRenderTarget(this.renderTarget),
      e.setMRT(this._mrt),
      e.render(n, i),
      e.setRenderTarget(a),
      e.setMRT(o),
      (i.layers.mask = l));
  }
  setSize(t, e) {
    ((this._width = t), (this._height = e));
    const n = this._width * this._pixelRatio * this._resolution,
      i = this._height * this._pixelRatio * this._resolution;
    this.renderTarget.setSize(n, i);
  }
  setPixelRatio(t) {
    ((this._pixelRatio = t), this.setSize(this._width, this._height));
  }
  dispose() {
    this.renderTarget.dispose();
  }
}
((ey.COLOR = 'color'), (ey.DEPTH = 'depth'));
const ny = (t, e, n) => Wo(new ey(ey.COLOR, t, e, n)),
  iy = (t, e) => Wo(new Qv(t, e)),
  ry = (t, e, n) => Wo(new ey(ey.DEPTH, t, e, n)),
  sy = Zo(([t, e]) => t.mul(e).clamp()).setLayout({
    name: 'linearToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  }),
  ay = Zo(([t, e]) => (t = t.mul(e)).div(t.add(1)).clamp()).setLayout({
    name: 'reinhardToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  }),
  oy = Zo(([t, e]) => {
    const n = (t = (t = t.mul(e)).sub(0.004).max(0)).mul(t.mul(6.2).add(0.5)),
      i = t.mul(t.mul(6.2).add(1.7)).add(0.06);
    return n.div(i).pow(2.2);
  }).setLayout({
    name: 'cineonToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  }),
  ly = Zo(([t]) => {
    const e = t.mul(t.add(0.0245786)).sub(90537e-9),
      n = t.mul(t.add(0.432951).mul(0.983729)).add(0.238081);
    return e.div(n);
  }),
  cy = Zo(([t, e]) => {
    const n = _l(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777),
      i = _l(1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602);
    return ((t = t.mul(e).div(0.6)), (t = n.mul(t)), (t = ly(t)), (t = i.mul(t)).clamp());
  }).setLayout({
    name: 'acesFilmicToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  }),
  uy = _l(hl(1.6605, -0.1246, -0.0182), hl(-0.5876, 1.1329, -0.1006), hl(-0.0728, -0.0083, 1.1187)),
  hy = _l(hl(0.6274, 0.0691, 0.0164), hl(0.3293, 0.9195, 0.088), hl(0.0433, 0.0113, 0.8956)),
  dy = Zo(([t]) => {
    const e = hl(t).toVar(),
      n = hl(e.mul(e)).toVar(),
      i = hl(n.mul(n)).toVar();
    return il(15.5)
      .mul(i.mul(n))
      .sub(Mc(40.14, i.mul(e)))
      .add(
        Mc(31.96, i)
          .sub(Mc(6.868, n.mul(e)))
          .add(Mc(0.4298, n).add(Mc(0.1191, e).sub(0.00232)))
      );
  }),
  py = Zo(([t, e]) => {
    const n = hl(t).toVar(),
      i = _l(
        hl(0.856627153315983, 0.137318972929847, 0.11189821299995),
        hl(0.0951212405381588, 0.761241990602591, 0.0767994186031903),
        hl(0.0482516061458583, 0.101439036467562, 0.811302368396859)
      ),
      r = _l(
        hl(1.1271005818144368, -0.1413297634984383, -0.14132976349843826),
        hl(-0.11060664309660323, 1.157823702216272, -0.11060664309660294),
        hl(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405)
      ),
      s = il(-12.47393),
      a = il(4.026069);
    return (
      n.mulAssign(e),
      n.assign(hy.mul(n)),
      n.assign(i.mul(n)),
      n.assign(Ou(n, 1e-10)),
      n.assign(ou(n)),
      n.assign(n.sub(s).div(a.sub(s))),
      n.assign(Zu(n, 0, 1)),
      n.assign(dy(n)),
      n.assign(r.mul(n)),
      n.assign(Hu(Ou(hl(0), n), hl(2.2))),
      n.assign(uy.mul(n)),
      n.assign(Zu(n, 0, 1)),
      n
    );
  }).setLayout({
    name: 'agxToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  }),
  my = Zo(([t, e]) => {
    const n = il(0.76),
      i = il(0.15);
    t = t.mul(e);
    const r = Du(t.r, Du(t.g, t.b)),
      s = lh(r.lessThan(0.08), r.sub(Mc(6.25, r.mul(r))), 0.04);
    t.subAssign(s);
    const a = Ou(t.r, Ou(t.g, t.b));
    Qo(a.lessThan(n), () => t);
    const o = Tc(1, n),
      l = Tc(1, o.mul(o).div(a.add(o.sub(n))));
    t.mulAssign(l.div(a));
    const c = Tc(1, wc(1, i.mul(a.sub(l)).add(1)));
    return $u(t, hl(l), c);
  }).setLayout({
    name: 'neutralToneMapping',
    type: 'vec3',
    inputs: [
      { name: 'color', type: 'vec3' },
      { name: 'exposure', type: 'float' },
    ],
  });
class fy extends eo {
  static get type() {
    return 'CodeNode';
  }
  constructor(t = '', e = [], n = '') {
    (super('code'),
      (this.isCodeNode = !0),
      (this.global = !0),
      (this.code = t),
      (this.includes = e),
      (this.language = n));
  }
  setIncludes(t) {
    return ((this.includes = t), this);
  }
  getIncludes() {
    return this.includes;
  }
  generate(t) {
    const e = this.getIncludes(t);
    for (const n of e) n.build(t);
    const n = t.getCodeFromNode(this, this.getNodeType(t));
    return ((n.code = this.code), n.code);
  }
  serialize(t) {
    (super.serialize(t), (t.code = this.code), (t.language = this.language));
  }
  deserialize(t) {
    (super.deserialize(t), (this.code = t.code), (this.language = t.language));
  }
}
const gy = Xo(fy).setParameterLength(1, 3),
  vy = (t, e) => gy(t, e, 'js'),
  yy = (t, e) => gy(t, e, 'wgsl'),
  xy = (t, e) => gy(t, e, 'glsl');
class _y extends fy {
  static get type() {
    return 'FunctionNode';
  }
  constructor(t = '', e = [], n = '') {
    super(t, e, n);
  }
  getNodeType(t) {
    return this.getNodeFunction(t).type;
  }
  getInputs(t) {
    return this.getNodeFunction(t).inputs;
  }
  getNodeFunction(t) {
    const e = t.getDataFromNode(this);
    let n = e.nodeFunction;
    return (void 0 === n && ((n = t.parser.parseFunction(this.code)), (e.nodeFunction = n)), n);
  }
  generate(t, e) {
    super.generate(t);
    const n = this.getNodeFunction(t),
      i = n.name,
      r = n.type,
      s = t.getCodeFromNode(this, r);
    '' !== i && (s.name = i);
    const a = t.getPropertyName(s),
      o = this.getNodeFunction(t).getCode(a);
    return ((s.code = o + '\n'), 'property' === e ? a : t.format(`${a}()`, r, e));
  }
}
const by = (t, e = [], n = '') => {
    for (let t = 0; t < e.length; t++) {
      const n = e[t];
      'function' == typeof n && (e[t] = n.functionNode);
    }
    const i = Wo(new _y(t, e, n)),
      r = (...t) => i.call(...t);
    return ((r.functionNode = i), r);
  },
  Sy = (t, e) => by(t, e, 'glsl'),
  Ty = (t, e) => by(t, e, 'wgsl');
function My(t) {
  let e;
  const n = t.context.getViewZ;
  return (void 0 !== n && (e = n(this)), (e || lp.z).negate());
}
const wy = Zo(([t, e], n) => {
    const i = My(n);
    return Qu(t, e, i);
  }),
  Ny = Zo(([t], e) => {
    const n = My(e);
    return t.mul(t, n, n).negate().exp().oneMinus();
  }),
  Ay = Zo(([t, e]) => fl(e.toFloat().mix(Zl.rgb, t.toVec3()), Zl.a));
function Cy(t, e, n) {
  return (
    console.warn(
      'THREE.TSL: "rangeFog( color, near, far )" is deprecated. Use "fog( color, rangeFogFactor( near, far ) )" instead.'
    ),
    Ay(t, wy(e, n))
  );
}
function Ey(t, e) {
  return (
    console.warn(
      'THREE.TSL: "densityFog( color, density )" is deprecated. Use "fog( color, densityFogFactor( density ) )" instead.'
    ),
    Ay(t, Ny(e))
  );
}
const Py = Xo(
    class extends eo {
      constructor(t) {
        (super(), (this.scope = t));
      }
      generate(t) {
        const { scope: e } = this,
          { renderer: n } = t;
        !0 === n.backend.isWebGLBackend
          ? t.addFlowCode(`\t// ${e}Barrier \n`)
          : t.addLineFlowCode(`${e}Barrier()`, this);
      }
    }
  ),
  Iy = () => Py('workgroup').toStack(),
  Ry = () => Py('storage').toStack(),
  Ly = () => Py('texture').toStack();
class Dy extends eo {
  static get type() {
    return 'AtomicFunctionNode';
  }
  constructor(t, e, n) {
    (super('uint'), (this.method = t), (this.pointerNode = e), (this.valueNode = n), (this.parents = !0));
  }
  getInputType(t) {
    return this.pointerNode.getNodeType(t);
  }
  getNodeType(t) {
    return this.getInputType(t);
  }
  generate(t) {
    const e = t.getNodeProperties(this),
      n = e.parents,
      i = this.method,
      r = this.getNodeType(t),
      s = this.getInputType(t),
      a = this.pointerNode,
      o = this.valueNode,
      l = [];
    (l.push(`&${a.build(t, s)}`), null !== o && l.push(o.build(t, s)));
    const c = `${t.getMethod(i, r)}( ${l.join(', ')} )`;
    if (!(1 === n.length && !0 === n[0].isStackNode))
      return (void 0 === e.constNode && (e.constNode = Kh(c, r).toConst()), e.constNode.build(t));
    t.addLineFlowCode(c, this);
  }
}
((Dy.ATOMIC_LOAD = 'atomicLoad'),
  (Dy.ATOMIC_STORE = 'atomicStore'),
  (Dy.ATOMIC_ADD = 'atomicAdd'),
  (Dy.ATOMIC_SUB = 'atomicSub'),
  (Dy.ATOMIC_MAX = 'atomicMax'),
  (Dy.ATOMIC_MIN = 'atomicMin'),
  (Dy.ATOMIC_AND = 'atomicAnd'),
  (Dy.ATOMIC_OR = 'atomicOr'),
  (Dy.ATOMIC_XOR = 'atomicXor'));
const Oy = Xo(Dy),
  Uy = (t, e, n) => Oy(t, e, n).toStack(),
  zy = (t) => Uy(Dy.ATOMIC_LOAD, t, null),
  Vy = (t, e) => Uy(Dy.ATOMIC_STORE, t, e),
  Fy = (t, e) => Uy(Dy.ATOMIC_ADD, t, e),
  ky = (t, e) => Uy(Dy.ATOMIC_SUB, t, e),
  By = (t, e) => Uy(Dy.ATOMIC_MAX, t, e),
  Hy = (t, e) => Uy(Dy.ATOMIC_MIN, t, e),
  Gy = (t, e) => Uy(Dy.ATOMIC_AND, t, e),
  Wy = (t, e) => Uy(Dy.ATOMIC_OR, t, e),
  jy = (t, e) => Uy(Dy.ATOMIC_XOR, t, e),
  qy = Zo(([t = od()], { renderer: e, material: n }) => {
    const i = Yu(t.mul(2).sub(1));
    let r;
    if (n.alphaToCoverage && e.samples > 1) {
      const t = il(i.fwidth()).toVar();
      r = Qu(t.oneMinus(), t.add(1), i).oneMinus();
    } else r = lh(i.greaterThan(1), 0, 1);
    return r;
  });
class Xy {
  constructor(t, e, n = null, i = '', r = !1) {
    ((this.type = t), (this.name = e), (this.count = n), (this.qualifier = i), (this.isConst = r));
  }
}
Xy.isNodeFunctionInput = !0;
class Yy {
  constructor(t, e, n = '', i = '') {
    ((this.type = t), (this.inputs = e), (this.name = n), (this.precision = i));
  }
  getCode() {
    console.warn('Abstract function.');
  }
}
Yy.isNodeFunction = !0;
const $y = 15,
  Zy = 2,
  Jy = 1;
class Ky extends zs {
  constructor(t) {
    const e = t ? new tx() : new Qy();
    (super(new ha(0, 0), e),
      (this.renderOrder = 1 / 0),
      (this.onBeforeRender = (t) => {
        ((e.depthFunc = 1), t.getSize(e.resolution));
      }));
  }
  updateMatrixWorld() {
    this.matrixWorld.makeTranslation(this.position);
  }
  dispose() {
    (this.geometry.dispose(), this.material.dispose());
  }
}
class Qy extends Ws {
  resolution;
  constructor() {
    const t = new n();
    (super({
      depthWrite: !1,
      depthTest: !1,
      transparent: !0,
      uniforms: { resolution: { value: t }, size: { value: $y }, thickness: { value: Zy }, opacity: { value: Jy } },
      vertexShader:
        '\n\t\t\t\tuniform float pixelRatio;\n\t\t\t\tuniform float size;\n\t\t\t\tuniform float thickness;\n\t\t\t\tuniform vec2 resolution;\n\t\t\t\tvarying vec2 vUv;\n\n\t\t\t\tvoid main() {\n\t\t\t\t\tvUv = uv;\n\n\t\t\t\t\tfloat aspect = resolution.x / resolution.y;\n\t\t\t\t\tvec2 offset = uv * 2.0 - vec2( 1.0 );\n\t\t\t\t\toffset.y *= aspect;\n\n\t\t\t\t\tvec4 screenPoint = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\t\t\t\t\tscreenPoint.xy += offset * ( size + thickness ) * screenPoint.w / resolution.x;\n\n\t\t\t\t\tgl_Position = screenPoint;\n\n\t\t\t\t}\n\t\t\t',
      fragmentShader:
        '\n\t\t\t\tuniform float size;\n\t\t\t\tuniform float thickness;\n\t\t\t\tuniform float opacity;\n\n\t\t\t\tvarying vec2 vUv;\n\t\t\t\tvoid main() {\n\t\t\t\t\tfloat ht = 0.5 * thickness;\n\t\t\t\t\tfloat planeDim = size + thickness;\n\t\t\t\t\tfloat offset = ( planeDim - ht - 2.0 ) / planeDim;\n\t\t\t\t\tfloat texelThickness = ht / planeDim;\n\n\t\t\t\t\tvec2 r = vUv * 2.0 - vec2( 1.0 );\n\t\t\t\t\tfloat dist = abs( length( r ) - offset );\n\t\t\t\t\tfloat fw = fwidth( dist ) * 0.5;\n\t\t\t\t\tfloat a = smoothstep( texelThickness - fw, texelThickness + fw, dist );\n\n\t\t\t\t\tgl_FragColor = vec4( 1, 1, 1, opacity * ( 1.0 - a ) );\n\t\t\t\t}\n\t\t\t',
    }),
      (this.resolution = t));
  }
}
class tx extends Og {
  resolution = new n();
  constructor() {
    (super(), (this.depthWrite = !1), (this.depthTest = !1), (this.transparent = !0), this.color.set(16711680));
    const t = [
        pc(this.resolution).label('resolution'),
        pc($y).label('size'),
        pc(Zy).label('thickness'),
        pc(Jy).label('opacity'),
      ],
      e = Ty(
        '\n\t\t\tfn mainPosition(\n\t\t\t\tposition: vec4<f32>,\n\t\t\t\tuv: vec2<f32>,\n\t\t\t\tmodelViewMatrix: mat4x4<f32>\n\t\t\t) -> vec4<f32> {\n\t\t\t\t// PivotNodeMaterial Vertex Shader\n\t\t\t\t\n\t\t\t\tvar U = object;\n\t\t\t\t\n\t\t\t\tvaryings.vUv = uv;\n\t\t\t\t\n\t\t\t\tvar aspect = U.resolution.x / U.resolution.y;\n\t\t\t\tvar offset: vec2<f32> = uv * 2 - 1;\n\t\t\t\toffset.y *= aspect;\n\t\t\t\t\n\t\t\t\tvar screenPoint: vec4<f32> = render.cameraProjectionMatrix * modelViewMatrix * position;\n\t\t\t\tscreenPoint += vec4(offset * (U.size + U.thickness) * screenPoint.w / U.resolution.x, 0, 0);\n\t\t\t\t\n\t\t\t\treturn screenPoint;\n\t\t\t}\n\t\t',
        [...t, Pd]
      );
    this.vertexNode = e({ position: ad('position', Xa.VECTOR3), uv: ad('uv', Xa.VECTOR2), modelViewMatrix: Qd });
    const n = Ty(
      '\n\t\t\tfn mainColor(vUv: vec2<f32>) -> vec4<f32> {\n\t\t\t\t// PivotNodeMaterial Fragment Shader\n\t\t\t\t\n\t\t\t\tvar U = object;\n\t\t\t\t\n\t\t\t\tvar ht: f32 = 0.5 * U.thickness;\n\t\t\t\tvar planeDim: f32 = U.size + U.thickness;\n\t\t\t\tvar offset: f32 = (planeDim - ht - 2) / planeDim;\n\t\t\t\tvar texelThickness: f32 = ht / planeDim;\n\n\t\t\t\tvar r: vec2<f32> = vUv * 2.0 - vec2(1);\n\t\t\t\tvar dist: f32 = abs(length(r) - offset);\n\t\t\t\tvar fw: f32 = fwidth(dist) * 0.5;\n\t\t\t\tvar a: f32 = smoothstep(texelThickness - fw, texelThickness + fw, dist);\n\n\t\t\t\treturn vec4(1, 1, 1, U.opacity * (1 - a));\n\t\t\t}\n\t\t',
      [...t]
    );
    this.colorNode = n({ vUv: xh(ol(), 'vUv') });
  }
}
class ex extends ya {
  _pivotPoint;
  _renderPass;
  get mouseButton() {
    return this.observableOptions.button;
  }
  set mouseButton(t) {
    this.observableOptions.button = t;
  }
  get touchCount() {
    return this.observableOptions.touchCount;
  }
  set touchCount(t) {
    this.observableOptions.touchCount = t;
  }
  observableOptions = { button: 0, touchCount: 1 };
  createPivotPoint(t) {
    ((this._pivotPoint = new Ky(t)), this._pivotPoint.scale.setScalar(0.25));
  }
  updatePivotPoint(t) {
    (this._pivotPoint.position.copy(t), this._pivotPoint.updateMatrixWorld(), (this._pivotPoint.visible = !0));
  }
  createRenderPass(t, e) {
    ((this._renderPass = new Ta(new ta(), t)),
      (this._renderPass.clear = !1),
      e.addPassAfterAntialiasing(this._renderPass));
  }
}
function nx(t) {
  return 'function' == typeof t;
}
function ix(t) {
  return nx(null == t ? void 0 : t.lift);
}
function rx(t) {
  return function (e) {
    if (ix(e))
      return e.lift(function (e) {
        try {
          return t(e, this);
        } catch (t) {
          this.error(t);
        }
      });
    throw new TypeError('Unable to lift unknown Observable type');
  };
}
var sx = function (t, e) {
  return (
    (sx =
      Object.setPrototypeOf ||
      ({ __proto__: [] } instanceof Array &&
        function (t, e) {
          t.__proto__ = e;
        }) ||
      function (t, e) {
        for (var n in e) Object.prototype.hasOwnProperty.call(e, n) && (t[n] = e[n]);
      }),
    sx(t, e)
  );
};
function ax(t, e) {
  if ('function' != typeof e && null !== e)
    throw new TypeError('Class extends value ' + String(e) + ' is not a constructor or null');
  function n() {
    this.constructor = t;
  }
  (sx(t, e), (t.prototype = null === e ? Object.create(e) : ((n.prototype = e.prototype), new n())));
}
function ox(t, e, n, i) {
  return new (n || (n = Promise))(function (r, s) {
    function a(t) {
      try {
        l(i.next(t));
      } catch (t) {
        s(t);
      }
    }
    function o(t) {
      try {
        l(i.throw(t));
      } catch (t) {
        s(t);
      }
    }
    function l(t) {
      var e;
      t.done
        ? r(t.value)
        : ((e = t.value),
          e instanceof n
            ? e
            : new n(function (t) {
                t(e);
              })).then(a, o);
    }
    l((i = i.apply(t, e || [])).next());
  });
}
function lx(t, e) {
  var n,
    i,
    r,
    s = {
      label: 0,
      sent: function () {
        if (1 & r[0]) throw r[1];
        return r[1];
      },
      trys: [],
      ops: [],
    },
    a = Object.create(('function' == typeof Iterator ? Iterator : Object).prototype);
  return (
    (a.next = o(0)),
    (a.throw = o(1)),
    (a.return = o(2)),
    'function' == typeof Symbol &&
      (a[Symbol.iterator] = function () {
        return this;
      }),
    a
  );
  function o(o) {
    return function (l) {
      return (function (o) {
        if (n) throw new TypeError('Generator is already executing.');
        for (; a && ((a = 0), o[0] && (s = 0)), s; )
          try {
            if (
              ((n = 1),
              i &&
                (r = 2 & o[0] ? i.return : o[0] ? i.throw || ((r = i.return) && r.call(i), 0) : i.next) &&
                !(r = r.call(i, o[1])).done)
            )
              return r;
            switch (((i = 0), r && (o = [2 & o[0], r.value]), o[0])) {
              case 0:
              case 1:
                r = o;
                break;
              case 4:
                return (s.label++, { value: o[1], done: !1 });
              case 5:
                (s.label++, (i = o[1]), (o = [0]));
                continue;
              case 7:
                ((o = s.ops.pop()), s.trys.pop());
                continue;
              default:
                if (!((r = s.trys), (r = r.length > 0 && r[r.length - 1]) || (6 !== o[0] && 2 !== o[0]))) {
                  s = 0;
                  continue;
                }
                if (3 === o[0] && (!r || (o[1] > r[0] && o[1] < r[3]))) {
                  s.label = o[1];
                  break;
                }
                if (6 === o[0] && s.label < r[1]) {
                  ((s.label = r[1]), (r = o));
                  break;
                }
                if (r && s.label < r[2]) {
                  ((s.label = r[2]), s.ops.push(o));
                  break;
                }
                (r[2] && s.ops.pop(), s.trys.pop());
                continue;
            }
            o = e.call(t, s);
          } catch (t) {
            ((o = [6, t]), (i = 0));
          } finally {
            n = r = 0;
          }
        if (5 & o[0]) throw o[1];
        return { value: o[0] ? o[1] : void 0, done: !0 };
      })([o, l]);
    };
  }
}
function cx(t) {
  var e = 'function' == typeof Symbol && Symbol.iterator,
    n = e && t[e],
    i = 0;
  if (n) return n.call(t);
  if (t && 'number' == typeof t.length)
    return {
      next: function () {
        return (t && i >= t.length && (t = void 0), { value: t && t[i++], done: !t });
      },
    };
  throw new TypeError(e ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
}
function ux(t, e) {
  var n = 'function' == typeof Symbol && t[Symbol.iterator];
  if (!n) return t;
  var i,
    r,
    s = n.call(t),
    a = [];
  try {
    for (; (void 0 === e || e-- > 0) && !(i = s.next()).done; ) a.push(i.value);
  } catch (t) {
    r = { error: t };
  } finally {
    try {
      i && !i.done && (n = s.return) && n.call(s);
    } finally {
      if (r) throw r.error;
    }
  }
  return a;
}
function hx(t, e, n) {
  if (n || 2 === arguments.length)
    for (var i, r = 0, s = e.length; r < s; r++)
      (!i && r in e) || (i || (i = Array.prototype.slice.call(e, 0, r)), (i[r] = e[r]));
  return t.concat(i || Array.prototype.slice.call(e));
}
function dx(t) {
  return this instanceof dx ? ((this.v = t), this) : new dx(t);
}
function px(t, e, n) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var i,
    r = n.apply(t, e || []),
    s = [];
  return (
    (i = Object.create(('function' == typeof AsyncIterator ? AsyncIterator : Object).prototype)),
    a('next'),
    a('throw'),
    a('return', function (t) {
      return function (e) {
        return Promise.resolve(e).then(t, c);
      };
    }),
    (i[Symbol.asyncIterator] = function () {
      return this;
    }),
    i
  );
  function a(t, e) {
    r[t] &&
      ((i[t] = function (e) {
        return new Promise(function (n, i) {
          s.push([t, e, n, i]) > 1 || o(t, e);
        });
      }),
      e && (i[t] = e(i[t])));
  }
  function o(t, e) {
    try {
      (n = r[t](e)).value instanceof dx ? Promise.resolve(n.value.v).then(l, c) : u(s[0][2], n);
    } catch (t) {
      u(s[0][3], t);
    }
    var n;
  }
  function l(t) {
    o('next', t);
  }
  function c(t) {
    o('throw', t);
  }
  function u(t, e) {
    (t(e), s.shift(), s.length && o(s[0][0], s[0][1]));
  }
}
function mx(t) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var e,
    n = t[Symbol.asyncIterator];
  return n
    ? n.call(t)
    : ((t = cx(t)),
      (e = {}),
      i('next'),
      i('throw'),
      i('return'),
      (e[Symbol.asyncIterator] = function () {
        return this;
      }),
      e);
  function i(n) {
    e[n] =
      t[n] &&
      function (e) {
        return new Promise(function (i, r) {
          (function (t, e, n, i) {
            Promise.resolve(i).then(function (e) {
              t({ value: e, done: n });
            }, e);
          })(i, r, (e = t[n](e)).done, e.value);
        });
      };
  }
}
'function' == typeof SuppressedError && SuppressedError;
var fx = function (t) {
  return t && 'number' == typeof t.length && 'function' != typeof t;
};
function gx(t) {
  return nx(null == t ? void 0 : t.then);
}
function vx(t) {
  var e = t(function (t) {
    (Error.call(t), (t.stack = new Error().stack));
  });
  return ((e.prototype = Object.create(Error.prototype)), (e.prototype.constructor = e), e);
}
var yx = vx(function (t) {
  return function (e) {
    (t(this),
      (this.message = e
        ? e.length +
          ' errors occurred during unsubscription:\n' +
          e
            .map(function (t, e) {
              return e + 1 + ') ' + t.toString();
            })
            .join('\n  ')
        : ''),
      (this.name = 'UnsubscriptionError'),
      (this.errors = e));
  };
});
function xx(t, e) {
  if (t) {
    var n = t.indexOf(e);
    0 <= n && t.splice(n, 1);
  }
}
var _x = (function () {
    function t(t) {
      ((this.initialTeardown = t), (this.closed = !1), (this._parentage = null), (this._finalizers = null));
    }
    var e;
    return (
      (t.prototype.unsubscribe = function () {
        var t, e, n, i, r;
        if (!this.closed) {
          this.closed = !0;
          var s = this._parentage;
          if (s)
            if (((this._parentage = null), Array.isArray(s)))
              try {
                for (var a = cx(s), o = a.next(); !o.done; o = a.next()) {
                  o.value.remove(this);
                }
              } catch (e) {
                t = { error: e };
              } finally {
                try {
                  o && !o.done && (e = a.return) && e.call(a);
                } finally {
                  if (t) throw t.error;
                }
              }
            else s.remove(this);
          var l = this.initialTeardown;
          if (nx(l))
            try {
              l();
            } catch (t) {
              r = t instanceof yx ? t.errors : [t];
            }
          var c = this._finalizers;
          if (c) {
            this._finalizers = null;
            try {
              for (var u = cx(c), h = u.next(); !h.done; h = u.next()) {
                var d = h.value;
                try {
                  Tx(d);
                } catch (t) {
                  ((r = null != r ? r : []), t instanceof yx ? (r = hx(hx([], ux(r)), ux(t.errors))) : r.push(t));
                }
              }
            } catch (t) {
              n = { error: t };
            } finally {
              try {
                h && !h.done && (i = u.return) && i.call(u);
              } finally {
                if (n) throw n.error;
              }
            }
          }
          if (r) throw new yx(r);
        }
      }),
      (t.prototype.add = function (e) {
        var n;
        if (e && e !== this)
          if (this.closed) Tx(e);
          else {
            if (e instanceof t) {
              if (e.closed || e._hasParent(this)) return;
              e._addParent(this);
            }
            (this._finalizers = null !== (n = this._finalizers) && void 0 !== n ? n : []).push(e);
          }
      }),
      (t.prototype._hasParent = function (t) {
        var e = this._parentage;
        return e === t || (Array.isArray(e) && e.includes(t));
      }),
      (t.prototype._addParent = function (t) {
        var e = this._parentage;
        this._parentage = Array.isArray(e) ? (e.push(t), e) : e ? [e, t] : t;
      }),
      (t.prototype._removeParent = function (t) {
        var e = this._parentage;
        e === t ? (this._parentage = null) : Array.isArray(e) && xx(e, t);
      }),
      (t.prototype.remove = function (e) {
        var n = this._finalizers;
        (n && xx(n, e), e instanceof t && e._removeParent(this));
      }),
      (t.EMPTY = (((e = new t()).closed = !0), e)),
      t
    );
  })(),
  bx = _x.EMPTY;
function Sx(t) {
  return t instanceof _x || (t && 'closed' in t && nx(t.remove) && nx(t.add) && nx(t.unsubscribe));
}
function Tx(t) {
  nx(t) ? t() : t.unsubscribe();
}
var Mx = {
    onUnhandledError: null,
    onStoppedNotification: null,
    Promise: void 0,
    useDeprecatedSynchronousErrorHandling: !1,
    useDeprecatedNextContext: !1,
  },
  wx = {
    setTimeout: function (t, e) {
      for (var n = [], i = 2; i < arguments.length; i++) n[i - 2] = arguments[i];
      var r = wx.delegate;
      return (null == r ? void 0 : r.setTimeout)
        ? r.setTimeout.apply(r, hx([t, e], ux(n)))
        : setTimeout.apply(void 0, hx([t, e], ux(n)));
    },
    clearTimeout: function (t) {
      var e = wx.delegate;
      return ((null == e ? void 0 : e.clearTimeout) || clearTimeout)(t);
    },
    delegate: void 0,
  };
function Nx(t) {
  wx.setTimeout(function () {
    throw t;
  });
}
function Ax() {}
function Cx(t) {
  t();
}
var Ex = (function (t) {
    function e(e) {
      var n = t.call(this) || this;
      return ((n.isStopped = !1), e ? ((n.destination = e), Sx(e) && e.add(n)) : (n.destination = Ox), n);
    }
    return (
      ax(e, t),
      (e.create = function (t, e, n) {
        return new Lx(t, e, n);
      }),
      (e.prototype.next = function (t) {
        this.isStopped || this._next(t);
      }),
      (e.prototype.error = function (t) {
        this.isStopped || ((this.isStopped = !0), this._error(t));
      }),
      (e.prototype.complete = function () {
        this.isStopped || ((this.isStopped = !0), this._complete());
      }),
      (e.prototype.unsubscribe = function () {
        this.closed || ((this.isStopped = !0), t.prototype.unsubscribe.call(this), (this.destination = null));
      }),
      (e.prototype._next = function (t) {
        this.destination.next(t);
      }),
      (e.prototype._error = function (t) {
        try {
          this.destination.error(t);
        } finally {
          this.unsubscribe();
        }
      }),
      (e.prototype._complete = function () {
        try {
          this.destination.complete();
        } finally {
          this.unsubscribe();
        }
      }),
      e
    );
  })(_x),
  Px = Function.prototype.bind;
function Ix(t, e) {
  return Px.call(t, e);
}
var Rx = (function () {
    function t(t) {
      this.partialObserver = t;
    }
    return (
      (t.prototype.next = function (t) {
        var e = this.partialObserver;
        if (e.next)
          try {
            e.next(t);
          } catch (t) {
            Dx(t);
          }
      }),
      (t.prototype.error = function (t) {
        var e = this.partialObserver;
        if (e.error)
          try {
            e.error(t);
          } catch (t) {
            Dx(t);
          }
        else Dx(t);
      }),
      (t.prototype.complete = function () {
        var t = this.partialObserver;
        if (t.complete)
          try {
            t.complete();
          } catch (t) {
            Dx(t);
          }
      }),
      t
    );
  })(),
  Lx = (function (t) {
    function e(e, n, i) {
      var r,
        s,
        a = t.call(this) || this;
      nx(e) || !e
        ? (r = { next: null != e ? e : void 0, error: null != n ? n : void 0, complete: null != i ? i : void 0 })
        : a && Mx.useDeprecatedNextContext
          ? (((s = Object.create(e)).unsubscribe = function () {
              return a.unsubscribe();
            }),
            (r = {
              next: e.next && Ix(e.next, s),
              error: e.error && Ix(e.error, s),
              complete: e.complete && Ix(e.complete, s),
            }))
          : (r = e);
      return ((a.destination = new Rx(r)), a);
    }
    return (ax(e, t), e);
  })(Ex);
function Dx(t) {
  Nx(t);
}
var Ox = {
    closed: !0,
    next: Ax,
    error: function (t) {
      throw t;
    },
    complete: Ax,
  },
  Ux = ('function' == typeof Symbol && Symbol.observable) || '@@observable';
function zx(t) {
  return t;
}
var Vx = (function () {
  function t(t) {
    t && (this._subscribe = t);
  }
  return (
    (t.prototype.lift = function (e) {
      var n = new t();
      return ((n.source = this), (n.operator = e), n);
    }),
    (t.prototype.subscribe = function (t, e, n) {
      var i,
        r = this,
        s =
          ((i = t) && i instanceof Ex) ||
          ((function (t) {
            return t && nx(t.next) && nx(t.error) && nx(t.complete);
          })(i) &&
            Sx(i))
            ? t
            : new Lx(t, e, n);
      return (
        Cx(function () {
          var t = r,
            e = t.operator,
            n = t.source;
          s.add(e ? e.call(s, n) : n ? r._subscribe(s) : r._trySubscribe(s));
        }),
        s
      );
    }),
    (t.prototype._trySubscribe = function (t) {
      try {
        return this._subscribe(t);
      } catch (e) {
        t.error(e);
      }
    }),
    (t.prototype.forEach = function (t, e) {
      var n = this;
      return new (e = Fx(e))(function (e, i) {
        var r = new Lx({
          next: function (e) {
            try {
              t(e);
            } catch (t) {
              (i(t), r.unsubscribe());
            }
          },
          error: i,
          complete: e,
        });
        n.subscribe(r);
      });
    }),
    (t.prototype._subscribe = function (t) {
      var e;
      return null === (e = this.source) || void 0 === e ? void 0 : e.subscribe(t);
    }),
    (t.prototype[Ux] = function () {
      return this;
    }),
    (t.prototype.pipe = function () {
      for (var t, e = [], n = 0; n < arguments.length; n++) e[n] = arguments[n];
      return (
        0 === (t = e).length
          ? zx
          : 1 === t.length
            ? t[0]
            : function (e) {
                return t.reduce(function (t, e) {
                  return e(t);
                }, e);
              }
      )(this);
    }),
    (t.prototype.toPromise = function (t) {
      var e = this;
      return new (t = Fx(t))(function (t, n) {
        var i;
        e.subscribe(
          function (t) {
            return (i = t);
          },
          function (t) {
            return n(t);
          },
          function () {
            return t(i);
          }
        );
      });
    }),
    (t.create = function (e) {
      return new t(e);
    }),
    t
  );
})();
function Fx(t) {
  var e;
  return null !== (e = null != t ? t : Mx.Promise) && void 0 !== e ? e : Promise;
}
function kx(t) {
  return nx(t[Ux]);
}
function Bx(t) {
  return Symbol.asyncIterator && nx(null == t ? void 0 : t[Symbol.asyncIterator]);
}
function Hx(t) {
  return new TypeError(
    'You provided ' +
      (null !== t && 'object' == typeof t ? 'an invalid object' : "'" + t + "'") +
      ' where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.'
  );
}
var Gx = 'function' == typeof Symbol && Symbol.iterator ? Symbol.iterator : '@@iterator';
function Wx(t) {
  return nx(null == t ? void 0 : t[Gx]);
}
function jx(t) {
  return px(this, arguments, function () {
    var e, n, i;
    return lx(this, function (r) {
      switch (r.label) {
        case 0:
          ((e = t.getReader()), (r.label = 1));
        case 1:
          (r.trys.push([1, , 9, 10]), (r.label = 2));
        case 2:
          return [4, dx(e.read())];
        case 3:
          return ((n = r.sent()), (i = n.value), n.done ? [4, dx(void 0)] : [3, 5]);
        case 4:
          return [2, r.sent()];
        case 5:
          return [4, dx(i)];
        case 6:
          return [4, r.sent()];
        case 7:
          return (r.sent(), [3, 2]);
        case 8:
          return [3, 10];
        case 9:
          return (e.releaseLock(), [7]);
        case 10:
          return [2];
      }
    });
  });
}
function qx(t) {
  return nx(null == t ? void 0 : t.getReader);
}
function Xx(t) {
  if (t instanceof Vx) return t;
  if (null != t) {
    if (kx(t))
      return (
        (i = t),
        new Vx(function (t) {
          var e = i[Ux]();
          if (nx(e.subscribe)) return e.subscribe(t);
          throw new TypeError('Provided object does not correctly implement Symbol.observable');
        })
      );
    if (fx(t))
      return (function (t) {
        return new Vx(function (e) {
          for (var n = 0; n < t.length && !e.closed; n++) e.next(t[n]);
          e.complete();
        });
      })(t);
    if (gx(t))
      return (
        (n = t),
        new Vx(function (t) {
          n.then(
            function (e) {
              t.closed || (t.next(e), t.complete());
            },
            function (e) {
              return t.error(e);
            }
          ).then(null, Nx);
        })
      );
    if (Bx(t)) return Yx(t);
    if (Wx(t))
      return (
        (e = t),
        new Vx(function (t) {
          var n, i;
          try {
            for (var r = cx(e), s = r.next(); !s.done; s = r.next()) {
              var a = s.value;
              if ((t.next(a), t.closed)) return;
            }
          } catch (t) {
            n = { error: t };
          } finally {
            try {
              s && !s.done && (i = r.return) && i.call(r);
            } finally {
              if (n) throw n.error;
            }
          }
          t.complete();
        })
      );
    if (qx(t)) return Yx(jx(t));
  }
  var e, n, i;
  throw Hx(t);
}
function Yx(t) {
  return new Vx(function (e) {
    (function (t, e) {
      var n, i, r, s;
      return ox(this, void 0, void 0, function () {
        var a, o;
        return lx(this, function (l) {
          switch (l.label) {
            case 0:
              (l.trys.push([0, 5, 6, 11]), (n = mx(t)), (l.label = 1));
            case 1:
              return [4, n.next()];
            case 2:
              if ((i = l.sent()).done) return [3, 4];
              if (((a = i.value), e.next(a), e.closed)) return [2];
              l.label = 3;
            case 3:
              return [3, 1];
            case 4:
              return [3, 11];
            case 5:
              return ((o = l.sent()), (r = { error: o }), [3, 11]);
            case 6:
              return (l.trys.push([6, , 9, 10]), i && !i.done && (s = n.return) ? [4, s.call(n)] : [3, 8]);
            case 7:
              (l.sent(), (l.label = 8));
            case 8:
              return [3, 10];
            case 9:
              if (r) throw r.error;
              return [7];
            case 10:
              return [7];
            case 11:
              return (e.complete(), [2]);
          }
        });
      });
    })(t, e).catch(function (t) {
      return e.error(t);
    });
  });
}
function $x(t, e, n, i, r) {
  return new Zx(t, e, n, i, r);
}
var Zx = (function (t) {
    function e(e, n, i, r, s, a) {
      var o = t.call(this, e) || this;
      return (
        (o.onFinalize = s),
        (o.shouldUnsubscribe = a),
        (o._next = n
          ? function (t) {
              try {
                n(t);
              } catch (t) {
                e.error(t);
              }
            }
          : t.prototype._next),
        (o._error = r
          ? function (t) {
              try {
                r(t);
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._error),
        (o._complete = i
          ? function () {
              try {
                i();
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._complete),
        o
      );
    }
    return (
      ax(e, t),
      (e.prototype.unsubscribe = function () {
        var e;
        if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
          var n = this.closed;
          (t.prototype.unsubscribe.call(this), !n && (null === (e = this.onFinalize) || void 0 === e || e.call(this)));
        }
      }),
      e
    );
  })(Ex),
  Jx = (function (t) {
    function e(e, n) {
      return t.call(this) || this;
    }
    return (
      ax(e, t),
      (e.prototype.schedule = function (t, e) {
        return this;
      }),
      e
    );
  })(_x),
  Kx = {
    setInterval: function (t, e) {
      for (var n = [], i = 2; i < arguments.length; i++) n[i - 2] = arguments[i];
      var r = Kx.delegate;
      return (null == r ? void 0 : r.setInterval)
        ? r.setInterval.apply(r, hx([t, e], ux(n)))
        : setInterval.apply(void 0, hx([t, e], ux(n)));
    },
    clearInterval: function (t) {
      var e = Kx.delegate;
      return ((null == e ? void 0 : e.clearInterval) || clearInterval)(t);
    },
    delegate: void 0,
  },
  Qx = (function (t) {
    function e(e, n) {
      var i = t.call(this, e, n) || this;
      return ((i.scheduler = e), (i.work = n), (i.pending = !1), i);
    }
    return (
      ax(e, t),
      (e.prototype.schedule = function (t, e) {
        var n;
        if ((void 0 === e && (e = 0), this.closed)) return this;
        this.state = t;
        var i = this.id,
          r = this.scheduler;
        return (
          null != i && (this.id = this.recycleAsyncId(r, i, e)),
          (this.pending = !0),
          (this.delay = e),
          (this.id = null !== (n = this.id) && void 0 !== n ? n : this.requestAsyncId(r, this.id, e)),
          this
        );
      }),
      (e.prototype.requestAsyncId = function (t, e, n) {
        return (void 0 === n && (n = 0), Kx.setInterval(t.flush.bind(t, this), n));
      }),
      (e.prototype.recycleAsyncId = function (t, e, n) {
        if ((void 0 === n && (n = 0), null != n && this.delay === n && !1 === this.pending)) return e;
        null != e && Kx.clearInterval(e);
      }),
      (e.prototype.execute = function (t, e) {
        if (this.closed) return new Error('executing a cancelled action');
        this.pending = !1;
        var n = this._execute(t, e);
        if (n) return n;
        !1 === this.pending && null != this.id && (this.id = this.recycleAsyncId(this.scheduler, this.id, null));
      }),
      (e.prototype._execute = function (t, e) {
        var n,
          i = !1;
        try {
          this.work(t);
        } catch (t) {
          ((i = !0), (n = t || new Error('Scheduled action threw falsy error')));
        }
        if (i) return (this.unsubscribe(), n);
      }),
      (e.prototype.unsubscribe = function () {
        if (!this.closed) {
          var e = this.id,
            n = this.scheduler,
            i = n.actions;
          ((this.work = this.state = this.scheduler = null),
            (this.pending = !1),
            xx(i, this),
            null != e && (this.id = this.recycleAsyncId(n, e, null)),
            (this.delay = null),
            t.prototype.unsubscribe.call(this));
        }
      }),
      e
    );
  })(Jx),
  t_ = {
    now: function () {
      return (t_.delegate || Date).now();
    },
    delegate: void 0,
  },
  e_ = (function () {
    function t(e, n) {
      (void 0 === n && (n = t.now), (this.schedulerActionCtor = e), (this.now = n));
    }
    return (
      (t.prototype.schedule = function (t, e, n) {
        return (void 0 === e && (e = 0), new this.schedulerActionCtor(this, t).schedule(n, e));
      }),
      (t.now = t_.now),
      t
    );
  })(),
  n_ = (function (t) {
    function e(e, n) {
      void 0 === n && (n = e_.now);
      var i = t.call(this, e, n) || this;
      return ((i.actions = []), (i._active = !1), i);
    }
    return (
      ax(e, t),
      (e.prototype.flush = function (t) {
        var e = this.actions;
        if (this._active) e.push(t);
        else {
          var n;
          this._active = !0;
          do {
            if ((n = t.execute(t.state, t.delay))) break;
          } while ((t = e.shift()));
          if (((this._active = !1), n)) {
            for (; (t = e.shift()); ) t.unsubscribe();
            throw n;
          }
        }
      }),
      e
    );
  })(e_),
  i_ = new n_(Qx),
  r_ = i_;
function s_(t) {
  return t && nx(t.schedule);
}
function a_(t, e, n) {
  (void 0 === t && (t = 0), void 0 === n && (n = r_));
  var i = -1;
  return (
    null != e && (s_(e) ? (n = e) : (i = e)),
    new Vx(function (e) {
      var r,
        s = (r = t) instanceof Date && !isNaN(r) ? +t - n.now() : t;
      s < 0 && (s = 0);
      var a = 0;
      return n.schedule(function () {
        e.closed || (e.next(a++), 0 <= i ? this.schedule(void 0, i) : e.complete());
      }, s);
    })
  );
}
function o_(t) {
  return t[t.length - 1];
}
function l_(t) {
  return s_(o_(t)) ? t.pop() : void 0;
}
function c_(t, e, n, i, r) {
  (void 0 === i && (i = 0), void 0 === r && (r = !1));
  var s = e.schedule(function () {
    (n(), r ? t.add(this.schedule(null, i)) : this.unsubscribe());
  }, i);
  if ((t.add(s), !r)) return s;
}
function u_(t, e) {
  return (
    void 0 === e && (e = 0),
    rx(function (n, i) {
      n.subscribe(
        $x(
          i,
          function (n) {
            return c_(
              i,
              t,
              function () {
                return i.next(n);
              },
              e
            );
          },
          function () {
            return c_(
              i,
              t,
              function () {
                return i.complete();
              },
              e
            );
          },
          function (n) {
            return c_(
              i,
              t,
              function () {
                return i.error(n);
              },
              e
            );
          }
        )
      );
    })
  );
}
function h_(t, e) {
  return (
    void 0 === e && (e = 0),
    rx(function (n, i) {
      i.add(
        t.schedule(function () {
          return n.subscribe(i);
        }, e)
      );
    })
  );
}
function d_(t, e) {
  if (!t) throw new Error('Iterable cannot be null');
  return new Vx(function (n) {
    c_(n, e, function () {
      var i = t[Symbol.asyncIterator]();
      c_(
        n,
        e,
        function () {
          i.next().then(function (t) {
            t.done ? n.complete() : n.next(t.value);
          });
        },
        0,
        !0
      );
    });
  });
}
function p_(t, e) {
  if (null != t) {
    if (kx(t))
      return (function (t, e) {
        return Xx(t).pipe(h_(e), u_(e));
      })(t, e);
    if (fx(t))
      return (function (t, e) {
        return new Vx(function (n) {
          var i = 0;
          return e.schedule(function () {
            i === t.length ? n.complete() : (n.next(t[i++]), n.closed || this.schedule());
          });
        });
      })(t, e);
    if (gx(t))
      return (function (t, e) {
        return Xx(t).pipe(h_(e), u_(e));
      })(t, e);
    if (Bx(t)) return d_(t, e);
    if (Wx(t))
      return (function (t, e) {
        return new Vx(function (n) {
          var i;
          return (
            c_(n, e, function () {
              ((i = t[Gx]()),
                c_(
                  n,
                  e,
                  function () {
                    var t, e, r;
                    try {
                      ((e = (t = i.next()).value), (r = t.done));
                    } catch (t) {
                      return void n.error(t);
                    }
                    r ? n.complete() : n.next(e);
                  },
                  0,
                  !0
                ));
            }),
            function () {
              return nx(null == i ? void 0 : i.return) && i.return();
            }
          );
        });
      })(t, e);
    if (qx(t))
      return (function (t, e) {
        return d_(jx(t), e);
      })(t, e);
  }
  throw Hx(t);
}
function m_(t, e) {
  return e ? p_(t, e) : Xx(t);
}
function f_(t, e) {
  return rx(function (n, i) {
    var r = 0;
    n.subscribe(
      $x(i, function (n) {
        i.next(t.call(e, n, r++));
      })
    );
  });
}
var g_ = Array.isArray;
function v_(t) {
  return f_(function (e) {
    return (function (t, e) {
      return g_(e) ? t.apply(void 0, hx([], ux(e))) : t(e);
    })(t, e);
  });
}
function y_(t, e, n) {
  return (
    void 0 === n && (n = 1 / 0),
    nx(e)
      ? y_(function (n, i) {
          return f_(function (t, r) {
            return e(n, t, i, r);
          })(Xx(t(n, i)));
        }, n)
      : ('number' == typeof e && (n = e),
        rx(function (e, i) {
          return (function (t, e, n, i, r, s, a, o) {
            var l = [],
              c = 0,
              u = 0,
              h = !1,
              d = function () {
                !h || l.length || c || e.complete();
              },
              p = function (t) {
                return c < i ? m(t) : l.push(t);
              },
              m = function (t) {
                (s && e.next(t), c++);
                var o = !1;
                Xx(n(t, u++)).subscribe(
                  $x(
                    e,
                    function (t) {
                      (null == r || r(t), s ? p(t) : e.next(t));
                    },
                    function () {
                      o = !0;
                    },
                    void 0,
                    function () {
                      if (o)
                        try {
                          c--;
                          for (
                            var t = function () {
                              var t = l.shift();
                              a
                                ? c_(e, a, function () {
                                    return m(t);
                                  })
                                : m(t);
                            };
                            l.length && c < i;
                          )
                            t();
                          d();
                        } catch (t) {
                          e.error(t);
                        }
                    }
                  )
                );
              };
            return (
              t.subscribe(
                $x(e, p, function () {
                  ((h = !0), d());
                })
              ),
              function () {
                null == o || o();
              }
            );
          })(e, i, t, n);
        }))
  );
}
function x_(t) {
  return (void 0 === t && (t = 1 / 0), y_(zx, t));
}
function __() {
  return x_(1);
}
var b_ = vx(function (t) {
    return function () {
      (t(this), (this.name = 'ObjectUnsubscribedError'), (this.message = 'object unsubscribed'));
    };
  }),
  S_ = (function (t) {
    function e() {
      var e = t.call(this) || this;
      return (
        (e.closed = !1),
        (e.currentObservers = null),
        (e.observers = []),
        (e.isStopped = !1),
        (e.hasError = !1),
        (e.thrownError = null),
        e
      );
    }
    return (
      ax(e, t),
      (e.prototype.lift = function (t) {
        var e = new T_(this, this);
        return ((e.operator = t), e);
      }),
      (e.prototype._throwIfClosed = function () {
        if (this.closed) throw new b_();
      }),
      (e.prototype.next = function (t) {
        var e = this;
        Cx(function () {
          var n, i;
          if ((e._throwIfClosed(), !e.isStopped)) {
            e.currentObservers || (e.currentObservers = Array.from(e.observers));
            try {
              for (var r = cx(e.currentObservers), s = r.next(); !s.done; s = r.next()) {
                s.value.next(t);
              }
            } catch (t) {
              n = { error: t };
            } finally {
              try {
                s && !s.done && (i = r.return) && i.call(r);
              } finally {
                if (n) throw n.error;
              }
            }
          }
        });
      }),
      (e.prototype.error = function (t) {
        var e = this;
        Cx(function () {
          if ((e._throwIfClosed(), !e.isStopped)) {
            ((e.hasError = e.isStopped = !0), (e.thrownError = t));
            for (var n = e.observers; n.length; ) n.shift().error(t);
          }
        });
      }),
      (e.prototype.complete = function () {
        var t = this;
        Cx(function () {
          if ((t._throwIfClosed(), !t.isStopped)) {
            t.isStopped = !0;
            for (var e = t.observers; e.length; ) e.shift().complete();
          }
        });
      }),
      (e.prototype.unsubscribe = function () {
        ((this.isStopped = this.closed = !0), (this.observers = this.currentObservers = null));
      }),
      Object.defineProperty(e.prototype, 'observed', {
        get: function () {
          var t;
          return (null === (t = this.observers) || void 0 === t ? void 0 : t.length) > 0;
        },
        enumerable: !1,
        configurable: !0,
      }),
      (e.prototype._trySubscribe = function (e) {
        return (this._throwIfClosed(), t.prototype._trySubscribe.call(this, e));
      }),
      (e.prototype._subscribe = function (t) {
        return (this._throwIfClosed(), this._checkFinalizedStatuses(t), this._innerSubscribe(t));
      }),
      (e.prototype._innerSubscribe = function (t) {
        var e = this,
          n = this,
          i = n.hasError,
          r = n.isStopped,
          s = n.observers;
        return i || r
          ? bx
          : ((this.currentObservers = null),
            s.push(t),
            new _x(function () {
              ((e.currentObservers = null), xx(s, t));
            }));
      }),
      (e.prototype._checkFinalizedStatuses = function (t) {
        var e = this,
          n = e.hasError,
          i = e.thrownError,
          r = e.isStopped;
        n ? t.error(i) : r && t.complete();
      }),
      (e.prototype.asObservable = function () {
        var t = new Vx();
        return ((t.source = this), t);
      }),
      (e.create = function (t, e) {
        return new T_(t, e);
      }),
      e
    );
  })(Vx),
  T_ = (function (t) {
    function e(e, n) {
      var i = t.call(this) || this;
      return ((i.destination = e), (i.source = n), i);
    }
    return (
      ax(e, t),
      (e.prototype.next = function (t) {
        var e, n;
        null === (n = null === (e = this.destination) || void 0 === e ? void 0 : e.next) ||
          void 0 === n ||
          n.call(e, t);
      }),
      (e.prototype.error = function (t) {
        var e, n;
        null === (n = null === (e = this.destination) || void 0 === e ? void 0 : e.error) ||
          void 0 === n ||
          n.call(e, t);
      }),
      (e.prototype.complete = function () {
        var t, e;
        null === (e = null === (t = this.destination) || void 0 === t ? void 0 : t.complete) ||
          void 0 === e ||
          e.call(t);
      }),
      (e.prototype._subscribe = function (t) {
        var e, n;
        return null !== (n = null === (e = this.source) || void 0 === e ? void 0 : e.subscribe(t)) && void 0 !== n
          ? n
          : bx;
      }),
      e
    );
  })(S_);
var M_ = {
  connector: function () {
    return new S_();
  },
};
function w_(t, e) {
  void 0 === e && (e = M_);
  var n = e.connector;
  return rx(function (e, i) {
    var r,
      s = n();
    (Xx(
      t(
        ((r = s),
        new Vx(function (t) {
          return r.subscribe(t);
        }))
      )
    ).subscribe(i),
      i.add(e.subscribe(s)));
  });
}
function N_(t, e) {
  return (
    void 0 === e && (e = i_),
    rx(function (n, i) {
      var r = null,
        s = null,
        a = null,
        o = function () {
          if (r) {
            (r.unsubscribe(), (r = null));
            var t = s;
            ((s = null), i.next(t));
          }
        };
      function l() {
        var n = a + t,
          s = e.now();
        if (s < n) return ((r = this.schedule(void 0, n - s)), void i.add(r));
        o();
      }
      n.subscribe(
        $x(
          i,
          function (n) {
            ((s = n), (a = e.now()), r || ((r = e.schedule(l, t)), i.add(r)));
          },
          function () {
            (o(), i.complete());
          },
          void 0,
          function () {
            s = r = null;
          }
        )
      );
    })
  );
}
var A_ = new Vx(function (t) {
  return t.complete();
});
function C_(t) {
  return t <= 0
    ? function () {
        return A_;
      }
    : rx(function (e, n) {
        var i = 0;
        e.subscribe(
          $x(n, function (e) {
            ++i <= t && (n.next(e), t <= i && n.complete());
          })
        );
      });
}
function E_(t, e) {
  return e
    ? function (n) {
        return (function () {
          for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
          return __()(m_(t, l_(t)));
        })(
          e.pipe(
            C_(1),
            rx(function (t, e) {
              t.subscribe($x(e, Ax));
            })
          ),
          n.pipe(E_(t))
        );
      }
    : y_(function (e, n) {
        return Xx(t(e, n)).pipe(
          C_(1),
          (function (t) {
            return f_(function () {
              return t;
            });
          })(e)
        );
      });
}
function P_(t, e) {
  return rx(function (n, i) {
    var r = 0;
    n.subscribe(
      $x(i, function (n) {
        return t.call(e, n, r++) && i.next(n);
      })
    );
  });
}
var I_ = (function (t) {
  function e(e, n) {
    var i = t.call(this) || this;
    return (
      (i.source = e),
      (i.subjectFactory = n),
      (i._subject = null),
      (i._refCount = 0),
      (i._connection = null),
      ix(e) && (i.lift = e.lift),
      i
    );
  }
  return (
    ax(e, t),
    (e.prototype._subscribe = function (t) {
      return this.getSubject().subscribe(t);
    }),
    (e.prototype.getSubject = function () {
      var t = this._subject;
      return ((t && !t.isStopped) || (this._subject = this.subjectFactory()), this._subject);
    }),
    (e.prototype._teardown = function () {
      this._refCount = 0;
      var t = this._connection;
      ((this._subject = this._connection = null), null == t || t.unsubscribe());
    }),
    (e.prototype.connect = function () {
      var t = this,
        e = this._connection;
      if (!e) {
        e = this._connection = new _x();
        var n = this.getSubject();
        (e.add(
          this.source.subscribe(
            $x(
              n,
              void 0,
              function () {
                (t._teardown(), n.complete());
              },
              function (e) {
                (t._teardown(), n.error(e));
              },
              function () {
                return t._teardown();
              }
            )
          )
        ),
          e.closed && ((this._connection = null), (e = _x.EMPTY)));
      }
      return e;
    }),
    (e.prototype.refCount = function () {
      return rx(function (t, e) {
        var n = null;
        t._refCount++;
        var i = $x(e, void 0, void 0, void 0, function () {
          if (!t || t._refCount <= 0 || 0 < --t._refCount) n = null;
          else {
            var i = t._connection,
              r = n;
            ((n = null), !i || (r && i !== r) || i.unsubscribe(), e.unsubscribe());
          }
        });
        (t.subscribe(i), i.closed || (n = t.connect()));
      })(this);
    }),
    e
  );
})(Vx);
function R_(t) {
  return t
    ? function (e) {
        return w_(t)(e);
      }
    : function (t) {
        return (function (t, e) {
          var n = nx(t)
            ? t
            : function () {
                return t;
              };
          return nx(e)
            ? w_(e, { connector: n })
            : function (t) {
                return new I_(t, n);
              };
        })(new S_())(t);
      };
}
function L_(t, e) {
  return rx(function (n, i) {
    var r = null,
      s = 0,
      a = !1,
      o = function () {
        return a && !r && i.complete();
      };
    n.subscribe(
      $x(
        i,
        function (n) {
          null == r || r.unsubscribe();
          var a = 0,
            l = s++;
          Xx(t(n, l)).subscribe(
            (r = $x(
              i,
              function (t) {
                return i.next(e ? e(n, t, l, a++) : t);
              },
              function () {
                ((r = null), o());
              }
            ))
          );
        },
        function () {
          ((a = !0), o());
        }
      )
    );
  });
}
function D_(t) {
  return rx(function (e, n) {
    (Xx(t).subscribe(
      $x(
        n,
        function () {
          return n.complete();
        },
        Ax
      )
    ),
      !n.closed && e.subscribe(n));
  });
}
function O_(t, e, n) {
  var i = nx(t) || e || n ? { next: t, error: e, complete: n } : t;
  return i
    ? rx(function (t, e) {
        var n;
        null === (n = i.subscribe) || void 0 === n || n.call(i);
        var r = !0;
        t.subscribe(
          $x(
            e,
            function (t) {
              var n;
              (null === (n = i.next) || void 0 === n || n.call(i, t), e.next(t));
            },
            function () {
              var t;
              ((r = !1), null === (t = i.complete) || void 0 === t || t.call(i), e.complete());
            },
            function (t) {
              var n;
              ((r = !1), null === (n = i.error) || void 0 === n || n.call(i, t), e.error(t));
            },
            function () {
              var t, e;
              (r && (null === (t = i.unsubscribe) || void 0 === t || t.call(i)),
                null === (e = i.finalize) || void 0 === e || e.call(i));
            }
          )
        );
      })
    : zx;
}
class U_ extends Ws {
  isDepthPeelingMaterial = !0;
  _globalUniforms;
  origTransparent;
  origOpacity;
  get transparent() {
    return this._globalUniforms && void 0 !== this._globalUniforms.globalTransparent
      ? this._globalUniforms.globalTransparent
      : this.origTransparent;
  }
  set transparent(t) {
    this.origTransparent = t;
  }
  get opacity() {
    return this.origOpacity;
  }
  set opacity(t) {
    ((this.origOpacity = t),
      !this._globalUniforms?.globalOpacity && this.uniforms?.opacity && (this.uniforms.opacity.value = t));
  }
  updateTransparency() {
    if (this._globalUniforms) {
      this._globalUniforms.globalOpacity &&
        (this.uniforms.opacity.value = this.origOpacity * this._globalUniforms.globalOpacity.value);
      const t = this.origTransparent || void 0 !== this._globalUniforms.globalTransparent;
      ((this.uniforms.transparent.value = Number(t)), (this.blending = t ? 1 : 0));
    }
  }
  constructor(t, e) {
    (super(t),
      (this._globalUniforms = e),
      (this.origOpacity = t.uniforms.opacity.value),
      (this.origTransparent = t.transparent),
      delete this.transparent,
      delete this.opacity);
  }
}
class z_ extends U_ {
  isWVMaterial = !0;
  setIntersection(t) {
    ((this.clipIntersection = t), (this.needsUpdate = !0));
  }
  get color() {
    return this.uniforms.diffuse.value;
  }
  set color(t) {
    this.uniforms.diffuse.value = t;
  }
  constructor(t, e) {
    (super(t, e), (this.clipping = !0), (this.lights = !1));
  }
  clone() {
    throw new Error('Material is not cloneable');
  }
  copy(t) {
    throw new Error('Material can not be copied');
  }
}
class V_ extends z_ {
  get isPointsMaterial() {
    if (!this.sizeAttenuation && this.offset) {
      const t = this.uniforms.viewSize.value.y;
      this.uniforms.offset.value.copy(this.offset).multiplyScalar(window.devicePixelRatio / t);
    } else this.offset && this._parameters.map.image && this.uniforms.offset.value.copy(this.offset);
    return (
      !!this._globalUniforms.xrEnabled !== this.xrEnabled && (this.xrEnabled = !!this._globalUniforms.xrEnabled),
      this.updateTransparency(),
      !1
    );
  }
  offset;
  sizeAttenuation;
  get size() {
    return this.uniforms.size.value;
  }
  set xrEnabled(t) {
    ((this.defines.XR_ENABLED = t), (this.needsUpdate = !0));
  }
  get xrEnabled() {
    return !!this.defines.XR_ENABLED;
  }
  _parameters;
  constructor(t, e) {
    const i = Object.assign(
        Gs.clone(va.points.uniforms),
        {
          diffuse: { value: new $r(t.color) },
          map: { type: 't', value: t.map },
          offset: { value: new n() },
          size: { value: t.size },
          opacity: { value: t.opacity ?? 1 },
          transparent: { value: t.transparent ?? !1 },
        },
        e
      ),
      r = Object.assign(
        {
          uniforms: i,
          defines: {
            USE_MAP: t.useTexture ?? !0,
            USE_POINTUV: void 0 === t.usePointUv || t.usePointUv,
            USE_SIZEBUFFER: !!t.useSizeBuffer,
            USE_ROTATIONBUFFER: !!t.useRotationBuffer,
            RED_FORMAT: !(!t.map || t.map.format !== Qt),
            XR_ENABLED: !!e.xrEnabled,
          },
          vertexShader:
            '\n    uniform float size;\n    uniform float pixelRatio;\n    uniform vec2 offset;\n    uniform vec2 viewSize;\n\n    attribute vec3 instancePosition;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    #ifdef USE_POINTUV\n        attribute vec4 pointUv;\n    #else\n        vec4 pointUv = vec4(0.0, 0.0, 1.0, 1.0);\n    #endif\n    #ifdef USE_SIZEBUFFER\n        attribute vec4 pointSize;\n    #endif\n    #ifdef USE_ROTATIONBUFFER\n        attribute float rotation;\n    #endif\n    \n    varying vec2 vUv;\n\n    #include <common>\n    #include <clipping_planes_pars_vertex>\n\n    vec2 getVertexValue(vec4 pointValue, int index) {\n        if (index == 0)         return vec2(pointValue.z, pointValue.w);\n        else if (index == 1)    return vec2(pointValue.z, pointValue.y);\n        else if (index == 2)    return vec2(pointValue.x, pointValue.y);\n        else                    return vec2(pointValue.x, pointValue.w);\n    }\n    \n    mat4 getLookAtMatrix(vec3 eye, vec3 target, vec3 up) {\n        vec3 zAxis = normalize(eye - target);\n        vec3 xAxis = normalize(cross(up, zAxis));\n        vec3 yAxis = normalize(cross(zAxis, xAxis));\n        \n        return mat4(\n            vec4(xAxis, 0.0),\n            vec4(yAxis, 0.0),\n            vec4(zAxis, 0.0),\n            vec4(0.0, 0.0, 0.0, 1.0)\n        );\n    }\n\n    void main() {\n\n        /*\n         * (-1,1)   2---1  (1,1)\n         *          |  |\n         * (-1,-1)  3---0  (1,-1)\n         */\n        int localIndex = gl_VertexID % 6;\n        if (localIndex == 3) localIndex = 0;\n        if (localIndex == 4) localIndex = 2;\n        if (localIndex == 5) localIndex = 3;\n        \n        #ifdef USE_COLOR\n            vColor = color;\n        #endif\n        \n        #ifdef USE_SIZEBUFFER\n            vec2 vertexOffset = 2.0 * getVertexValue(pointSize, localIndex);\n            vertexOffset = vec2(vertexOffset.x, -vertexOffset.y);\n        #else\n            vec2 vertexOffset = position.xy * size;\n        #endif\n\n        #ifdef USE_ROTATIONBUFFER\n            vec2 rot = vec2(cos(rotation), sin(rotation));\n            mat2 rotationMatrix = mat2(rot.x, -rot.y, rot.y, rot.x);\n            vertexOffset = rotationMatrix * vertexOffset;\n        #endif\n\n        #ifndef XR_ENABLED\n            vec4 mvPosition = modelViewMatrix * vec4(instancePosition, 1.0);\n            vec4 pointPos = projectionMatrix * mvPosition;\n        \n            #ifdef USE_SIZEATTENUATION\n                vertexOffset *= vec2(viewSize.y / viewSize.x, 1.0) * projectionMatrix[1][1];\n            #else\n                vertexOffset *= pixelRatio / viewSize;\n                pointPos /= pointPos.w;\n        \n                // Make screen position pixel perfect\n                vec2 screenPos = 0.5 * (pointPos.xy + 1.0) * viewSize;\n                // Round to the nearest pixel center\n                screenPos = round(screenPos);\n                // Convert back to clip space\n                pointPos.xy = (screenPos / viewSize) * 2.0 - 1.0;\n            #endif\n\n            pointPos.xy += offset * pointPos.w + vertexOffset;\n            gl_Position = pointPos;\n        #else\n            /**\n             * In XR, screen space is perceived differently. It makes more sense to define billboards as positioned and\n             * oriented in world-space, but facing the camera while respecting the up direction (no roll).\n             */\n\n            vec4 instanceWorldPosition = modelMatrix * vec4(instancePosition, 1.0);\n            instanceWorldPosition /= instanceWorldPosition.w;\n    \n            #ifdef USE_SIZEATTENUATION\n                // Vertex offset is already in world space, no need to do anything further.\n            #else\n                float fov = atan(1.0 / projectionMatrix[1][1]) * 2.0;\n                float r = distance(instanceWorldPosition.xyz, cameraPosition);\n                vec2 viewRatio = vertexOffset / viewSize;\n                vec2 worldOffsetSize = fov * r * viewRatio;\n    \n                // Find the world-space billboard size that will yield our desired screen-space size:\n                vertexOffset = 0.5 * worldOffsetSize * pixelRatio * vec2(viewSize.x / viewSize.y, 1.0);\n            #endif\n\n            mat4 lookAtMatrix = getLookAtMatrix(cameraPosition, instanceWorldPosition.xyz, vec3(0.0, 0.0, 1.0));\n            vec4 worldOffset = lookAtMatrix * vec4(vertexOffset.x, vertexOffset.y, 0.0, 1.0);\n            vec4 vertexWorldPos = instanceWorldPosition + vec4(worldOffset.xyz, 0.0);\n            vec4 vertexPos = projectionMatrix * viewMatrix * vertexWorldPos;\n            vertexPos /= vertexPos.w;\n            \n            gl_Position = vertexPos;\n        #endif\n        \n        vUv = getVertexValue(pointUv, localIndex);\n        vUv = vec2(vUv.x, 1.0 - vUv.y); // Correction\n\n        #include <clipping_planes_vertex>\n    }\n',
          fragmentShader:
            '\n    #include <clipping_planes_pars_fragment>\n    #include <depth_peeling_pars_fragment>\n\n    uniform vec3 diffuse;\n    uniform float opacity;\n    uniform sampler2D map;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    \n    varying vec2 vUv;\n    \n    void main() {\n        #include <clipping_planes_fragment>\n        #include <depth_peeling_fragment>\n\n        vec4 diffuseColor = vec4(diffuse, opacity);\n        #ifdef USE_COLOR\n            diffuseColor.rgb *= vColor;\n        #endif\n        \n        #ifdef USE_MAP\n            vec4 mapTexel = texture2D(map, vUv);\n            #ifdef RED_FORMAT\n                mapTexel = vec4(vec3(1.0), mapTexel.r);\n            #endif\n            diffuseColor *= mapTexel;\n        #endif\n        \n        if (diffuseColor.a <= 0.0)\n            discard; // better selection effect\n\n        gl_FragColor = diffuseColor;\n    }\n',
        },
        t
      );
    (delete r.color,
      delete r.map,
      delete r.size,
      delete r.sizeAttenuation,
      delete r.useTexture,
      delete r.usePointUv,
      delete r.useSizeBuffer,
      delete r.useRotationBuffer,
      delete r.offset,
      delete r.flipY,
      super(r, e),
      (this._parameters = t),
      (this.offset = t.offset),
      (this.sizeAttenuation = t.sizeAttenuation),
      (this.alphaTest = 0.001),
      (this.side = 2));
  }
  clone() {
    const t = new V_(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
}
class F_ extends Og {
  isWeb3DNodeMaterial = !0;
  uniforms = {};
  constructor(t) {
    super(t);
  }
  addUniform(t, e, n) {
    (e instanceof wi && (n = 'texture'), (this.uniforms[t] = pc(e, n).label(t)));
  }
  getUniformsList() {
    return [...Object.values(this.uniforms)];
  }
}
class k_ extends F_ {
  offset;
  useSizeBuffer;
  usePointUv;
  redFormat;
  _parameters;
  _globalUniforms;
  constructor(t, e) {
    const n = Object.assign({}, t);
    (delete n.color,
      delete n.map,
      delete n.size,
      delete n.sizeAttenuation,
      delete n.usePointUv,
      delete n.useSizeBuffer,
      delete n.useRotationBuffer,
      delete n.offset,
      delete n.flipY,
      super(n),
      (this._parameters = t),
      (this._globalUniforms = e),
      (this.offset = t.offset),
      (this.useSizeBuffer = !!t.useSizeBuffer),
      (this.usePointUv = void 0 === t.usePointUv || t.usePointUv),
      (this.redFormat = !(!t.map || t.map.format !== Qt)),
      (this.alphaTest = 0.001),
      (this.side = 2),
      this.addUniform('map', t.map, 'texture'),
      this.addUniform('sizeAttenuation', +t.sizeAttenuation || 0),
      this.addUniform('diffuse', new $r(t.color)),
      this.addUniform('size', t.size || 0),
      this.addUniform('opacity', t.opacity ?? 1),
      this.addUniform('viewSize', e.viewSize.value),
      this.addUniform('pixelRatio', e.pixelRatio.value));
    const i = Ty(this.getVertexShader(), [...this.getUniformsList(), Pd]),
      r = {
        position: ad('position', Xa.VECTOR3),
        instancePosition: ad('instancePosition', Xa.VECTOR3),
        pointSize: ad('pointSize', Xa.VECTOR4),
        pointUv: ad('pointUv', Xa.VECTOR4),
        vertexIndex: ef,
        modelViewMatrix: Qd,
      };
    this.vertexNode = i(r);
    const s = Ty(this.getFragmentShader(), this.getUniformsList());
    ((this.colorNode = s({ vUv: xh(ol(), 'vUv') })), (this.side = 2));
  }
  get sizeAttenuation() {
    return 1 === this.uniforms.sizeAttenuation.value;
  }
  set sizeAttenuation(t) {
    this.uniforms.sizeAttenuation.value = +t;
  }
  clone() {
    const t = new k_(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
  getVertexShader() {
    return `\n            fn mainPosition(\n                position: vec3<f32>,\n                instancePosition: vec3<f32>,\n                ${this.useSizeBuffer ? 'pointSize: vec4<f32>,' : ''}\n                ${this.usePointUv ? 'pointUv: vec4<f32>,' : ''}\n                vertexIndex: u32,\n                modelViewMatrix: mat4x4<f32>\n            ) -> vec4<f32> {\n                var U = object;\n                \n                 /*\n                 * (-1,1)   2---1  (1,1)\n                 *          |  |\n                 * (-1,-1)  3---0  (1,-1)\n                 */\n                var localIndex = vertexIndex % 6;\n                if (localIndex == 3) { localIndex = 0; }\n                if (localIndex == 4) { localIndex = 2; }\n                if (localIndex == 5) { localIndex = 3; }\n                \n                var mvPosition: vec4<f32> = modelViewMatrix * vec4(instancePosition, 1);\n                var pointPos: vec4<f32> = render.cameraProjectionMatrix * mvPosition;\n                \n                var vertexOffset: vec2<f32>;\n                ${this.useSizeBuffer ? 'vertexOffset = 2 * getVertexValue(pointSize, localIndex);\n                    vertexOffset.y = -vertexOffset.y;' : 'vertexOffset = position.xy * U.size;'}\n                \n                if (U.sizeAttenuation == 1) {\n                    vertexOffset *= vec2(U.viewSize.y / U.viewSize.x, 1) * render.cameraProjectionMatrix[1][1] / pointPos.w;\n                } else {\n                    vertexOffset *= U.pixelRatio / U.viewSize;\n                }\n                \n                pointPos /= pointPos.w;\n                \n                ${this.usePointUv ? '' : 'var pointUv = vec4<f32>(0, 0, 1, 1);'}\n                varyings.vUv = getVertexValue(pointUv, localIndex);\n                    \n                return pointPos + vec4<f32>(vertexOffset, 0, 0);\n            }\n            \n            fn getVertexValue(pointValue: vec4<f32>, index: u32) -> vec2<f32> {\n                switch index {\n                    case 0: { return vec2(pointValue.z, pointValue.w); }\n                    case 1: { return vec2(pointValue.z, pointValue.y); }\n                    case 2: { return vec2(pointValue.x, pointValue.y); }\n                    default: { return vec2(pointValue.x, pointValue.w); }\n                }\n            }\n        `;
  }
  getFragmentShader() {
    return `\n            fn mainColor(vUv: vec2<f32>) -> vec4<f32> {\n                var U = object;\n                var diffuseColor = vec4<f32>(U.diffuse, U.opacity);\n                var mapTexel = textureSample(map, map_sampler, vUv);\n                ${this.redFormat ? 'mapTexel = vec4<f32>(1, 1, 1, mapTexel.r);' : ''}\n                diffuseColor *= mapTexel;\n                if (diffuseColor.a <= 0) { discard; } // better selection effect\n                return diffuseColor;\n            }\n        `;
  }
}
function B_(t) {
  const e = t.min.x === 1 / 0 ? new Jn(-50, -50, -50) : t.min,
    n = t.max.x === -1 / 0 ? new Jn(50, 50, 50) : t.max,
    i = [];
  return (
    i.push(new Jn(n.x, n.y, n.z)),
    i.push(new Jn(e.x, n.y, n.z)),
    i.push(new Jn(e.x, e.y, n.z)),
    i.push(new Jn(n.x, e.y, n.z)),
    i.push(new Jn(n.x, n.y, e.z)),
    i.push(new Jn(e.x, n.y, e.z)),
    i.push(new Jn(e.x, e.y, e.z)),
    i.push(new Jn(n.x, e.y, e.z)),
    i
  );
}
function H_(t, e, i) {
  let r;
  return (
    (r = Math.abs(t.x) < 0.002 && Math.abs(t.y) < 0.002 ? (t.z > 0 ? Math.PI + G_(e) : G_(e)) : Math.atan2(t.y, t.x)),
    i || (i = new n()),
    i.set(Math.acos(t.z), r)
  );
}
function G_(t) {
  if (0 === t.x) return t.y > 0 ? Math.PI / 2 : -Math.PI / 2;
  if (0 === t.y) return t.x > 0 ? 0 : Math.PI;
  {
    const e = Math.atan2(Math.abs(t.y), Math.abs(t.x));
    return t.x < 0 ? (t.y < 0 ? e + Math.PI : e + Math.PI / 2) : t.y < 0 ? e + 1.5 * Math.PI : e;
  }
}
function W_(t, e) {
  return e.set(Math.sin(t.x) * Math.cos(t.y), Math.sin(t.x) * Math.sin(t.y), Math.cos(t.x)).normalize();
}
function j_(t, e) {
  const n = new Jn().subVectors(t.origin, e.origin),
    i = -t.direction.dot(e.direction),
    r = n.dot(t.direction);
  n.length();
  const s = Math.abs(1 - i * i);
  let a;
  if (s >= 0) {
    a = (i * -n.dot(e.direction) - r) * (1 / s);
  } else a = -r;
  return new Jn().copy(t.origin).add(t.direction.multiplyScalar(a));
}
function q_(t) {
  return createImageBitmap(t, { imageOrientation: 'flipY' });
}
const X_ = new Jn(),
  Y_ = new Jn();
function $_(t, e, n, i) {
  const r = new zs(t, e);
  return (
    (function (t, e, n) {
      t.renderOrder = 1;
      let i;
      (t.traverse((t) => {
        t instanceof zs && (i = t);
      }),
        (i.onBeforeRender = () => {
          let i = e.camera.getProjectionCompensatingScale(
            t.getWorldPosition(X_).distanceTo(e.camera.getWorldPosition(Y_))
          );
          (n && (i = n(i)), t.scale.set(i, i, i), t.updateMatrixWorld(!0));
        }));
    })(r, n, i),
    r
  );
}
function Z_(t, e) {
  const n = new wi();
  return (
    (n.premultiplyAlpha = !1),
    (n.generateMipmaps = !1),
    (n.minFilter = It),
    (n.magFilter = It),
    (n.wrapS = Mt),
    (n.wrapT = Mt),
    (async () => {
      ((n.image = await createImageBitmap(await (await fetch(t)).blob(), {
        imageOrientation: 'flipY',
        premultiplyAlpha: 'none',
      })),
        (n.needsUpdate = !0),
        e && e(n.image.width / n.image.height));
    })(),
    n
  );
}
function J_(t, e, n, i) {
  const r = {
    size: n,
    sizeAttenuation: !1,
    map: e || null,
    depthTest: !1,
    transparent: !0,
    color: i || null,
    usePointUv: !1,
  };
  return t.renderingManager.isWebgpu()
    ? new k_(r, t.renderingManager.uniforms)
    : new V_(r, t.renderingManager.uniforms);
}
var K_ = ['addListener', 'removeListener'],
  Q_ = ['addEventListener', 'removeEventListener'],
  tb = ['on', 'off'];
function eb(t, e, n, i) {
  if ((nx(n) && ((i = n), (n = void 0)), i)) return eb(t, e, n).pipe(v_(i));
  var r = ux(
      (function (t) {
        return nx(t.addEventListener) && nx(t.removeEventListener);
      })(t)
        ? Q_.map(function (i) {
            return function (r) {
              return t[i](e, r, n);
            };
          })
        : (function (t) {
              return nx(t.addListener) && nx(t.removeListener);
            })(t)
          ? K_.map(nb(t, e))
          : (function (t) {
                return nx(t.on) && nx(t.off);
              })(t)
            ? tb.map(nb(t, e))
            : [],
      2
    ),
    s = r[0],
    a = r[1];
  if (!s && fx(t))
    return y_(function (t) {
      return eb(t, e, n);
    })(Xx(t));
  if (!s) throw new TypeError('Invalid event target');
  return new Vx(function (t) {
    var e = function () {
      for (var e = [], n = 0; n < arguments.length; n++) e[n] = arguments[n];
      return t.next(1 < e.length ? e : e[0]);
    };
    return (
      s(e),
      function () {
        return a(e);
      }
    );
  });
}
function nb(t, e) {
  return function (n) {
    return function (i) {
      return t[n](e, i);
    };
  };
}
function ib() {
  for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
  var n = l_(t),
    i = (function (t, e) {
      return 'number' == typeof o_(t) ? t.pop() : e;
    })(t, 1 / 0),
    r = t;
  return r.length ? (1 === r.length ? Xx(r[0]) : x_(i)(m_(r, n))) : A_;
}
class rb {
  picker;
  container;
  pointerDown$;
  #t;
  pointerMove$;
  #e;
  pointerUp$;
  #n;
  wheel$;
  gesture$;
  zoom$;
  contextMenu$;
  keyDown$;
  keyUp$;
  xrController$;
  #i = [];
  constructor(t, e) {
    ((this.picker = t), (this.container = e));
    const n = { passive: !1 };
    let i;
    const r = (t) => {
      const e = performance.now();
      return (
        'undefined' != typeof TouchEvent && t instanceof TouchEvent && (i = e),
        !('undefined' != typeof MouseEvent && t instanceof MouseEvent) || void 0 === i || e - i > 1e3
      );
    };
    ((this.#t = ib(eb(e, 'mousedown', n), eb(e, 'touchstart', n)).pipe(
      P_(r),
      O_((t) => {
        t.cancelable && t.preventDefault();
      }),
      f_((t) => this.convertEventToPointerInput(t))
    )),
      (this.#e = ib(eb(window, 'mousemove', n), eb(e, 'touchmove', n)).pipe(
        P_(r),
        f_((t) => this.convertEventToPointerInput(t)),
        R_()
      )),
      this.#i.push(this.#e.connect()),
      (this.#n = ib(eb(e, 'mouseup', n), eb(e, 'touchend', n)).pipe(
        P_(r),
        f_((t) => this.convertEventToPointerInput(t))
      )),
      (this.pointerDown$ = this.#t.pipe(R_())),
      this.#i.push(this.pointerDown$.connect()),
      (this.pointerMove$ = this.#e.pipe(R_())),
      this.#i.push(this.pointerMove$.connect()),
      (this.pointerUp$ = this.#n.pipe(R_())),
      this.#i.push(this.pointerUp$.connect()),
      (this.wheel$ = eb(e, 'wheel', n).pipe(
        f_((t) => this.fromWheelToScrollEvent(t)),
        R_()
      )),
      this.#i.push(this.wheel$.connect()),
      (this.gesture$ = ib(eb(e, 'gesturestart', n), eb(e, 'gesturechange', n), eb(e, 'gestureend', n)).pipe(
        f_((t) => this.fromGestureToScrollEvent(t)),
        R_()
      )),
      this.#i.push(this.gesture$.connect()),
      (this.zoom$ = 'TouchEvent' in window ? this.wheel$ : ib(this.wheel$, this.gesture$)));
    const s = (t) => {
      const e = t,
        n = e.composedPath()[0];
      return (
        !e.repeat &&
        (!n ||
          !n.tagName ||
          ('text-element' !== n.tagName.toLowerCase() &&
            'input' !== n.tagName.toLowerCase() &&
            'textarea' !== n.tagName.toLowerCase() &&
            'true' !== n.contentEditable))
      );
    };
    ((this.keyDown$ = eb(window, 'keydown', n).pipe(P_(s), R_())),
      this.#i.push(this.keyDown$.connect()),
      (this.keyUp$ = eb(window, 'keyup', n).pipe(P_(s), R_())),
      this.#i.push(this.keyUp$.connect()),
      (this.contextMenu$ = eb(e, 'contextmenu', n)),
      this.#i.push(
        this.contextMenu$.subscribe((t) => {
          t.preventDefault();
        })
      ),
      (this.xrController$ = eb(e, 'xrControllerEvent', n).pipe(
        f_((t) => t.detail),
        R_()
      )),
      this.#i.push(this.xrController$.connect()));
  }
  clampScrollSpeed(t) {
    return ((t = 0 === t ? 0 : t > 0 ? Math.max(t, 0.3) : Math.min(t, -0.3)), Math.min(Math.max(t, -2), 2));
  }
  fromWheelToScrollEvent(t) {
    t.preventDefault();
    const e = t.deltaY + t.deltaX,
      n = t.ctrlKey
        ? e / 25
        : t.deltaMode === WheelEvent.DOM_DELTA_PIXEL
          ? e / 100
          : t.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? e / 3
            : t.deltaMode === WheelEvent.DOM_DELTA_PAGE
              ? 80 * e
              : 0;
    return {
      speed: this.clampScrollSpeed(n),
      x: t.x,
      y: t.y,
      screenX: t.screenX,
      screenY: t.screenY,
      originalEvent: t,
    };
  }
  fromGestureToScrollEvent(t) {
    t.preventDefault();
    return { speed: 1 - t.scale, x: t.clientX, y: t.clientY, screenX: t.clientX, screenY: t.clientY, originalEvent: t };
  }
  set cursor(t) {
    this.container.style.cursor = t || 'default';
  }
  get cursor() {
    return this.container.style.cursor || 'default';
  }
  convertEventToPointerInput(t) {
    const e = {
      x: 0,
      y: 0,
      screenX: 0,
      screenY: 0,
      originalEvent: t,
      isTouch: 'undefined' != typeof TouchEvent && t instanceof TouchEvent,
    };
    if ('undefined' != typeof TouchEvent && t instanceof TouchEvent) {
      const n = (function (t) {
        const e = { x: 0, y: 0 },
          n = 0 !== t.touches.length ? t.touches : t.changedTouches;
        for (const t of n) ((e.x += t.clientX), (e.y += t.clientY));
        return ((e.x /= n.length), (e.y /= n.length), e);
      })(t);
      ((e.x = n.x), (e.y = n.y), (e.screenX = n.x), (e.screenY = n.y), (e.touchCount = t.touches.length));
    } else
      'undefined' != typeof MouseEvent &&
        t instanceof MouseEvent &&
        ((e.x = t.x),
        (e.y = t.y),
        (e.screenX = t.screenX),
        (e.screenY = t.screenY),
        (e.mouseButton = t.button),
        (e.anyMouseButtonDown = 0 !== t.buttons));
    return e;
  }
  createTapObservable(t) {
    return this.pointerDown$.pipe(
      P_(sb(t)),
      L_((e) =>
        this.pointerUp$.pipe(
          P_(sb(t ? { button: t.button, touchCount: 0 } : void 0)),
          D_(
            this.pointerMove$.pipe(
              (function (t, e) {
                void 0 === e && (e = i_);
                var n = a_(t, e);
                return E_(function () {
                  return n;
                });
              })(150)
            )
          ),
          P_((t) => ub(e, t) < 12),
          f_((t) => ((e.originalEvent2 = t.originalEvent), e))
        )
      )
    );
  }
  createSnappedTapObservable(t, e) {
    return this.createTapObservable(e).pipe(
      y_(async (e) => (e.isTouch && (await t.calculateIntersection(e)), (e.intersection = t.intersection), e)),
      P_(lb)
    );
  }
  createDoubleTapObservable(t) {
    return this.createMultiClickObservable(t).pipe(
      P_((t) => 2 === t.length),
      f_((t) => t[0])
    );
  }
  createMultiClickObservable(t) {
    const e = this.createTapObservable(t);
    return e.pipe(
      ((n = e.pipe(N_(250))),
      rx(function (t, e) {
        var i = [];
        return (
          t.subscribe(
            $x(
              e,
              function (t) {
                return i.push(t);
              },
              function () {
                (e.next(i), e.complete());
              }
            )
          ),
          Xx(n).subscribe(
            $x(
              e,
              function () {
                var t = i;
                ((i = []), e.next(t));
              },
              Ax
            )
          ),
          function () {
            i = null;
          }
        );
      }))
    );
    var n;
  }
  createDragObservable(t, e, n, i) {
    let r;
    return this.pointerDown$.pipe(
      P_((e) => ab(e, t)),
      y_(async (t) => ((r = performance.now()), e(t))),
      y_((e) =>
        this.pointerMove$.pipe(
          D_(ob(this, t).pipe(O_(i))),
          P_((t) => ub(e, t) >= 12 || performance.now() - r > 150),
          O_(n)
        )
      )
    );
  }
  createPinchObservable(t, e) {
    return this.pointerDown$.pipe(
      P_((t) => t.touchCount >= 2),
      O_((e) => t(e, ub(e.originalEvent.touches[0], e.originalEvent.touches[1]))),
      y_(() =>
        this.pointerMove$.pipe(
          P_((t) => t.touchCount >= 2),
          f_((t) => e(t, ub(t.originalEvent.touches[0], t.originalEvent.touches[1]))),
          D_(this.pointerUp$)
        )
      )
    );
  }
  createLongTapObservable(t) {
    return this.pointerDown$.pipe(
      P_((e) => ab(e, t)),
      L_((t) =>
        a_(1e3).pipe(
          D_(ib(this.pointerUp$, this.pointerMove$)),
          f_(() => t)
        )
      )
    );
  }
  dispose() {
    (this.#i.forEach((t) => t.unsubscribe()), (this.#i.length = 0));
  }
}
const sb = (t) => (e) => ab(e, t);
function ab(t, e) {
  return !e || (t.mouseButton === e.button && !t.isTouch) || (t.touchCount === e.touchCount && t.isTouch);
}
const ob = (t, e) =>
    ib(
      t.pointerUp$.pipe(P_((t) => t.mouseButton === e.button || (t.touchCount !== e.touchCount && t.isTouch))),
      t.pointerMove$.pipe(
        P_((t) => (!t.isTouch && !t.anyMouseButtonDown) || (t.isTouch && t.touchCount !== e.touchCount))
      )
    ),
  lb = (t) => !(!t || !t.intersection),
  cb = (t, e) => async (i) => ((i.intersection = await t.pick(new n(i.x, i.y), e)), i);
function ub(t, e) {
  const n = t,
    i = e,
    r = n.clientX ?? n.x,
    s = n.clientY ?? n.y,
    a = i.clientX ?? i.x,
    o = i.clientY ?? i.y;
  return Math.sqrt(Math.pow(r - a, 2) + Math.pow(s - o, 2));
}
var hb,
  db = {};
var pb,
  mb,
  fb =
    (hb ||
      ((hb = 1),
      (pb = db),
      Object.defineProperty(pb, '__esModule', { value: !0 }),
      ((mb = pb.Key || (pb.Key = {})).Unidentified = 'Unidentified'),
      (mb.Alt = 'Alt'),
      (mb.AltGraph = 'AltGraph'),
      (mb.CapsLock = 'CapsLock'),
      (mb.Control = 'Control'),
      (mb.Fn = 'Fn'),
      (mb.FnLock = 'FnLock'),
      (mb.Hyper = 'Hyper'),
      (mb.Meta = 'Meta'),
      (mb.NumLock = 'NumLock'),
      (mb.ScrollLock = 'ScrollLock'),
      (mb.Shift = 'Shift'),
      (mb.Super = 'Super'),
      (mb.Symbol = 'Symbol'),
      (mb.SymbolLock = 'SymbolLock'),
      (mb.Enter = 'Enter'),
      (mb.Tab = 'Tab'),
      (mb.ArrowDown = 'ArrowDown'),
      (mb.ArrowLeft = 'ArrowLeft'),
      (mb.ArrowRight = 'ArrowRight'),
      (mb.ArrowUp = 'ArrowUp'),
      (mb.End = 'End'),
      (mb.Home = 'Home'),
      (mb.PageDown = 'PageDown'),
      (mb.PageUp = 'PageUp'),
      (mb.Backspace = 'Backspace'),
      (mb.Clear = 'Clear'),
      (mb.Copy = 'Copy'),
      (mb.CrSel = 'CrSel'),
      (mb.Cut = 'Cut'),
      (mb.Delete = 'Delete'),
      (mb.EraseEof = 'EraseEof'),
      (mb.ExSel = 'ExSel'),
      (mb.Insert = 'Insert'),
      (mb.Paste = 'Paste'),
      (mb.Redo = 'Redo'),
      (mb.Undo = 'Undo'),
      (mb.Accept = 'Accept'),
      (mb.Again = 'Again'),
      (mb.Attn = 'Attn'),
      (mb.Cancel = 'Cancel'),
      (mb.ContextMenu = 'ContextMenu'),
      (mb.Escape = 'Escape'),
      (mb.Execute = 'Execute'),
      (mb.Find = 'Find'),
      (mb.Finish = 'Finish'),
      (mb.Help = 'Help'),
      (mb.Pause = 'Pause'),
      (mb.Play = 'Play'),
      (mb.Props = 'Props'),
      (mb.Select = 'Select'),
      (mb.ZoomIn = 'ZoomIn'),
      (mb.ZoomOut = 'ZoomOut'),
      (mb.BrightnessDown = 'BrightnessDown'),
      (mb.BrightnessUp = 'BrightnessUp'),
      (mb.Eject = 'Eject'),
      (mb.LogOff = 'LogOff'),
      (mb.Power = 'Power'),
      (mb.PowerOff = 'PowerOff'),
      (mb.PrintScreen = 'PrintScreen'),
      (mb.Hibernate = 'Hibernate'),
      (mb.Standby = 'Standby'),
      (mb.WakeUp = 'WakeUp'),
      (mb.AllCandidates = 'AllCandidates'),
      (mb.Alphanumeric = 'Alphanumeric'),
      (mb.CodeInput = 'CodeInput'),
      (mb.Compose = 'Compose'),
      (mb.Convert = 'Convert'),
      (mb.Dead = 'Dead'),
      (mb.FinalMode = 'FinalMode'),
      (mb.GroupFirst = 'GroupFirst'),
      (mb.GroupLast = 'GroupLast'),
      (mb.GroupNext = 'GroupNext'),
      (mb.GroupPrevious = 'GroupPrevious'),
      (mb.ModeChange = 'ModeChange'),
      (mb.NextCandidate = 'NextCandidate'),
      (mb.NonConvert = 'NonConvert'),
      (mb.PreviousCandidate = 'PreviousCandidate'),
      (mb.Process = 'Process'),
      (mb.SingleCandidate = 'SingleCandidate'),
      (mb.HangulMode = 'HangulMode'),
      (mb.HanjaMode = 'HanjaMode'),
      (mb.JunjaMode = 'JunjaMode'),
      (mb.Eisu = 'Eisu'),
      (mb.Hankaku = 'Hankaku'),
      (mb.Hiragana = 'Hiragana'),
      (mb.HiraganaKatakana = 'HiraganaKatakana'),
      (mb.KanaMode = 'KanaMode'),
      (mb.KanjiMode = 'KanjiMode'),
      (mb.Katakana = 'Katakana'),
      (mb.Romaji = 'Romaji'),
      (mb.Zenkaku = 'Zenkaku'),
      (mb.ZenkakuHanaku = 'ZenkakuHanaku'),
      (mb.F1 = 'F1'),
      (mb.F2 = 'F2'),
      (mb.F3 = 'F3'),
      (mb.F4 = 'F4'),
      (mb.F5 = 'F5'),
      (mb.F6 = 'F6'),
      (mb.F7 = 'F7'),
      (mb.F8 = 'F8'),
      (mb.F9 = 'F9'),
      (mb.F10 = 'F10'),
      (mb.F11 = 'F11'),
      (mb.F12 = 'F12'),
      (mb.F13 = 'F13'),
      (mb.F14 = 'F14'),
      (mb.F15 = 'F15'),
      (mb.F16 = 'F16'),
      (mb.F17 = 'F17'),
      (mb.F18 = 'F18'),
      (mb.F19 = 'F19'),
      (mb.F20 = 'F20'),
      (mb.Soft1 = 'Soft1'),
      (mb.Soft2 = 'Soft2'),
      (mb.Soft3 = 'Soft3'),
      (mb.Soft4 = 'Soft4'),
      (mb.AppSwitch = 'AppSwitch'),
      (mb.Call = 'Call'),
      (mb.Camera = 'Camera'),
      (mb.CameraFocus = 'CameraFocus'),
      (mb.EndCall = 'EndCall'),
      (mb.GoBack = 'GoBack'),
      (mb.GoHome = 'GoHome'),
      (mb.HeadsetHook = 'HeadsetHook'),
      (mb.LastNumberRedial = 'LastNumberRedial'),
      (mb.Notification = 'Notification'),
      (mb.MannerMode = 'MannerMode'),
      (mb.VoiceDial = 'VoiceDial'),
      (mb.ChannelDown = 'ChannelDown'),
      (mb.ChannelUp = 'ChannelUp'),
      (mb.MediaFastForward = 'MediaFastForward'),
      (mb.MediaPause = 'MediaPause'),
      (mb.MediaPlay = 'MediaPlay'),
      (mb.MediaPlayPause = 'MediaPlayPause'),
      (mb.MediaRecord = 'MediaRecord'),
      (mb.MediaRewind = 'MediaRewind'),
      (mb.MediaStop = 'MediaStop'),
      (mb.MediaTrackNext = 'MediaTrackNext'),
      (mb.MediaTrackPrevious = 'MediaTrackPrevious'),
      (mb.AudioBalanceLeft = 'AudioBalanceLeft'),
      (mb.AudioBalanceRight = 'AudioBalanceRight'),
      (mb.AudioBassDown = 'AudioBassDown'),
      (mb.AudioBassBoostDown = 'AudioBassBoostDown'),
      (mb.AudioBassBoostToggle = 'AudioBassBoostToggle'),
      (mb.AudioBassBoostUp = 'AudioBassBoostUp'),
      (mb.AudioBassUp = 'AudioBassUp'),
      (mb.AudioFaderFront = 'AudioFaderFront'),
      (mb.AudioFaderRear = 'AudioFaderRear'),
      (mb.AudioSurroundModeNext = 'AudioSurroundModeNext'),
      (mb.AudioTrebleDown = 'AudioTrebleDown'),
      (mb.AudioTrebleUp = 'AudioTrebleUp'),
      (mb.AudioVolumeDown = 'AudioVolumeDown'),
      (mb.AudioVolumeMute = 'AudioVolumeMute'),
      (mb.AudioVolumeUp = 'AudioVolumeUp'),
      (mb.MicrophoneToggle = 'MicrophoneToggle'),
      (mb.MicrophoneVolumeDown = 'MicrophoneVolumeDown'),
      (mb.MicrophoneVolumeMute = 'MicrophoneVolumeMute'),
      (mb.MicrophoneVolumeUp = 'MicrophoneVolumeUp'),
      (mb.TV = 'TV'),
      (mb.TV3DMode = 'TV3DMode'),
      (mb.TVAntennaCable = 'TVAntennaCable'),
      (mb.TVAudioDescription = 'TVAudioDescription'),
      (mb.TVAudioDescriptionMixDown = 'TVAudioDescriptionMixDown'),
      (mb.TVAudioDescriptionMixUp = 'TVAudioDescriptionMixUp'),
      (mb.TVContentsMenu = 'TVContentsMenu'),
      (mb.TVDataService = 'TVDataService'),
      (mb.TVInput = 'TVInput'),
      (mb.TVInputComponent1 = 'TVInputComponent1'),
      (mb.TVInputComponent2 = 'TVInputComponent2'),
      (mb.TVInputComposite1 = 'TVInputComposite1'),
      (mb.TVInputComposite2 = 'TVInputComposite2'),
      (mb.TVInputHDMI1 = 'TVInputHDMI1'),
      (mb.TVInputHDMI2 = 'TVInputHDMI2'),
      (mb.TVInputHDMI3 = 'TVInputHDMI3'),
      (mb.TVInputHDMI4 = 'TVInputHDMI4'),
      (mb.TVInputVGA1 = 'TVInputVGA1'),
      (mb.TVMediaContext = 'TVMediaContext'),
      (mb.TVNetwork = 'TVNetwork'),
      (mb.TVNumberEntry = 'TVNumberEntry'),
      (mb.TVPower = 'TVPower'),
      (mb.TVRadioService = 'TVRadioService'),
      (mb.TVSatellite = 'TVSatellite'),
      (mb.TVSatelliteBS = 'TVSatelliteBS'),
      (mb.TVSatelliteCS = 'TVSatelliteCS'),
      (mb.TVSatelliteToggle = 'TVSatelliteToggle'),
      (mb.TVTerrestrialAnalog = 'TVTerrestrialAnalog'),
      (mb.TVTerrestrialDigital = 'TVTerrestrialDigital'),
      (mb.TVTimer = 'TVTimer'),
      (mb.AVRInput = 'AVRInput'),
      (mb.AVRPower = 'AVRPower'),
      (mb.ColorF0Red = 'ColorF0Red'),
      (mb.ColorF1Green = 'ColorF1Green'),
      (mb.ColorF2Yellow = 'ColorF2Yellow'),
      (mb.ColorF3Blue = 'ColorF3Blue'),
      (mb.ColorF4Grey = 'ColorF4Grey'),
      (mb.ColorF5Brown = 'ColorF5Brown'),
      (mb.ClosedCaptionToggle = 'ClosedCaptionToggle'),
      (mb.Dimmer = 'Dimmer'),
      (mb.DisplaySwap = 'DisplaySwap'),
      (mb.DVR = 'DVR'),
      (mb.Exit = 'Exit'),
      (mb.FavoriteClear0 = 'FavoriteClear0'),
      (mb.FavoriteClear1 = 'FavoriteClear1'),
      (mb.FavoriteClear2 = 'FavoriteClear2'),
      (mb.FavoriteClear3 = 'FavoriteClear3'),
      (mb.FavoriteRecall0 = 'FavoriteRecall0'),
      (mb.FavoriteRecall1 = 'FavoriteRecall1'),
      (mb.FavoriteRecall2 = 'FavoriteRecall2'),
      (mb.FavoriteRecall3 = 'FavoriteRecall3'),
      (mb.FavoriteStore0 = 'FavoriteStore0'),
      (mb.FavoriteStore1 = 'FavoriteStore1'),
      (mb.FavoriteStore2 = 'FavoriteStore2'),
      (mb.FavoriteStore3 = 'FavoriteStore3'),
      (mb.Guide = 'Guide'),
      (mb.GuideNextDay = 'GuideNextDay'),
      (mb.GuidePreviousDay = 'GuidePreviousDay'),
      (mb.Info = 'Info'),
      (mb.InstantReplay = 'InstantReplay'),
      (mb.Link = 'Link'),
      (mb.ListProgram = 'ListProgram'),
      (mb.LiveContent = 'LiveContent'),
      (mb.Lock = 'Lock'),
      (mb.MediaApps = 'MediaApps'),
      (mb.MediaAudioTrack = 'MediaAudioTrack'),
      (mb.MediaLast = 'MediaLast'),
      (mb.MediaSkipBackward = 'MediaSkipBackward'),
      (mb.MediaSkipForward = 'MediaSkipForward'),
      (mb.MediaStepBackward = 'MediaStepBackward'),
      (mb.MediaStepForward = 'MediaStepForward'),
      (mb.MediaTopMenu = 'MediaTopMenu'),
      (mb.NavigateIn = 'NavigateIn'),
      (mb.NavigateNext = 'NavigateNext'),
      (mb.NavigateOut = 'NavigateOut'),
      (mb.NavigatePrevious = 'NavigatePrevious'),
      (mb.NextFavoriteChannel = 'NextFavoriteChannel'),
      (mb.NextUserProfile = 'NextUserProfile'),
      (mb.OnDemand = 'OnDemand'),
      (mb.Pairing = 'Pairing'),
      (mb.PinPDown = 'PinPDown'),
      (mb.PinPMove = 'PinPMove'),
      (mb.PinPToggle = 'PinPToggle'),
      (mb.PinPUp = 'PinPUp'),
      (mb.PlaySpeedDown = 'PlaySpeedDown'),
      (mb.PlaySpeedReset = 'PlaySpeedReset'),
      (mb.PlaySpeedUp = 'PlaySpeedUp'),
      (mb.RandomToggle = 'RandomToggle'),
      (mb.RcLowBattery = 'RcLowBattery'),
      (mb.RecordSpeedNext = 'RecordSpeedNext'),
      (mb.RfBypass = 'RfBypass'),
      (mb.ScanChannelsToggle = 'ScanChannelsToggle'),
      (mb.ScreenModeNext = 'ScreenModeNext'),
      (mb.Settings = 'Settings'),
      (mb.SplitScreenToggle = 'SplitScreenToggle'),
      (mb.STBInput = 'STBInput'),
      (mb.STBPower = 'STBPower'),
      (mb.Subtitle = 'Subtitle'),
      (mb.Teletext = 'Teletext'),
      (mb.VideoModeNext = 'VideoModeNext'),
      (mb.Wink = 'Wink'),
      (mb.ZoomToggle = 'ZoomToggle'),
      (mb.SpeechCorrectionList = 'SpeechCorrectionList'),
      (mb.SpeechInputToggle = 'SpeechInputToggle'),
      (mb.Close = 'Close'),
      (mb.New = 'New'),
      (mb.Open = 'Open'),
      (mb.Print = 'Print'),
      (mb.Save = 'Save'),
      (mb.SpellCheck = 'SpellCheck'),
      (mb.MailForward = 'MailForward'),
      (mb.MailReply = 'MailReply'),
      (mb.MailSend = 'MailSend'),
      (mb.LaunchCalculator = 'LaunchCalculator'),
      (mb.LaunchCalendar = 'LaunchCalendar'),
      (mb.LaunchContacts = 'LaunchContacts'),
      (mb.LaunchMail = 'LaunchMail'),
      (mb.LaunchMediaPlayer = 'LaunchMediaPlayer'),
      (mb.LaunchMusicPlayer = 'LaunchMusicPlayer'),
      (mb.LaunchMyComputer = 'LaunchMyComputer'),
      (mb.LaunchPhone = 'LaunchPhone'),
      (mb.LaunchScreenSaver = 'LaunchScreenSaver'),
      (mb.LaunchSpreadsheet = 'LaunchSpreadsheet'),
      (mb.LaunchWebBrowser = 'LaunchWebBrowser'),
      (mb.LaunchWebCam = 'LaunchWebCam'),
      (mb.LaunchWordProcessor = 'LaunchWordProcessor'),
      (mb.LaunchApplication1 = 'LaunchApplication1'),
      (mb.LaunchApplication2 = 'LaunchApplication2'),
      (mb.LaunchApplication3 = 'LaunchApplication3'),
      (mb.LaunchApplication4 = 'LaunchApplication4'),
      (mb.LaunchApplication5 = 'LaunchApplication5'),
      (mb.LaunchApplication6 = 'LaunchApplication6'),
      (mb.LaunchApplication7 = 'LaunchApplication7'),
      (mb.LaunchApplication8 = 'LaunchApplication8'),
      (mb.LaunchApplication9 = 'LaunchApplication9'),
      (mb.LaunchApplication10 = 'LaunchApplication10'),
      (mb.LaunchApplication11 = 'LaunchApplication11'),
      (mb.LaunchApplication12 = 'LaunchApplication12'),
      (mb.LaunchApplication13 = 'LaunchApplication13'),
      (mb.LaunchApplication14 = 'LaunchApplication14'),
      (mb.LaunchApplication15 = 'LaunchApplication15'),
      (mb.LaunchApplication16 = 'LaunchApplication16'),
      (mb.BrowserBack = 'BrowserBack'),
      (mb.BrowserFavorites = 'BrowserFavorites'),
      (mb.BrowserForward = 'BrowserForward'),
      (mb.BrowserHome = 'BrowserHome'),
      (mb.BrowserRefresh = 'BrowserRefresh'),
      (mb.BrowserSearch = 'BrowserSearch'),
      (mb.BrowserStop = 'BrowserStop'),
      (mb.Decimal = 'Decimal'),
      (mb.Key11 = 'Key11'),
      (mb.Key12 = 'Key12'),
      (mb.Multiply = 'Multiply'),
      (mb.Add = 'Add'),
      (mb.Divide = 'Divide'),
      (mb.Subtract = 'Subtract'),
      (mb.Separator = 'Separator')),
    db);
class gb extends ex {
  static get Name() {
    return 'areaSelection';
  }
  #r;
  #s;
  #a;
  #o;
  #l;
  #c;
  #u;
  mode = 'replace';
  onChange;
  onRestart;
  get name() {
    return gb.Name;
  }
  constructor(t) {
    (super(),
      (this.#u = t),
      (this.touchCount = 1),
      (this.mouseButton = 0),
      (this.#l = t.inputHandler.createDragObservable(
        this.observableOptions,
        (t) => this._downCallback(t),
        (t) => this._moveCallback(t),
        (t) => this._upCallback(t)
      )),
      this.#h(),
      (this.#s = new n()),
      (this.#a = new n()),
      (this.#o = new n()));
  }
  startAreaSelection(t) {
    (this._downCallback(t),
      this.#c && this.#c.unsubscribe(),
      (this.#c = this.#u.inputHandler.pointerMove$
        .pipe(
          O_((t) => this._moveCallback(t)),
          L_(() => this.#u.inputHandler.pointerUp$),
          O_((t) => this._upCallback(t))
        )
        .subscribe()));
  }
  cancel() {
    ((this.enabled = !1), this.#d(), super.cancel());
  }
  restart() {
    this.onRestart ? this.onRestart() : super.restart();
  }
  #h() {
    ((this.#r = document.createElement('div')),
      (this.#r.style.pointerEvents = 'none'),
      (this.#r.style.zIndex = '9999'),
      (this.#r.style.opacity = '0.2'),
      (this.#r.style.position = 'fixed'));
  }
  async _downCallback(t) {
    return (
      this.#s.set(t.x, t.y),
      this.#o.set(t.x, t.y),
      this.#a.set(t.x, t.y),
      this.#p(t),
      this.#u.eventDispatcher.dragStart(this),
      t
    );
  }
  #p(t) {
    ((this.#r.style.left = t.x + 'px'),
      (this.#r.style.top = t.y + 'px'),
      (this.#r.style.width = '0px'),
      (this.#r.style.height = '0px'),
      (this.#r.style.border = '1px solid #' + this.#u.settingsDispatcher.settings.color.getHexString()),
      this.#u.inputHandler.container.appendChild(this.#r));
  }
  async _moveCallback(t) {
    ((this.#a.x = Math.max(this.#s.x, t.x)),
      (this.#a.y = Math.max(this.#s.y, t.y)),
      (this.#o.x = Math.min(this.#s.x, t.x)),
      (this.#o.y = Math.min(this.#s.y, t.y)),
      this.#m());
  }
  #f() {
    return this.#s.x < this.#a.x;
  }
  #m() {
    ((this.#r.style.left = this.#o.x + 'px'),
      (this.#r.style.top = this.#o.y + 'px'),
      (this.#r.style.width = this.#a.x - this.#o.x + 'px'),
      (this.#r.style.height = this.#a.y - this.#o.y + 'px'),
      (this.#r.style.border = this.#f()
        ? '2px solid #' + this.#u.settingsDispatcher.settings.color.getHexString()
        : '2px dashed #' + this.#u.settingsDispatcher.settings.color.getHexString()));
  }
  async _upCallback(t) {
    if (!this.#o.equals(this.#a)) {
      const e = await this.#u.inputHandler.picker.getIntersectionFromScreenRect(this.#o, this.#a, this.#f());
      (this.#g(t, e), this.#d());
    }
    (this.restart(), this.#u.eventDispatcher.dragEnd(this));
  }
  #d() {
    this.#u.inputHandler.container.contains(this.#r) && this.#u.inputHandler.container.removeChild(this.#r);
  }
  set enabled(t) {
    (this.#c && (this.#c.unsubscribe(), (this.#c = null)), t && (this.#c = this.#l.subscribe()));
  }
  get enabled() {
    return !!this.#c;
  }
  #g(t, e) {
    const n = t.originalEvent,
      i = n.shiftKey || n.ctrlKey || n.metaKey ? 'add' : n.altKey ? 'subtract' : this.mode;
    this.#u.selection.change(() => {
      'replace' === i && (this.#u.selection.clear(), this.onChange && this.onChange(void 0, void 0, this.#f()));
      for (const t of e) {
        const e = t.model;
        e && e.isSelectable && this.applySelection(e, t.childrenIds, i);
      }
    }, this);
  }
  async applySelection(t, e, n) {
    (this.onChange && (e = await this.onChange(t.modelId, e, this.#f())),
      'subtract' === n ? this.#u.selection.subtract(t.modelId, e, this) : this.#u.selection.add(t.modelId, e, this));
  }
}
class vb extends ex {
  _api;
  static get Name() {
    return 'selection';
  }
  get name() {
    return vb.Name;
  }
  mode = 'replace';
  onChange;
  #v;
  #y;
  #x;
  #_;
  #b;
  #S;
  #T;
  #M;
  #w;
  constructor(t) {
    (super(),
      (this._api = t),
      (this.#T = t.inputHandler),
      (this.#M = t.selection),
      (this.#w = t.settingsDispatcher),
      (this.mouseButton = 0),
      (this.#x = this.#T
        .createTapObservable({ button: this.mouseButton, touchCount: 1 })
        .pipe(P_(this.#N), y_(cb(this.#T.picker)))),
      this.#w.subscribe('hoverHighlightEnabled', () => {
        this.enabled && ((this.enabled = !1), (this.enabled = !0));
      }),
      (this.#b = this.#T.createLongTapObservable({ button: this.mouseButton, touchCount: this.touchCount })),
      this.#T.keyDown$.subscribe((t) => {
        t.code === fb.Key.Escape && this.enabled && this.#M.clear(this);
      }));
  }
  #N = (t) => {
    if (!t.originalEvent2.target) return !0;
    const e = this._api.htmlElementPositioner.getElement(t.originalEvent2.target);
    if (!e || !e.isSelectable) return !0;
    const n = e.modelId;
    if (!n) return !0;
    const i = e.objectId;
    if (!i) return !0;
    let r = this.getModeFromMouseEvent(t.originalEvent);
    const s = this.#M.get(n),
      a = s && s.includes(i);
    return (
      (r = 'addSubtract' === r ? (a ? 'subtract' : 'add') : r),
      'subtract' === r
        ? this.#M.subtract(n, [i], this)
        : 'add' === r
          ? this.#M.add(n, [i], this)
          : this.#M.setOnly(n, [i], this),
      !1
    );
  };
  getModeFromMouseEvent(t) {
    return t.shiftKey || t.ctrlKey || t.metaKey ? 'addSubtract' : t.altKey ? 'subtract' : this.mode;
  }
  _startAreaSelection(t) {
    this._api.toolManager.activeTool = 'areaSelection';
    const e = this._api.toolManager.tools.get(gb);
    ((e.onRestart = () => {
      ((e.onRestart = void 0), this._api.toolManager.activateDefaultTool());
    }),
      e.startAreaSelection(t));
  }
  _onSelectionTap(t) {
    const e = t.intersection,
      n = t.originalEvent,
      i = n.shiftKey || n.ctrlKey || n.metaKey ? 'addSubtract' : n.altKey ? 'subtract' : this.mode,
      r = () => {
        'replace' === i && (this.#M.clear(), this.onChange && this.onChange(void 0, void 0));
      };
    if (!e || !e.object) return void r();
    const s = e.model;
    s && s.isSelectable ? this.applySelection(s, e, i) : r();
  }
  async applySelection(t, e, n) {
    let i = e.childrenIds || [e.id];
    this.onChange && (i = await this.onChange(t.modelId, i));
    const r = this.#M.get(t.modelId),
      s = r && void 0 !== r.find((t) => i.includes(t));
    'subtract' === (n = 'addSubtract' === n ? (s ? 'subtract' : 'add') : n)
      ? this.#M.subtract(t.modelId, i, this)
      : 'add' === n
        ? this.#M.add(t.modelId, i, this)
        : this.#M.setOnly(t.modelId, i, this);
  }
  clearHover() {
    this.#S && (this.#S.model.setHoveredFromEvent(void 0), (this.#S = null));
  }
  async _onHover(t) {
    if (t.anyMouseButtonDown || t.touchCount > 0) return void this.clearHover();
    const e = t.intersection;
    if (!e || !e.model) return void this.clearHover();
    if (
      (this.onChange && (e.id = (await this.onChange(e.model.modelId, [e.id]))[0]),
      this.#S && this.#S.model === e.model && this.#S.id === e.id)
    )
      return;
    const n = e.model;
    n.setHoveredFromEvent && (n.setHoveredFromEvent(t), (this.#S = e));
  }
  set enabled(t) {
    (this.#y && (this.#y.unsubscribe(), (this.#y = null)),
      this.#v && (this.#v.unsubscribe(), (this.#v = null)),
      this.#_ && (this.#_.unsubscribe(), (this.#_ = null)),
      t &&
        (this.#w.settings.hoverHighlightEnabled &&
          (this.#v = this.#T.pointerMove$.pipe(y_(cb(this.#T.picker))).subscribe((t) => this._onHover(t))),
        (this.#y = this.#x.subscribe((t) => this._onSelectionTap(t))),
        (this.#_ = this.#b.subscribe((t) => {
          this._startAreaSelection(t);
        }))));
  }
  get enabled() {
    return !!this.#y;
  }
}
class yb extends ex {
  _inputs;
  _cursor3D;
  _eventDispatcher;
  static get Name() {
    return 'picking';
  }
  _snapTypes;
  _tapsSubscription;
  _multiClickSubscription;
  _moveSubscription;
  _isCursor3DSubscribed;
  _hover = !1;
  navigation = !1;
  get hover() {
    return this._hover;
  }
  set hover(t) {
    this._hover !== t && this.enabled
      ? ((this._hover = t), (this.enabled = !1), (this.enabled = !0))
      : (this._hover = t);
  }
  get name() {
    return yb.Name;
  }
  get allowedSnapTypes() {
    return [2, 1, 0];
  }
  set snapTypes(t) {
    ((this._snapTypes = t),
      this._isCursor3DSubscribed && (this._cursor3D.unsubscribe(), (this._isCursor3DSubscribed = !1)),
      this._snapTypes &&
        0 !== this._snapTypes.length &&
        ((this._cursor3D.snapTypes = this._snapTypes), this._cursor3D.subscribe(), (this._isCursor3DSubscribed = !0)));
  }
  get snapTypes() {
    return this._snapTypes;
  }
  get enabled() {
    return !!this._tapsSubscription;
  }
  set enabled(t) {
    if (
      (this._tapsSubscription &&
        (this._tapsSubscription.unsubscribe(),
        (this._tapsSubscription = null),
        this._multiClickSubscription.unsubscribe(),
        (this._multiClickSubscription = null)),
      this._moveSubscription && (this._moveSubscription.unsubscribe(), (this._moveSubscription = null)),
      this._isCursor3DSubscribed && (this._cursor3D.unsubscribe(), (this._isCursor3DSubscribed = !1)),
      !t)
    )
      return;
    let e;
    const i = async (t) => (
      (e = t),
      (t.intersection = this.navigation
        ? { point: await this._inputs.picker.pickForNavigation(new n(t.x, t.y)) }
        : this._snapTypes && 0 !== this._snapTypes.length
          ? this._cursor3D.intersection
          : await this._inputs.picker.pick(new n(t.x, t.y), void 0)),
      t
    );
    this.hover &&
      (this._moveSubscription = this._inputs.pointerMove$.pipe(y_(i)).subscribe((t) => {
        this.dispatchEvent(t, void 0, !0);
      }));
    const r = this._inputs.createTapObservable(void 0).pipe(y_(i));
    this._tapsSubscription = r.subscribe((t) => {
      this.dispatchEvent(t, void 0);
    });
    const s = this._inputs.createMultiClickObservable(void 0);
    this._multiClickSubscription = s.subscribe((t) => {
      this.dispatchEvent(e, t.length);
    });
  }
  constructor(t, e, n) {
    (super(), (this._inputs = t), (this._cursor3D = e), (this._eventDispatcher = n));
  }
  dispatchEvent(t, e, i) {
    const r = {
      screenPosition: new n(t.x, t.y),
      worldPosition: t.intersection ? t.intersection.point : null,
      mouseButton: t.mouseButton,
      touchCount: t.touchCount,
      multiClick: e,
      hover: i,
    };
    (t.intersection &&
      t.intersection.model &&
      ((r.modelId = t.intersection.model.modelId),
      (r.id = t.intersection.id),
      (r.childrenIds = t.intersection.childrenIds),
      (r.face = t.intersection.face),
      (r.normal = t.intersection.normal)),
      this._eventDispatcher.picked(r));
  }
}
export {
  sn as $,
  ft as A,
  ws as B,
  Mt as C,
  Ei as D,
  pr as E,
  Ht as F,
  We as G,
  He as H,
  ea as I,
  Be as J,
  ke as K,
  It as L,
  Kr as M,
  Nt as N,
  Pr as O,
  la as P,
  Zn as Q,
  nr as R,
  Yi as S,
  wi as T,
  Bt as U,
  Jn as V,
  Ci as W,
  qe as X,
  si as Y,
  Ge as Z,
  Ks as _,
  $r as a,
  Yt as a$,
  Dt as a0,
  Ut as a1,
  $s as a2,
  da as a3,
  ti as a4,
  Qr as a5,
  ri as a6,
  bi as a7,
  ta as a8,
  vt as a9,
  Ae as aA,
  Ne as aB,
  we as aC,
  Me as aD,
  Te as aE,
  Se as aF,
  be as aG,
  _e as aH,
  xe as aI,
  ye as aJ,
  ve as aK,
  ge as aL,
  fe as aM,
  me as aN,
  pe as aO,
  he as aP,
  ce as aQ,
  de as aR,
  ue as aS,
  le as aT,
  oe as aU,
  ae as aV,
  se as aW,
  re as aX,
  $t as aY,
  ne as aZ,
  ee as a_,
  xt as aa,
  _t as ab,
  bt as ac,
  St as ad,
  Tt as ae,
  wt as af,
  At as ag,
  Et as ah,
  Rt as ai,
  Ve as aj,
  ze as ak,
  Fe as al,
  $n as am,
  Ai as an,
  Ln as ao,
  mr as ap,
  js as aq,
  Ue as ar,
  Oe as as,
  De as at,
  Le as au,
  Re as av,
  Ie as aw,
  Pe as ax,
  Ee as ay,
  Ce as az,
  ia as b,
  $ as b$,
  Xt as b0,
  kt as b1,
  jt as b2,
  Wt as b3,
  Gt as b4,
  Vt as b5,
  Ft as b6,
  zt as b7,
  ks as b8,
  va as b9,
  on as bA,
  at as bB,
  st as bC,
  nn as bD,
  w as bE,
  T as bF,
  Gs as bG,
  ga as bH,
  Ke as bI,
  Q as bJ,
  P as bK,
  I as bL,
  R as bM,
  O as bN,
  U as bO,
  z as bP,
  F as bQ,
  j as bR,
  G as bS,
  B as bT,
  V as bU,
  k as bV,
  W as bW,
  H as bX,
  q as bY,
  X as bZ,
  Y as b_,
  S as ba,
  ln as bb,
  b as bc,
  Hs as bd,
  Qs as be,
  ot as bf,
  M as bg,
  an as bh,
  li as bi,
  ni as bj,
  fs as bk,
  ps as bl,
  Cn as bm,
  ua as bn,
  fa as bo,
  Gn as bp,
  dt as bq,
  mt as br,
  pt as bs,
  ht as bt,
  ut as bu,
  ct as bv,
  lt as bw,
  y as bx,
  x as by,
  _ as bz,
  Wr as c,
  Rl as c$,
  E as c0,
  C as c1,
  A as c2,
  N as c3,
  p as c4,
  m as c5,
  f as c6,
  L as c7,
  D as c8,
  it as c9,
  Wm as cA,
  jm as cB,
  Jl as cC,
  Kl as cD,
  xh as cE,
  ad as cF,
  Kf as cG,
  ca as cH,
  Bf as cI,
  Xo as cJ,
  Zo as cK,
  Pd as cL,
  fl as cM,
  $u as cN,
  Qd as cO,
  ip as cP,
  Il as cQ,
  Wf as cR,
  Qo as cS,
  qm as cT,
  hl as cU,
  ol as cV,
  od as cW,
  Qu as cX,
  gm as cY,
  xm as cZ,
  Wo as c_,
  nt as ca,
  et as cb,
  tt as cc,
  K as cd,
  J as ce,
  Z as cf,
  wn as cg,
  Rn as ch,
  Nn as ci,
  An as cj,
  In as ck,
  En as cl,
  Pn as cm,
  rn as cn,
  Kt as co,
  qt as cp,
  Jt as cq,
  ai as cr,
  u as cs,
  ui as ct,
  hi as cu,
  ci as cv,
  bg as cw,
  il as cx,
  Xm as cy,
  Gm as cz,
  ir as d,
  Vl as d$,
  Nh as d0,
  yp as d1,
  Lg as d2,
  zg as d3,
  Tm as d4,
  cp as d5,
  Ug as d6,
  Xl as d7,
  $l as d8,
  Pg as d9,
  qa as dA,
  Ap as dB,
  Lf as dC,
  Np as dD,
  Wh as dE,
  Rd as dF,
  Dl as dG,
  xp as dH,
  _p as dI,
  zl as dJ,
  sm as dK,
  wv as dL,
  Ol as dM,
  Yl as dN,
  Nm as dO,
  wm as dP,
  km as dQ,
  tc as dR,
  Du as dS,
  Gu as dT,
  Sm as dU,
  bm as dV,
  Cm as dW,
  Em as dX,
  Ul as dY,
  Rm as dZ,
  Lm as d_,
  vm as da,
  _m as db,
  gp as dc,
  Mc as dd,
  Zu as de,
  pu as df,
  uu as dg,
  Ou as dh,
  su as di,
  lh as dj,
  Bu as dk,
  du as dl,
  Mf as dm,
  Nf as dn,
  rl as dp,
  _u as dq,
  ou as dr,
  fu as ds,
  mu as dt,
  Md as du,
  pc as dv,
  fd as dw,
  Op as dx,
  Tg as dy,
  ro as dz,
  zs as e,
  ig as e$,
  Fl as e0,
  Om as e1,
  Um as e2,
  zm as e3,
  kl as e4,
  Bl as e5,
  Hl as e6,
  Dm as e7,
  Wl as e8,
  Gl as e9,
  Pl as eA,
  Od as eB,
  ap as eC,
  Zd as eD,
  pg as eE,
  og as eF,
  Ed as eG,
  Cd as eH,
  tv as eI,
  Aa as eJ,
  Ea as eK,
  Dn as eL,
  Ca as eM,
  El as eN,
  eo as eO,
  Go as eP,
  Jo as eQ,
  Ko as eR,
  za as eS,
  Va as eT,
  Hu as eU,
  Tc as eV,
  wc as eW,
  Sc as eX,
  Kc as eY,
  uc as eZ,
  Bo as e_,
  jl as ea,
  nm as eb,
  ql as ec,
  Vm as ed,
  Fm as ee,
  Bm as ef,
  Hm as eg,
  ec as eh,
  nc as ei,
  ic as ej,
  rc as ek,
  $m as el,
  sc as em,
  Pm as en,
  Rg as eo,
  pp as ep,
  Hp as eq,
  Yo as er,
  xl as es,
  bl as et,
  qd as eu,
  Ph as ev,
  Im as ew,
  rp as ex,
  Ym as ey,
  lp as ez,
  Pi as f,
  Ka as f$,
  mp as f0,
  pd as f1,
  cd as f2,
  vd as f3,
  ll as f4,
  Oa as f5,
  Ua as f6,
  vf as f7,
  Ya as f8,
  Vp as f9,
  Xv as fA,
  Yv as fB,
  vp as fC,
  qv as fD,
  Qm as fE,
  ma as fF,
  Mg as fG,
  Ja as fH,
  Da as fI,
  gs as fJ,
  _y as fK,
  Za as fL,
  yu as fM,
  Ju as fN,
  Su as fO,
  Yy as fP,
  Xy as fQ,
  hc as fR,
  cc as fS,
  Eg as fT,
  Ay as fU,
  Ny as fV,
  wy as fW,
  Jv as fX,
  Nd as fY,
  ep as fZ,
  np as f_,
  sp as fa,
  Uu as fb,
  ku as fc,
  ey as fd,
  Ha as fe,
  Ga as ff,
  Fa as fg,
  bd as fh,
  nf as fi,
  Fh as fj,
  no as fk,
  Fp as fl,
  kd as fm,
  Ba as fn,
  cg as fo,
  Gf as fp,
  lu as fq,
  bu as fr,
  v as fs,
  sl as ft,
  al as fu,
  pl as fv,
  Eu as fw,
  ml as fx,
  Pc as fy,
  hh as fz,
  Ni as g,
  B_ as g$,
  ie as g0,
  fy as g1,
  ph as g2,
  Jh as g3,
  Sn as g4,
  bn as g5,
  Tn as g6,
  xn as g7,
  _n as g8,
  yn as g9,
  S_ as gA,
  a_ as gB,
  i_ as gC,
  ya as gD,
  y_ as gE,
  O_ as gF,
  f_ as gG,
  N_ as gH,
  ex as gI,
  H_ as gJ,
  _x as gK,
  Qx as gL,
  n_ as gM,
  Vx as gN,
  Xx as gO,
  ib as gP,
  Ye as gQ,
  Ze as gR,
  $e as gS,
  P_ as gT,
  cb as gU,
  fb as gV,
  z_ as gW,
  us as gX,
  pa as gY,
  j_ as gZ,
  J_ as g_,
  Mn as ga,
  vn as gb,
  fn as gc,
  mn as gd,
  pn as ge,
  dn as gf,
  gn as gg,
  hn as gh,
  cn as gi,
  un as gj,
  Og as gk,
  sy as gl,
  ay as gm,
  oy as gn,
  cy as go,
  py as gp,
  my as gq,
  nd as gr,
  l_ as gs,
  rx as gt,
  __ as gu,
  m_ as gv,
  hx as gw,
  ux as gx,
  $x as gy,
  ax as gz,
  gt as h,
  Tf as h$,
  Z_ as h0,
  Ta as h1,
  L_ as h2,
  sb as h3,
  D_ as h4,
  ob as h5,
  vb as h6,
  gb as h7,
  yb as h8,
  W_ as h9,
  On as hA,
  Un as hB,
  zn as hC,
  Vn as hD,
  Fn as hE,
  kn as hF,
  Bn as hG,
  Hn as hH,
  qn as hI,
  Xn as hJ,
  Yn as hK,
  wa as hL,
  Wa as hM,
  mc as hN,
  gc as hO,
  sd as hP,
  qh as hQ,
  Gh as hR,
  po as hS,
  uh as hT,
  tf as hU,
  ac as hV,
  dc as hW,
  yh as hX,
  io as hY,
  Sg as hZ,
  so as h_,
  xa as ha,
  Sa as hb,
  rs as hc,
  Ty as hd,
  Hf as he,
  nl as hf,
  F_ as hg,
  _l as hh,
  $_ as hi,
  q_ as hj,
  rb as hk,
  Js as hl,
  xi as hm,
  ms as hn,
  ds as ho,
  hs as hp,
  cs as hq,
  h as hr,
  d as hs,
  g as ht,
  Ct as hu,
  Pt as hv,
  Lt as hw,
  Ot as hx,
  Qe as hy,
  tn as hz,
  Zt as i,
  oc as i$,
  ud as i0,
  Yh as i1,
  lo as i2,
  oo as i3,
  mf as i4,
  kv as i5,
  mo as i6,
  id as i7,
  Td as i8,
  Uh as i9,
  rg as iA,
  ed as iB,
  yc as iC,
  Bh as iD,
  Of as iE,
  zf as iF,
  Df as iG,
  ja as iH,
  Xa as iI,
  $a as iJ,
  Gg as iK,
  kg as iL,
  Wg as iM,
  qg as iN,
  Vg as iO,
  vc as iP,
  Xh as iQ,
  jh as iR,
  dh as iS,
  ef as iT,
  rf as iU,
  sf as iV,
  af as iW,
  of as iX,
  Ll as iY,
  Zl as iZ,
  Ql as i_,
  _d as ia,
  xg as ib,
  Lp as ic,
  lf as id,
  uf as ie,
  df as ig,
  mm as ih,
  Bp as ii,
  Ih as ij,
  If as ik,
  Wd as il,
  zd as im,
  _f as io,
  jv as ip,
  gf as iq,
  ld as ir,
  Zv as is,
  hm as it,
  Mh as iu,
  up as iv,
  om as iw,
  Lh as ix,
  kf as iy,
  ng as iz,
  ra as j,
  vu as j$,
  lc as j0,
  _h as j1,
  wf as j2,
  Af as j3,
  hd as j4,
  $h as j5,
  Zh as j6,
  Hv as j7,
  vo as j8,
  Ho as j9,
  Dc as jA,
  Oc as jB,
  Uc as jC,
  zc as jD,
  Vc as jE,
  Fc as jF,
  kc as jG,
  Bc as jH,
  Hc as jI,
  Gc as jJ,
  Wc as jK,
  jc as jL,
  qc as jM,
  Xc as jN,
  Yc as jO,
  Zc as jP,
  Jc as jQ,
  Qc as jR,
  tu as jS,
  eu as jT,
  nu as jU,
  iu as jV,
  ru as jW,
  au as jX,
  cu as jY,
  hu as jZ,
  gu as j_,
  jo as ja,
  qo as jb,
  tl as jc,
  el as jd,
  cl as je,
  ul as jf,
  dl as jg,
  gl as jh,
  vl as ji,
  yl as jj,
  Sl as jk,
  Tl as jl,
  Ml as jm,
  wl as jn,
  Nl as jo,
  Al as jp,
  Cl as jq,
  fc as jr,
  xc as js,
  Nc as jt,
  Ac as ju,
  Cc as jv,
  Ec as jw,
  Ic as jx,
  Rc as jy,
  Lc as jz,
  Qt as k,
  ym as k$,
  xu as k0,
  Tu as k1,
  Mu as k2,
  wu as k3,
  Nu as k4,
  Au as k5,
  Cu as k6,
  Pu as k7,
  Iu as k8,
  Ru as k9,
  Vh as kA,
  kh as kB,
  Hh as kC,
  Kh as kD,
  Qh as kE,
  td as kF,
  rd as kG,
  im as kH,
  rm as kI,
  wd as kJ,
  Zp as kK,
  Jp as kL,
  Kp as kM,
  Qp as kN,
  tm as kO,
  em as kP,
  Ad as kQ,
  Id as kR,
  Ld as kS,
  Dd as kT,
  _g as kU,
  Dp as kV,
  Up as kW,
  cf as kX,
  hf as kY,
  pf as kZ,
  fm as k_,
  Lu as ka,
  zu as kb,
  Vu as kc,
  Fu as kd,
  Wu as ke,
  ju as kf,
  qu as kg,
  Xu as kh,
  Yu as ki,
  Ku as kj,
  th as kk,
  eh as kl,
  nh as km,
  ih as kn,
  rh as ko,
  sh as kp,
  ah as kq,
  ch as kr,
  fh as ks,
  gh as kt,
  vh as ku,
  wh as kv,
  Ah as kw,
  Dh as kx,
  Oh as ky,
  zh as kz,
  Wn as l,
  bh as l$,
  Mm as l0,
  Am as l1,
  Zm as l2,
  Jm as l3,
  Km as l4,
  wp as l5,
  Rh as l6,
  Rf as l7,
  hv as l8,
  jd as l9,
  qp as lA,
  Xp as lB,
  Yp as lC,
  gd as lD,
  yd as lE,
  xd as lF,
  dm as lG,
  hp as lH,
  dp as lI,
  lm as lJ,
  jf as lK,
  qf as lL,
  Xf as lM,
  Yf as lN,
  $f as lO,
  Zf as lP,
  Qf as lQ,
  tg as lR,
  sg as lS,
  ag as lT,
  lg as lU,
  ug as lV,
  dg as lW,
  mg as lX,
  ny as lY,
  iy as lZ,
  ry as l_,
  Xd as la,
  Yd as lb,
  $d as lc,
  Jd as ld,
  Kd as le,
  tp as lf,
  fp as lg,
  bp as lh,
  Sp as li,
  Vd as lj,
  Fd as lk,
  Bd as ll,
  Hd as lm,
  Gd as ln,
  op as lo,
  kp as lp,
  Cp as lq,
  Ep as lr,
  Pp as ls,
  Ip as lt,
  bf as lu,
  Sf as lv,
  yf as lw,
  Gp as lx,
  Wp as ly,
  jp as lz,
  jn as m,
  Sh as m0,
  gy as m1,
  vy as m2,
  yy as m3,
  xy as m4,
  Sy as m5,
  Cy as m6,
  Ey as m7,
  Iy as m8,
  Ry as m9,
  Ly as ma,
  Uy as mb,
  zy as mc,
  Vy as md,
  Fy as me,
  ky as mf,
  By as mg,
  Hy as mh,
  Gy as mi,
  Wy as mj,
  jy as mk,
  Uf as ml,
  qy as mm,
  te as n,
  fi as o,
  ls as p,
  vs as q,
  yt as r,
  Fs as s,
  ha as t,
  Ws as u,
  en as v,
  rt as w,
  Je as x,
  Xe as y,
  je as z,
};
//# sourceMappingURL=82017e69.js.map
