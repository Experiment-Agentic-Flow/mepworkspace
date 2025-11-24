import { Frustum, Vector3 } from "three";
export class FrustumHelper {
    static transformFrustum(frustum, matrix, out = new Frustum()) {
        for (let i = 0; i < out.planes.length; i++)
            out.planes[i].copy(frustum.planes[i]).applyMatrix4(matrix);
        return out;
    }
    static planesIntersectBoxInternal = (() => {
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
    static planesIntersectBox(planes, box) {
        return FrustumHelper.planesIntersectBoxInternal(planes, box, false);
    }
    static planesContainBox(planes, box) {
        return FrustumHelper.planesIntersectBoxInternal(planes, box, true);
    }
    static insideNonIntersectingPlanes(point, clipPlanes) {
        let insideClipPlanes = true;
        for (const clipPlane of clipPlanes)
            insideClipPlanes = insideClipPlanes && clipPlane.distanceToPoint(point) >= 0;
        return insideClipPlanes;
    }
}
//# sourceMappingURL=FrustumHelper.js.map