import { GeometryBuilder } from "./GeometryBuilder";
import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder";
import { TrimbimGeometryType } from "../../interfaces";
import { pickOnSegment, pickOnArc, get2DArcSectionsCount } from "../Pickers";
export class GraphicsGeometryBuilder extends GeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.GraphicsContainer;
        this.producedType = 1 /* LINE */;
        this.prepareModelTypes();
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const geometry = this.buffers[geometryIndex];
        if (!geometry.vertices && buildIfEmpty) {
            const line = this.geometry.graphicsContainers(geometryIndex);
            this.buffers[geometryIndex] = this.build(line, geometry);
        }
        return { geometry: geometry, producedType: this.producedType };
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.graphicsContainersLength(); i < l; i++) {
            const line = this.geometry.graphicsContainers(i);
            this.buffers.push(this.calculateBufferSizes(line));
        }
    }
    calculateBufferSizes(lines) {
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
    build(lines, buffer) {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        buffer = LinePrimitiveBuilder.buildSegments(lines, buffer);
        buffer = LinePrimitiveBuilder.buildArcs(lines, buffer);
        return buffer;
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickEdge(geometryIndex, ray, frustum);
    }
    pickSurface(geometryIndex, ray) {
        return undefined;
    }
    pickEdge(geometryIndex, ray, frustum) {
        const hits = [];
        const lines = this.geometry.graphicsContainers(geometryIndex);
        hits.push(...pickOnSegment(lines, ray, Infinity));
        hits.push(...pickOnArc(lines, ray, Infinity, get2DArcSectionsCount));
        return hits.filter(h => frustum.containsPoint(h.point));
    }
    pickPoint(geometryIndex, ray, frustum) {
        return undefined;
    }
}
//# sourceMappingURL=GraphicsGeometryBuilder.js.map