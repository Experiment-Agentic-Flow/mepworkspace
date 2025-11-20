import { GeometryBuilder } from "./GeometryBuilder.js";
export class LineGeometryBuilder extends GeometryBuilder {
    pickLine = (() => {
        const hits = [];
        return (geometryIndex, ray, frustum) => {
            hits.length = 0;
            const callback = ((pointOnRay, pointOnSegment, start, end, rayDistanceSq) => {
                if (!frustum.containsPoint(pointOnSegment))
                    return;
                hits.push({
                    point: pointOnSegment.clone(),
                    distanceSqToRay: rayDistanceSq,
                    snapLineStart: start.clone(),
                    snapLineEnd: end.clone()
                });
            });
            this.pickLineWithCallback(geometryIndex, ray, callback);
            return hits;
        };
    })();
}
//# sourceMappingURL=LineGeometryBuilder.js.map