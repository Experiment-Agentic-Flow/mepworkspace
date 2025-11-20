import { Vector3 } from "three";
import { get2DArcSectionsCount } from "../pick-utils.js";
import { Arc3d, Arc3f, GridArc, Line3f } from "../../TrimBim_generated/index.js";
export class LinePrimitiveBuilder {
    static buildSegments(lines, buffer, positionPointer) {
        const segment = new Line3f();
        for (let i = 0, l = lines.lineSegmentsLength(); i < l; i++) {
            lines.lineSegments(i, segment);
            positionPointer = LinePrimitiveBuilder.buildLine(segment, buffer, positionPointer);
        }
        return positionPointer;
    }
    static buildLine(segment, buffer, positionPointer) {
        const start = segment.start();
        const end = segment.end();
        buffer.positions[positionPointer++] = start.x();
        buffer.positions[positionPointer++] = start.y();
        buffer.positions[positionPointer++] = start.z();
        buffer.positions[positionPointer++] = end.x();
        buffer.positions[positionPointer++] = end.y();
        buffer.positions[positionPointer++] = end.z();
        return positionPointer;
    }
    static getTotalArcSectionsCount(lines) {
        let crossSectionCount = 0;
        const arc = new Arc3f();
        for (let i = 0; i < lines.arcsLength(); i++) {
            lines.arcs(i, arc);
            crossSectionCount += get2DArcSectionsCount(arc);
        }
        return crossSectionCount;
    }
    static getTotalGridArcSectionsCount(lines) {
        let crossSectionCount = 0;
        const arc = new Arc3d();
        const gridArc = new GridArc();
        for (let i = 0; i < lines.gridArcsLength(); i++) {
            lines.gridArcs(i, gridArc);
            gridArc.arc(arc);
            crossSectionCount += get2DArcSectionsCount(arc);
        }
        return crossSectionCount;
    }
    static buildArcs(arc, buffer, positionPointer) {
        const crossSectionCount = get2DArcSectionsCount(arc);
        const arcCrossSections = createCrossSections(arc, crossSectionCount);
        buffer.positions[positionPointer++] = arcCrossSections[0].x;
        buffer.positions[positionPointer++] = arcCrossSections[0].y;
        buffer.positions[positionPointer++] = arcCrossSections[0].z;
        for (let j = 1; j < crossSectionCount - 1; j++) {
            buffer.positions[positionPointer++] = arcCrossSections[j].x;
            buffer.positions[positionPointer++] = arcCrossSections[j].y;
            buffer.positions[positionPointer++] = arcCrossSections[j].z;
            buffer.positions[positionPointer++] = arcCrossSections[j].x;
            buffer.positions[positionPointer++] = arcCrossSections[j].y;
            buffer.positions[positionPointer++] = arcCrossSections[j].z;
        }
        buffer.positions[positionPointer++] = arcCrossSections[crossSectionCount - 1].x;
        buffer.positions[positionPointer++] = arcCrossSections[crossSectionCount - 1].y;
        buffer.positions[positionPointer++] = arcCrossSections[crossSectionCount - 1].z;
        return positionPointer;
    }
}
export function createCrossSections(arc, arcCrossSectionCount) {
    const arcCenter = new Vector3();
    const arcAxis = new Vector3();
    const arcStart = new Vector3();
    const arcEnd = new Vector3();
    const arcMids = [];
    const arcCrossSections = [];
    arcCenter.set(arc.center().x(), arc.center().y(), arc.center().z());
    arcAxis.set(arc.axis().x(), arc.axis().y(), arc.axis().z());
    arcStart.set(arc.refDirection().x(), arc.refDirection().y(), arc.refDirection().z());
    for (let j = 0; j < arcCrossSectionCount - 2; j++) {
        arcMids[j] = new Vector3();
        arcMids[j].copy(arcStart);
        arcMids[j].applyAxisAngle(arcAxis, arc.angle() * (j + 1) / (arcCrossSectionCount - 1));
        arcMids[j].multiplyScalar(arc.radius());
        arcMids[j].add(arcCenter);
    }
    arcEnd.copy(arcStart);
    arcEnd.applyAxisAngle(arcAxis, arc.angle());
    arcEnd.multiplyScalar(arc.radius());
    arcEnd.add(arcCenter);
    arcStart.multiplyScalar(arc.radius());
    arcStart.add(arcCenter);
    arcCrossSections.push(arcStart);
    arcCrossSections.push(...arcMids);
    arcCrossSections.push(arcEnd);
    return arcCrossSections;
}
//# sourceMappingURL=LinePrimitiveBuilder.js.map