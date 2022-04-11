import { GeometryData } from "./GeometryBuilder";
import { Vector3 } from "three";
import { get2DArcSectionsCount } from "../pick-utils";
import {Arc3f, Directrix, GraphicsContainer, Line3d, Line3f} from "../../TrimBim_generated";

export class LinePrimitiveBuilder {
    public static buildSegments(lines: GraphicsContainer | Directrix, buffer: GeometryData, positionPointer: number): number {
        const segment = new Line3f();
        for (let i = 0, l = lines.lineSegmentsLength(); i < l; i++) {
            lines.lineSegments(i, segment);
            positionPointer = LinePrimitiveBuilder.buildLine(segment, buffer, positionPointer);
        }
        return positionPointer;
    }

    public static buildLine(segment: Line3d | Line3f, buffer: GeometryData, positionPointer: number): number {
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

    public static getTotalArcSectionsCount(lines: GraphicsContainer | Directrix): number {
        let crossSectionCount = 0;
        const arc = new Arc3f();
        for (let i = 0; i < lines.arcsLength(); i++) {
            lines.arcs(i, arc);
            crossSectionCount += get2DArcSectionsCount(arc);
        }
        return crossSectionCount;
    }

    public static buildArcs(lines: GraphicsContainer | Directrix, buffer: GeometryData, positionPointer: number): number {
        const arc = new Arc3f();
        let arcCrossSections: Vector3[] = [];

        for (let i = 0, l = lines.arcsLength(); i < l; i++) {
            lines.arcs(i, arc);
            const crossSectionCount = get2DArcSectionsCount(arc);
            arcCrossSections = createCrossSections(arc, crossSectionCount);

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
        }
        return positionPointer;
    }
}

export function createCrossSections(arc: Arc3f, arcCrossSectionCount: number): Vector3[] {
    const arcCenter = new Vector3();
    const arcAxis = new Vector3();
    const arcStart = new Vector3();
    const arcEnd = new Vector3();
    const arcMids: Vector3[] = [];
    const arcCrossSections: Vector3[] = [];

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

