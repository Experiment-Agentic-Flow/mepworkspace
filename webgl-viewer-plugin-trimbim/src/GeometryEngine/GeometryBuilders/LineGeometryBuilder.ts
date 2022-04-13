import {GeometryBuilder} from "./GeometryBuilder";
import {HitPoint} from "../HitPoint";
import {Frustum, Ray, Vector3} from "three";
import {LineSegmentPickCallback} from "../pick-utils";

export abstract class LineGeometryBuilder extends GeometryBuilder {
    pickLine = (() => {
        const hits: HitPoint[] = [];

        return (geometryIndex: number, ray: Ray, frustum: Frustum, rayPoint: boolean = false): HitPoint[] => {
            hits.length = 0;

            const callback = ((pointOnRay: Vector3, pointOnSegment: Vector3, start: Vector3, end: Vector3, rayDistanceSq: number) => {
                if (!frustum.containsPoint(pointOnSegment)) return;

                hits.push({
                    point: rayPoint ? pointOnRay.clone() : pointOnSegment.clone(),
                    distanceSqToRay: rayDistanceSq,
                    snapLineStart: start.clone(),
                    snapLineEnd: end.clone()
                } as HitPoint);
            }) as LineSegmentPickCallback;
            this.pickLineWithCallback(geometryIndex, ray, callback);

            return hits;
        };
    })();

    abstract pickLineWithCallback(geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback): void
}
