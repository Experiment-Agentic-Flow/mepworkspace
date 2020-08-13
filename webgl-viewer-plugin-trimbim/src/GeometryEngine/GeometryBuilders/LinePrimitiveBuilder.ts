import { Trimble } from "../../TrimBim_generated";
import { Geometry } from "./GeometryBuilder";
import { Vector3 } from "../ThreeMath";

import Fbs = Trimble.Technology.TrimBim.Fbs;
import { get2DArcSectionsCount } from "../Pickers";
import { createCrossSections } from "./SweptDiskSolidGeometryBuilder";

export class LinePrimitiveBuilder {
    public static buildSegments(
        lines: Fbs.GraphicsContainer | Fbs.Directrix,
        buffer: Geometry
    ): Geometry {
        const lineSegmentsLength = lines.lineSegmentsLength();

        for (let i = 0; i < lineSegmentsLength; i++) {
            const segment = lines.lineSegments(i);

            LinePrimitiveBuilder.buildLine(segment, buffer);
        }

        return buffer;
    }

    public static buildLine(segment: Fbs.Line3d | Fbs.Line3f, buffer: Geometry): void {
        const start = segment.start();
        const end = segment.end();

        buffer.vertices[buffer.vertexPointer] = start.x();
        buffer.vertices[buffer.vertexPointer + 1] = start.y();
        buffer.vertices[buffer.vertexPointer + 2] = start.z();

        buffer.vertices[buffer.vertexPointer + 3] = end.x();
        buffer.vertices[buffer.vertexPointer + 4] = end.y();
        buffer.vertices[buffer.vertexPointer + 5] = end.z();

        buffer.vertexPointer += 6;
    }

    public static getTotalArcSectionsCount(lines: Fbs.GraphicsContainer | Fbs.Directrix): number {
        let crossSectionCount = 0;
        const arc = new Trimble.Technology.TrimBim.Fbs.Arc3f();
        for (let i = 0; i < lines.arcsLength(); i++) {
            lines.arcs(i, arc);
            crossSectionCount += get2DArcSectionsCount(arc);
        }
        return crossSectionCount;
    }

    public static buildArcs(lines: Fbs.GraphicsContainer | Fbs.Directrix, buffer: Geometry): Geometry {
        const arc = new Trimble.Technology.TrimBim.Fbs.Arc3f();
        let arcCrossSections: Vector3[] = [];

        for (let i = 0, l = lines.arcsLength(); i < l; i++) {
            lines.arcs(i, arc);
            const crossSectionCount = get2DArcSectionsCount(arc);
            arcCrossSections = createCrossSections(arc, crossSectionCount);

            buffer.vertices[buffer.vertexPointer] = arcCrossSections[0].x;
            buffer.vertices[buffer.vertexPointer + 1] = arcCrossSections[0].y;
            buffer.vertices[buffer.vertexPointer + 2] = arcCrossSections[0].z;
            buffer.vertexPointer += 3;

            for (let j = 1; j < crossSectionCount - 1; j++) {
                buffer.vertices[buffer.vertexPointer] = arcCrossSections[j].x;
                buffer.vertices[buffer.vertexPointer + 1] = arcCrossSections[j].y;
                buffer.vertices[buffer.vertexPointer + 2] = arcCrossSections[j].z;
                buffer.vertices[buffer.vertexPointer + 3] = arcCrossSections[j].x;
                buffer.vertices[buffer.vertexPointer + 4] = arcCrossSections[j].y;
                buffer.vertices[buffer.vertexPointer + 5] = arcCrossSections[j].z;
                buffer.vertexPointer += 6;
            }

            buffer.vertices[buffer.vertexPointer + 0] = arcCrossSections[crossSectionCount - 1].x;
            buffer.vertices[buffer.vertexPointer + 1] = arcCrossSections[crossSectionCount - 1].y;
            buffer.vertices[buffer.vertexPointer + 2] = arcCrossSections[crossSectionCount - 1].z;
            buffer.vertexPointer += 3;
        }
        return buffer;
    }
}
