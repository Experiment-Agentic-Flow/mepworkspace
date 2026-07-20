// Polyfill DOMMatrix for JSDOM — required by pdfjs-dist which is a transitive dependency.
// JSDOM does not include DOMMatrix; this minimal stub satisfies the pdfjs module loader.
if (typeof (global as any).DOMMatrix === 'undefined') {
  (global as any).DOMMatrix = class DOMMatrix {
    a = 1;
    b = 0;
    c = 0;
    d = 1;
    e = 0;
    f = 0;
    m11 = 1;
    m12 = 0;
    m13 = 0;
    m14 = 0;
    m21 = 0;
    m22 = 1;
    m23 = 0;
    m24 = 0;
    m31 = 0;
    m32 = 0;
    m33 = 1;
    m34 = 0;
    m41 = 0;
    m42 = 0;
    m43 = 0;
    m44 = 1;
    is2D = true;
    isIdentity = true;

    constructor(_init?: number[] | string) {}
    invertSelf() {
      return this;
    }
    multiplySelf() {
      return this;
    }
    preMultiplySelf() {
      return this;
    }
    translate(_tx?: number, _ty?: number, _tz?: number) {
      return this;
    }
    scale(
      _scaleX?: number,
      _scaleY?: number,
      _scaleZ?: number,
      _originX?: number,
      _originY?: number,
      _originZ?: number
    ) {
      return this;
    }
    rotate(_rotX?: number, _rotY?: number, _rotZ?: number) {
      return this;
    }
    rotateAxisAngle(_x?: number, _y?: number, _z?: number, _angle?: number) {
      return this;
    }
    skewX(_sx?: number) {
      return this;
    }
    skewY(_sy?: number) {
      return this;
    }
    transformPoint(_point?: DOMPoint) {
      return new DOMPoint();
    }
    toFloat32Array() {
      return new Float32Array(16);
    }
    toFloat64Array() {
      return new Float64Array(16);
    }
    toString() {
      return 'matrix(1, 0, 0, 1, 0, 0)';
    }
    static fromFloat32Array() {
      return new (global as any).DOMMatrix();
    }
    static fromFloat64Array() {
      return new (global as any).DOMMatrix();
    }
    static fromMatrix() {
      return new (global as any).DOMMatrix();
    }
  };
}
