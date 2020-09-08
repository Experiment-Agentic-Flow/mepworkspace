import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder";
import { Trimble } from "../../TrimBim_generated";
import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "../ThreeMath";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../interfaces";
import { pickOnSegment, pickOnArc, get2DArcSectionsCount } from "../Pickers";

export class GraphicsGeometryBuilder extends GeometryBuilder {
    public readonly geometryType = TrimbimGeometryType.GraphicsContainer;
    public readonly producedType = ObjectType.LINE;

    constructor(geometry: Trimble.Technology.TrimBim.Fbs.ModelGeometry) {
        super(geometry);
        this.prepareModelTypes();
    }

    getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean = true): ObjectGeometryContainer {
        const geometry = this.buffers[geometryIndex];

        if (!geometry.vertices && buildIfEmpty) {
            const line = this.geometry.graphicsContainers(geometryIndex);
            this.buffers[geometryIndex] = this.build(line, geometry);
        }

        return { geometry: geometry, producedType: this.producedType };
    }

    public prepareModelTypes(): void {
        for (let i = 0, l = this.geometry.graphicsContainersLength(); i < l; i++) {
            const line = this.geometry.graphicsContainers(i);
            this.buffers.push(this.calculateBufferSizes(line));
        }
    }

    calculateBufferSizes(lines: Fbs.GraphicsContainer): Geometry {
        const lineSegmentsLength = lines.lineSegmentsLength();
        const arcsLength = lines.arcsLength();
        const totalLength = lineSegmentsLength * 6 + (LinePrimitiveBuilder.getTotalArcSectionsCount(lines) - 2 * arcsLength) * 6 + 6 * arcsLength;

        return {
            indicesLength: 0,
            verticesLength: totalLength,
            normalsLength: 0,
            uvsLength: 0,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0
        };
    }

    build(
        lines: Fbs.GraphicsContainer,
        buffer: Geometry
    ): Geometry {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);

        buffer = LinePrimitiveBuilder.buildSegments(lines, buffer);
        buffer = LinePrimitiveBuilder.buildArcs(lines, buffer);
        return buffer;
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickEdge(geometryIndex, ray, frustum);
    }

    pickSurface(geometryIndex: number, ray: Ray): HitPoint[] {
        return undefined;
    }

    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        const hits: HitPoint[] = [];
        const lines = this.geometry.graphicsContainers(geometryIndex);
        hits.push(...pickOnSegment(lines, ray, Infinity));
        hits.push(...pickOnArc(lines, ray, Infinity, get2DArcSectionsCount));
        return hits.filter(h => frustum.containsPoint(h.point));
    }

    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return undefined;
    }
}
