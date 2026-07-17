const t = [
  '00',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '0a',
  '0b',
  '0c',
  '0d',
  '0e',
  '0f',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '1a',
  '1b',
  '1c',
  '1d',
  '1e',
  '1f',
  '20',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '2a',
  '2b',
  '2c',
  '2d',
  '2e',
  '2f',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '36',
  '37',
  '38',
  '39',
  '3a',
  '3b',
  '3c',
  '3d',
  '3e',
  '3f',
  '40',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
  '49',
  '4a',
  '4b',
  '4c',
  '4d',
  '4e',
  '4f',
  '50',
  '51',
  '52',
  '53',
  '54',
  '55',
  '56',
  '57',
  '58',
  '59',
  '5a',
  '5b',
  '5c',
  '5d',
  '5e',
  '5f',
  '60',
  '61',
  '62',
  '63',
  '64',
  '65',
  '66',
  '67',
  '68',
  '69',
  '6a',
  '6b',
  '6c',
  '6d',
  '6e',
  '6f',
  '70',
  '71',
  '72',
  '73',
  '74',
  '75',
  '76',
  '77',
  '78',
  '79',
  '7a',
  '7b',
  '7c',
  '7d',
  '7e',
  '7f',
  '80',
  '81',
  '82',
  '83',
  '84',
  '85',
  '86',
  '87',
  '88',
  '89',
  '8a',
  '8b',
  '8c',
  '8d',
  '8e',
  '8f',
  '90',
  '91',
  '92',
  '93',
  '94',
  '95',
  '96',
  '97',
  '98',
  '99',
  '9a',
  '9b',
  '9c',
  '9d',
  '9e',
  '9f',
  'a0',
  'a1',
  'a2',
  'a3',
  'a4',
  'a5',
  'a6',
  'a7',
  'a8',
  'a9',
  'aa',
  'ab',
  'ac',
  'ad',
  'ae',
  'af',
  'b0',
  'b1',
  'b2',
  'b3',
  'b4',
  'b5',
  'b6',
  'b7',
  'b8',
  'b9',
  'ba',
  'bb',
  'bc',
  'bd',
  'be',
  'bf',
  'c0',
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
  'c6',
  'c7',
  'c8',
  'c9',
  'ca',
  'cb',
  'cc',
  'cd',
  'ce',
  'cf',
  'd0',
  'd1',
  'd2',
  'd3',
  'd4',
  'd5',
  'd6',
  'd7',
  'd8',
  'd9',
  'da',
  'db',
  'dc',
  'dd',
  'de',
  'df',
  'e0',
  'e1',
  'e2',
  'e3',
  'e4',
  'e5',
  'e6',
  'e7',
  'e8',
  'e9',
  'ea',
  'eb',
  'ec',
  'ed',
  'ee',
  'ef',
  'f0',
  'f1',
  'f2',
  'f3',
  'f4',
  'f5',
  'f6',
  'f7',
  'f8',
  'f9',
  'fa',
  'fb',
  'fc',
  'fd',
  'fe',
  'ff',
];
let r = 1234567;
const e = Math.PI / 180,
  s = 180 / Math.PI;
function a() {
  const r = (4294967295 * Math.random()) | 0,
    e = (4294967295 * Math.random()) | 0,
    s = (4294967295 * Math.random()) | 0,
    a = (4294967295 * Math.random()) | 0;
  return (
    t[255 & r] +
    t[(r >> 8) & 255] +
    t[(r >> 16) & 255] +
    t[(r >> 24) & 255] +
    '-' +
    t[255 & e] +
    t[(e >> 8) & 255] +
    '-' +
    t[((e >> 16) & 15) | 64] +
    t[(e >> 24) & 255] +
    '-' +
    t[(63 & s) | 128] +
    t[(s >> 8) & 255] +
    '-' +
    t[(s >> 16) & 255] +
    t[(s >> 24) & 255] +
    t[255 & a] +
    t[(a >> 8) & 255] +
    t[(a >> 16) & 255] +
    t[(a >> 24) & 255]
  ).toLowerCase();
}
function i(t, r, e) {
  return Math.max(r, Math.min(e, t));
}
function n(t, r) {
  return ((t % r) + r) % r;
}
function h(t, r, e) {
  return (1 - e) * t + e * r;
}
function o(t, r) {
  switch (r.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return t / 4294967295;
    case Uint16Array:
      return t / 65535;
    case Uint8Array:
      return t / 255;
    case Int32Array:
      return Math.max(t / 2147483647, -1);
    case Int16Array:
      return Math.max(t / 32767, -1);
    case Int8Array:
      return Math.max(t / 127, -1);
    default:
      throw new Error('Invalid component type.');
  }
}
function u(t, r) {
  switch (r.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return Math.round(4294967295 * t);
    case Uint16Array:
      return Math.round(65535 * t);
    case Uint8Array:
      return Math.round(255 * t);
    case Int32Array:
      return Math.round(2147483647 * t);
    case Int16Array:
      return Math.round(32767 * t);
    case Int8Array:
      return Math.round(127 * t);
    default:
      throw new Error('Invalid component type.');
  }
}
const c = {
  DEG2RAD: e,
  RAD2DEG: s,
  generateUUID: a,
  clamp: i,
  euclideanModulo: n,
  mapLinear: function (t, r, e, s, a) {
    return s + ((t - r) * (a - s)) / (e - r);
  },
  inverseLerp: function (t, r, e) {
    return t !== r ? (e - t) / (r - t) : 0;
  },
  lerp: h,
  damp: function (t, r, e, s) {
    return h(t, r, 1 - Math.exp(-e * s));
  },
  pingpong: function (t, r = 1) {
    return r - Math.abs(n(t, 2 * r) - r);
  },
  smoothstep: function (t, r, e) {
    return t <= r ? 0 : t >= e ? 1 : (t = (t - r) / (e - r)) * t * (3 - 2 * t);
  },
  smootherstep: function (t, r, e) {
    return t <= r ? 0 : t >= e ? 1 : (t = (t - r) / (e - r)) * t * t * (t * (6 * t - 15) + 10);
  },
  randInt: function (t, r) {
    return t + Math.floor(Math.random() * (r - t + 1));
  },
  randFloat: function (t, r) {
    return t + Math.random() * (r - t);
  },
  randFloatSpread: function (t) {
    return t * (0.5 - Math.random());
  },
  seededRandom: function (t) {
    void 0 !== t && (r = t);
    let e = (r += 1831565813);
    return (
      (e = Math.imul(e ^ (e >>> 15), 1 | e)),
      (e ^= e + Math.imul(e ^ (e >>> 7), 61 | e)),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  },
  degToRad: function (t) {
    return t * e;
  },
  radToDeg: function (t) {
    return t * s;
  },
  isPowerOfTwo: function (t) {
    return !(t & (t - 1)) && 0 !== t;
  },
  ceilPowerOfTwo: function (t) {
    return Math.pow(2, Math.ceil(Math.log(t) / Math.LN2));
  },
  floorPowerOfTwo: function (t) {
    return Math.pow(2, Math.floor(Math.log(t) / Math.LN2));
  },
  setQuaternionFromProperEuler: function (t, r, e, s, a) {
    const i = Math.cos,
      n = Math.sin,
      h = i(e / 2),
      o = n(e / 2),
      u = i((r + s) / 2),
      c = n((r + s) / 2),
      y = i((r - s) / 2),
      d = n((r - s) / 2),
      x = i((s - r) / 2),
      l = n((s - r) / 2);
    switch (a) {
      case 'XYX':
        t.set(h * c, o * y, o * d, h * u);
        break;
      case 'YZY':
        t.set(o * d, h * c, o * y, h * u);
        break;
      case 'ZXZ':
        t.set(o * y, o * d, h * c, h * u);
        break;
      case 'XZX':
        t.set(h * c, o * l, o * x, h * u);
        break;
      case 'YXY':
        t.set(o * x, h * c, o * l, h * u);
        break;
      case 'ZYZ':
        t.set(o * l, o * x, h * c, h * u);
        break;
      default:
        console.warn('THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: ' + a);
    }
  },
  normalize: u,
  denormalize: o,
};
class y {
  constructor(t = 0, r = 0) {
    ((y.prototype.isVector2 = !0), (this.x = t), (this.y = r));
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
  set(t, r) {
    return ((this.x = t), (this.y = r), this);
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
  setComponent(t, r) {
    switch (t) {
      case 0:
        this.x = r;
        break;
      case 1:
        this.y = r;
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
  addVectors(t, r) {
    return ((this.x = t.x + r.x), (this.y = t.y + r.y), this);
  }
  addScaledVector(t, r) {
    return ((this.x += t.x * r), (this.y += t.y * r), this);
  }
  sub(t) {
    return ((this.x -= t.x), (this.y -= t.y), this);
  }
  subScalar(t) {
    return ((this.x -= t), (this.y -= t), this);
  }
  subVectors(t, r) {
    return ((this.x = t.x - r.x), (this.y = t.y - r.y), this);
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
    const r = this.x,
      e = this.y,
      s = t.elements;
    return ((this.x = s[0] * r + s[3] * e + s[6]), (this.y = s[1] * r + s[4] * e + s[7]), this);
  }
  min(t) {
    return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), this);
  }
  max(t) {
    return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), this);
  }
  clamp(t, r) {
    return ((this.x = i(this.x, t.x, r.x)), (this.y = i(this.y, t.y, r.y)), this);
  }
  clampScalar(t, r) {
    return ((this.x = i(this.x, t, r)), (this.y = i(this.y, t, r)), this);
  }
  clampLength(t, r) {
    const e = this.length();
    return this.divideScalar(e || 1).multiplyScalar(i(e, t, r));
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
    const r = Math.sqrt(this.lengthSq() * t.lengthSq());
    if (0 === r) return Math.PI / 2;
    const e = this.dot(t) / r;
    return Math.acos(i(e, -1, 1));
  }
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  distanceToSquared(t) {
    const r = this.x - t.x,
      e = this.y - t.y;
    return r * r + e * e;
  }
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
  }
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  lerp(t, r) {
    return ((this.x += (t.x - this.x) * r), (this.y += (t.y - this.y) * r), this);
  }
  lerpVectors(t, r, e) {
    return ((this.x = t.x + (r.x - t.x) * e), (this.y = t.y + (r.y - t.y) * e), this);
  }
  equals(t) {
    return t.x === this.x && t.y === this.y;
  }
  fromArray(t, r = 0) {
    return ((this.x = t[r]), (this.y = t[r + 1]), this);
  }
  toArray(t = [], r = 0) {
    return ((t[r] = this.x), (t[r + 1] = this.y), t);
  }
  fromBufferAttribute(t, r) {
    return ((this.x = t.getX(r)), (this.y = t.getY(r)), this);
  }
  rotateAround(t, r) {
    const e = Math.cos(r),
      s = Math.sin(r),
      a = this.x - t.x,
      i = this.y - t.y;
    return ((this.x = a * e - i * s + t.x), (this.y = a * s + i * e + t.y), this);
  }
  random() {
    return ((this.x = Math.random()), (this.y = Math.random()), this);
  }
  *[Symbol.iterator]() {
    (yield this.x, yield this.y);
  }
}
export { e as D, c as M, s as R, y as V, i as c, o as d, n as e, a as g, h as l, u as n };
//# sourceMappingURL=cf35673f.js.map
