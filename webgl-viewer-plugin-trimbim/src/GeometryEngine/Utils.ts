import { Box3, Matrix4, Plane, Vector3, TypedArray, Frustum } from "./ThreeMath";

export class Utils {
    static transformFrustum(frustum: Frustum, matrix: Matrix4, out: Frustum = new Frustum()): Frustum {
        for (let i = 0; i < out.planes.length; i++)
            out.planes[i].copy(frustum.planes[i]).applyMatrix4(matrix);
        return out;
    }

    private static planesIntersectBoxInternal = (() => {
        const point = new Vector3();

        return (planes: Plane[], box: Box3, contain: boolean) => {
            for (let i = 0, length = planes.length; i < length; i++) {
                const normal = planes[i].normal;
                point.set(
                    (normal.x >= 0.0) !== contain ? box.max.x : box.min.x,
                    (normal.y >= 0.0) !== contain ? box.max.y : box.min.y,
                    (normal.z >= 0.0) !== contain ? box.max.z : box.min.z
                );
                if (planes[i].distanceToPoint(point) < 0)
                    return false;
            }
            return true;
        };
    })();

    static planesIntersectBox(planes: Plane[], box: Box3): boolean {
        return Utils.planesIntersectBoxInternal(planes, box, false);
    }

    static planesContainBox(planes: Plane[], box: Box3): boolean {
        return Utils.planesIntersectBoxInternal(planes, box, true);
    }

    public static insideNonIntersectingPlanes(point: Vector3, clipPlanes: Plane[]): boolean {
        let insideClipPlanes = true;
        for (const clipPlane of clipPlanes)
            insideClipPlanes = insideClipPlanes && clipPlane.distanceToPoint(point) > 0;
        return insideClipPlanes;
    }
}

export function affineTransformVector3( matrix: Matrix4, array: TypedArray, offset: number = 0, length: number ): void {
    const e = matrix.elements;
    for ( let i = 0, j = offset; i < length; i += 3, j += 3 ) {
        const x = array[ j     ];
        const y = array[ j + 1 ];
        const z = array[ j + 2 ];
        array[ j     ] = ( e[ 0 ] * x + e[ 4 ] * y + e[ 8  ] * z + e[ 12 ] );
        array[ j + 1 ] = ( e[ 1 ] * x + e[ 5 ] * y + e[ 9  ] * z + e[ 13 ] );
        array[ j + 2 ] = ( e[ 2 ] * x + e[ 6 ] * y + e[ 10 ] * z + e[ 14 ] );
    }
}

export function applyRotationAndScaleToVector3( matrix: Matrix4, array: TypedArray, offset: number = 0, length: number ): void {
    let x = 0.0;
    let y = 0.0;
    let z = 0.0;
    const e = matrix.elements;

    for ( let i = 0, j = offset; i < length; i += 3, j += 3 ) {
        x = array[ j     ];
        y = array[ j + 1 ];
        z = array[ j + 2 ];

        array[ j     ] = ( e[ 0 ] * x + e[ 4 ] * y + e[ 8 ]  * z);
        array[ j + 1 ] = ( e[ 1 ] * x + e[ 5 ] * y + e[ 9 ]  * z);
        array[ j + 2 ] = ( e[ 2 ] * x + e[ 6 ] * y + e[ 10 ] * z);
    }
}
