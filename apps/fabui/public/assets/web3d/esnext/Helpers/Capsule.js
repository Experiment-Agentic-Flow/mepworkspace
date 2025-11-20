import { Line3, Plane, Vector3 } from "three";
const intersectPoint = new Vector3();
const p1 = new Vector3();
const p2 = new Vector3();
const plane = new Plane();
const line1 = new Line3();
const line2 = new Line3();
/**
 * A mathematical object representing a capsule, for collision physics.
 * The implementation is adapted from code in Three.js/examples/jsm/Capsule.js and Octree.js
 */
export class Capsule {
    start;
    end;
    radius;
    constructor(start = new Vector3(0, 0, 0), end = new Vector3(0, 1, 0), radius = 1) {
        this.start = start;
        this.end = end;
        this.radius = radius;
    }
    clone() {
        return new Capsule(this.start.clone(), this.end.clone(), this.radius);
    }
    set(start, end, radius) {
        this.start.copy(start);
        this.end.copy(end);
        this.radius = radius;
        return this;
    }
    copy(capsule) {
        this.set(capsule.start, capsule.end, capsule.radius);
        return this;
    }
    getCenter(target) {
        return target.copy(this.end).add(this.start).multiplyScalar(0.5);
    }
    translate(v) {
        this.start.add(v);
        this.end.add(v);
        return this;
    }
    /**
     * Transform the capsule start and end vectors.
     * That the capsule radius is not affected, as it would be ambiguous.
     * @param m The transformation matrix
     */
    applyMatrix4(m) {
        this.start.applyMatrix4(m);
        this.end.applyMatrix4(m);
        return this;
    }
    checkAABBAxis(p1x, p1y, p2x, p2y, minx, maxx, miny, maxy, radius) {
        return (minx - p1x < radius || minx - p2x < radius) &&
            (p1x - maxx < radius || p2x - maxx < radius) &&
            (miny - p1y < radius || miny - p2y < radius) &&
            (p1y - maxy < radius || p2y - maxy < radius);
    }
    intersectsBox(box) {
        return this.checkAABBAxis(this.start.x, this.start.y, this.end.x, this.end.y, box.min.x, box.max.x, box.min.y, box.max.y, this.radius) && this.checkAABBAxis(this.start.x, this.start.z, this.end.x, this.end.z, box.min.x, box.max.x, box.min.z, box.max.z, this.radius) && this.checkAABBAxis(this.start.y, this.start.z, this.end.y, this.end.z, box.min.y, box.max.y, box.min.z, box.max.z, this.radius);
    }
    /**
     * Adapted from Three.js/examples/jsm/math/Octree.js implementation
     */
    intersectsTriangle(triangle, result) {
        result.depth = 0;
        triangle.getPlane(plane);
        const d1 = plane.distanceToPoint(this.start) - this.radius;
        const d2 = plane.distanceToPoint(this.end) - this.radius;
        if ((d1 > 0 && d2 > 0) || (d1 < -this.radius && d2 < -this.radius))
            return false;
        const delta = Math.abs(d1 / (Math.abs(d1) + Math.abs(d2)));
        intersectPoint.copy(this.start).lerp(this.end, delta);
        if (triangle.containsPoint(intersectPoint)) {
            result.point.copy(intersectPoint);
            result.normal.copy(plane.normal);
            result.depth = Math.abs(Math.min(d1, d2));
            return true;
        }
        const r2 = this.radius * this.radius;
        line1.set(this.start, this.end);
        for (let i = 0; i < 3; i++) {
            if (i === 0)
                line2.set(triangle.a, triangle.b);
            else if (i === 1)
                line2.set(triangle.b, triangle.c);
            else
                line2.set(triangle.c, triangle.a);
            lineToLineClosestPoints(line1, line2, p1, p2);
            if (p1.distanceToSquared(p2) < r2) {
                result.point.copy(p2);
                result.normal.copy(p1).sub(p2).normalize();
                result.depth = this.radius - p1.distanceTo(p2);
                return true;
            }
        }
        return false;
    }
}
const lineToLineClosestPoints = (() => {
    const r = new Vector3();
    const s = new Vector3();
    const w = new Vector3();
    return (line1, line2, target1, target2) => {
        const EPS = 1e-10;
        r.copy(line1.end).sub(line1.start);
        s.copy(line2.end).sub(line2.start);
        w.copy(line2.start).sub(line1.start);
        const a = r.dot(s);
        const b = r.dot(r);
        const c = s.dot(s);
        const d = s.dot(w);
        const e = r.dot(w);
        let t1;
        let t2;
        const divisor = b * c - a * a;
        if (Math.abs(divisor) < EPS) {
            const d1 = -d / c;
            const d2 = (a - d) / c;
            if (Math.abs(d1 - 0.5) < Math.abs(d2 - 0.5)) {
                t1 = 0;
                t2 = d1;
            }
            else {
                t1 = 1;
                t2 = d2;
            }
        }
        else {
            t1 = (d * a + e * c) / divisor;
            t2 = (t1 * a - d) / c;
        }
        t2 = Math.max(0, Math.min(1, t2));
        t1 = Math.max(0, Math.min(1, t1));
        if (target1)
            target1.copy(r).multiplyScalar(t1).add(line1.start);
        if (target2)
            target2.copy(s).multiplyScalar(t2).add(line2.start);
    };
})();
//# sourceMappingURL=Capsule.js.map