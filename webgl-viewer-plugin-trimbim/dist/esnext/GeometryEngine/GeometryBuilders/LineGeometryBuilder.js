import { GeometryBuilder } from "./GeometryBuilder";
export class LineGeometryBuilder extends GeometryBuilder {
    constructor() {
        super(...arguments);
        this.pickLine = (() => {
            const hits = [];
            return (geometryIndex, ray, frustum, rayPoint = false) => {
                hits.length = 0;
                const callback = ((pointOnRay, pointOnSegment, start, end, rayDistanceSq) => {
                    if (!frustum.containsPoint(pointOnSegment))
                        return;
                    hits.push({
                        point: rayPoint ? pointOnRay.clone() : pointOnSegment.clone(),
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
}
//# sourceMappingURL=LineGeometryBuilder.js.map