import { MathUtils, Vector3 } from "three";
// max size of buffer which can be indexed by 16bit integer
export const MAX_16BIT_SIZE = 0x10000;
export function getPerspectiveViewWorldSize(fov, distance) {
    return Math.tan(fov * 0.5 * MathUtils.DEG2RAD) * distance;
}
export function iterate(array, loop) {
    if (Array.isArray(array)) {
        for (let i = 0; i < array.length; i++)
            loop(array[i], i);
    }
    else {
        loop(array, 0);
    }
}
export function calculate2dProjection(positions2d, geometryPositions, positionLength, offset, n1) {
    // Determine dominant axis for projection
    let axis;
    if (Math.abs(n1.x) > Math.abs(n1.y) && Math.abs(n1.x) > Math.abs(n1.z)) {
        axis = 0; // X is dominant
    }
    else if (Math.abs(n1.y) > Math.abs(n1.z)) {
        axis = 1; // Y is dominant
    }
    else {
        axis = 2; // Z is dominant
    }
    for (let i = 0; i < positionLength; i++) {
        const base = offset + i * 3;
        let x, y;
        switch (axis) {
            case 0: // X dominant
                if (n1.x > 0) {
                    x = geometryPositions[base + 1];
                    y = geometryPositions[base + 2];
                }
                else {
                    x = geometryPositions[base + 2];
                    y = geometryPositions[base + 1];
                }
                break;
            case 1: // Y dominant
                if (n1.y > 0) {
                    x = geometryPositions[base + 2];
                    y = geometryPositions[base];
                }
                else {
                    x = geometryPositions[base];
                    y = geometryPositions[base + 2];
                }
                break;
            case 2: // Z dominant
            default:
                if (n1.z > 0) {
                    x = geometryPositions[base];
                    y = geometryPositions[base + 1];
                }
                else {
                    x = geometryPositions[base + 1];
                    y = geometryPositions[base];
                }
                break;
        }
        positions2d[i * 2] = x;
        positions2d[i * 2 + 1] = y;
    }
}
export function calculateNormalFromPositions(points, target, count, offset = 0) {
    target.set(0, 0, 0);
    let j = 0;
    for (let i = 0, length = count; i < length; i++) {
        j = (i + 1) % count;
        target.x +=
            (points[offset + i * 3 + 1] - points[offset + j * 3 + 1]) *
                (points[offset + i * 3 + 2] + points[offset + j * 3 + 2]);
        target.y +=
            (points[offset + i * 3 + 2] - points[offset + j * 3 + 2]) *
                (points[offset + i * 3] + points[offset + j * 3]);
        target.z +=
            (points[offset + i * 3] - points[offset + j * 3]) *
                (points[offset + i * 3 + 1] + points[offset + j * 3 + 1]);
    }
    target.normalize();
}
export function getProjectionDimensions(positions, normal) {
    const x = Math.abs(normal.x);
    const y = Math.abs(normal.y);
    const z = Math.abs(normal.z);
    return z > x && z > y ? normal.z > 0 ? [0, 1] : [1, 0] :
        y > x && y > z ? normal.y > 0 ? [2, 0] : [0, 2] :
            normal.x > 0 ? [1, 2] : [2, 1];
}
// Remove geometry attribute array from RAM after it is transfered to VRAM
export function disposeArray() {
    // @ts-ignore
    delete this.array;
}
// Remove image from RAM after they are transfered to VRAM
export function disposeImage() {
    // @ts-ignore old threejs
    delete this.image;
    // @ts-ignore newer threejs
    delete this.source.data;
}
export class Vector3Const {
    static zero = Object.freeze(new Vector3(0, 0, 0));
    static one = Object.freeze(new Vector3(1, 1, 1));
    static up = Object.freeze(new Vector3(0, 0, 1));
    static down = Object.freeze(new Vector3(0, 0, -1));
    static forward = Object.freeze(new Vector3(0, 1, 0));
    static back = Object.freeze(new Vector3(0, -1, 0));
    static right = Object.freeze(new Vector3(1, 0, 0));
    static left = Object.freeze(new Vector3(-1, 0, 0));
    // Original threejs math is Y-up based
    static threejsUp = Object.freeze(new Vector3(0, 1, 0));
    static threejsDown = Object.freeze(new Vector3(0, -1, 0));
    static threejsForward = Object.freeze(new Vector3(0, 0, 1));
    static threejsBack = Object.freeze(new Vector3(0, 0, -1));
    // For historical reasons threejs camera is looking back
    static threejsCameraForward = Object.freeze(new Vector3(0, 0, -1));
    static threejsCameraBack = Object.freeze(new Vector3(0, 0, 1));
}
/**
 * Calls a function on each range of the given TypedRanges object, if it exists. Treats count=0xffffffff as Infinity.
 * @param ranges A TypedRanges object
 * @param fn A function that is called for each range, i.e., (start, count) pair
 */
export function iterateTypedRanges(ranges, fn) {
    if (!ranges || ranges.starts.length === 0)
        return;
    for (let i = 0; i < ranges.starts.length; ++i)
        fn(ranges.starts[i], ranges.counts[i] === 0xffffffff ? Infinity : ranges.counts[i]);
}
/**
 * Creates a frustum that resembles a ray: The frustum is infinitely narrow but infinitely long, such that it follows
 * the ray from its origin to infinity in the same direction. In other words, all planes of the frustum except the far
 * plane intersect the ray origin, such that the near plane faces the direction of the ray and the side planes form an
 * infinitely narrow "rectangle" in the direction of the ray. The far plane is infinitely far away in the direction of
 * the ray.
 * @param frustum The output frustum
 * @param ray The input ray
 */
export const frustumFromRay = (() => {
    const target = new Vector3();
    const v = new Vector3();
    return (frustum, ray) => {
        target.copy(ray.origin).add(ray.direction);
        frustum.planes[0].setFromCoplanarPoints(ray.origin, target, v.copy(ray.origin).add(Vector3Const.right));
        frustum.planes[1].setFromCoplanarPoints(ray.origin, target, v.copy(ray.origin).add(Vector3Const.left));
        frustum.planes[2].setFromCoplanarPoints(ray.origin, target, v.copy(ray.origin).add(Vector3Const.up));
        frustum.planes[3].setFromCoplanarPoints(ray.origin, target, v.copy(ray.origin).add(Vector3Const.down));
        frustum.planes[4].normal.copy(ray.direction).multiplyScalar(-1);
        frustum.planes[4].constant = Infinity;
        frustum.planes[5].normal.copy(ray.direction);
        frustum.planes[5].constant = ray.origin.length();
        return frustum;
    };
})();
/**
 * A Map that maps pairs of numbers to a value of type T.
 */
export class PairMap {
    map = new Map();
    createKey(a, b) {
        return `${a}_${b}`;
    }
    get(a, b) {
        return this.map.get(this.createKey(a, b));
    }
    set(a, b, value) {
        this.map.set(this.createKey(a, b), value);
    }
    has(a, b) {
        return this.map.has(this.createKey(a, b));
    }
    clear() {
        this.map.clear();
    }
}
/**
 * Creates an adjacency list (in the context of graph theory) from a mesh defined by its index array.
 * The adjacency list maps each triangle, represented by its index in the index array, to its neighbouring triangles.
 * Two triangles are considered neighbours if they share exactly one edge.
 * The adjacency list is in the form [a0, b0, c0, a1, b1, c2, ...], where (ai, bi, ci) are the three neighbours of
 * triangle i, in order. If a triangle has no neighbour on that position, the index of that neighbour points t the
 * triangle itself.
 */
export const meshToAdjacencyList = (() => {
    const halfEdgeMap = new PairMap();
    return (indices) => {
        halfEdgeMap.clear();
        for (let i = 0; i < indices.length / 3; ++i) {
            const a = indices[3 * i];
            const b = indices[3 * i + 1];
            const c = indices[3 * i + 2];
            halfEdgeMap.set(a, b, i);
            halfEdgeMap.set(b, c, i);
            halfEdgeMap.set(c, a, i);
        }
        const adjacencyList = new Uint32Array(indices.length);
        for (let i = 0; i < indices.length / 3; ++i) {
            const a = indices[3 * i];
            const b = indices[3 * i + 1];
            const c = indices[3 * i + 2];
            adjacencyList[3 * i] = halfEdgeMap.has(b, a) ? halfEdgeMap.get(b, a) : i; // If no neighbour, point to self
            adjacencyList[3 * i + 1] = halfEdgeMap.has(c, b) ? halfEdgeMap.get(c, b) : i;
            adjacencyList[3 * i + 2] = halfEdgeMap.has(a, c) ? halfEdgeMap.get(a, c) : i;
        }
        return adjacencyList;
    };
})();
/**
 * Reduces a mesh by collapsing vertices that have the same position.
 * This function modifies the given index array in place. The positions array remains unchanged.
 * The index array is updated to point to the first of any duplicated vertices in the positions array.
 * Unused vertices are not removed and vertices are not rearranged.
 * NB: Two vertices are considered the same if their positions are exactly equal, with no floating-point precision
 * tolerance.
 */
export const reduceMesh = (() => {
    const getKey = (positions, i) => {
        const x = positions[3 * i];
        const y = positions[3 * i + 1];
        const z = positions[3 * i + 2];
        return `${x}_${y}_${z}`;
    };
    return (positions, indices) => {
        const positionMap = new Map();
        for (let i = 0; i < positions.length / 3; ++i) {
            const key = getKey(positions, i);
            if (!positionMap.has(key))
                positionMap.set(key, i);
        }
        for (let i = 0; i < indices.length; ++i) {
            const key = getKey(positions, indices[i]);
            indices[i] = positionMap.get(key);
        }
    };
})();
export class FrequencyMap {
    map = new Map();
    onZero;
    increase(value) {
        if (value === undefined || value === null)
            return;
        this.map.set(value, (this.map.get(value) ?? 0) + 1);
    }
    decrease(value) {
        const freq = this.map.get(value);
        if (!freq)
            return;
        if (freq === 1) {
            this.map.delete(value);
            if (this.onZero)
                this.onZero(value);
        }
        else {
            this.map.set(value, freq - 1);
        }
    }
    has(value) {
        return this.map.has(value);
    }
    get(value) {
        return this.map.get(value) ?? 0;
    }
}
//# sourceMappingURL=common-utils.js.map