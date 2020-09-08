import { Vector3, Frustum } from "./ThreeMath";
export class Utils {
    static transformFrustum(frustum, matrix, out = new Frustum()) {
        for (let i = 0; i < out.planes.length; i++)
            out.planes[i].copy(frustum.planes[i]).applyMatrix4(matrix);
        return out;
    }
    static planesIntersectBox(planes, box) {
        return Utils.planesIntersectBoxInternal(planes, box, false);
    }
    static planesContainBox(planes, box) {
        return Utils.planesIntersectBoxInternal(planes, box, true);
    }
    static insideNonIntersectingPlanes(point, clipPlanes) {
        let insideClipPlanes = true;
        for (const clipPlane of clipPlanes)
            insideClipPlanes = insideClipPlanes && clipPlane.distanceToPoint(point) > 0;
        return insideClipPlanes;
    }
}
Utils.planesIntersectBoxInternal = (() => {
    const point = new Vector3();
    return (planes, box, contain) => {
        for (let i = 0, length = planes.length; i < length; i++) {
            const normal = planes[i].normal;
            point.set((normal.x >= 0.0) !== contain ? box.max.x : box.min.x, (normal.y >= 0.0) !== contain ? box.max.y : box.min.y, (normal.z >= 0.0) !== contain ? box.max.z : box.min.z);
            if (planes[i].distanceToPoint(point) < 0)
                return false;
        }
        return true;
    };
})();
export function affineTransformVector3(matrix, array, offset = 0, length) {
    const e = matrix.elements;
    for (let i = 0, j = offset; i < length; i += 3, j += 3) {
        const x = array[j];
        const y = array[j + 1];
        const z = array[j + 2];
        array[j] = (e[0] * x + e[4] * y + e[8] * z + e[12]);
        array[j + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]);
        array[j + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]);
    }
}
export function applyRotationAndScaleToVector3(matrix, array, offset = 0, length) {
    let x = 0.0;
    let y = 0.0;
    let z = 0.0;
    const e = matrix.elements;
    for (let i = 0, j = offset; i < length; i += 3, j += 3) {
        x = array[j];
        y = array[j + 1];
        z = array[j + 2];
        array[j] = (e[0] * x + e[4] * y + e[8] * z);
        array[j + 1] = (e[1] * x + e[5] * y + e[9] * z);
        array[j + 2] = (e[2] * x + e[6] * y + e[10] * z);
    }
}
//# sourceMappingURL=Utils.js.map