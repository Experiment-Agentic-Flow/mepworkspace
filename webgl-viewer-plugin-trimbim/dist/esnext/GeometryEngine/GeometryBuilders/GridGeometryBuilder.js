import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder";
import { Trimble } from "../../TrimBim_generated";
import { GeometryBuilder } from "./GeometryBuilder";
var Fbs = Trimble.Technology.TrimBim.Fbs;
import { TrimbimGeometryType } from "../../interfaces";
import { Ray, Vector3 } from "../ThreeMath";
import { intersectLine } from "../Pickers";
export class GridGeometryBuilder extends GeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.gridLabels = [];
        this.intersections = [];
        this.geometryType = TrimbimGeometryType.GridLineContainer;
        this.producedType = 2 /* GRID */;
        this.buildIntersections = (() => {
            const starts = [];
            const ends = [];
            const intersections = [];
            const EPSILON = 0.0001;
            const start = new Vector3();
            const end = new Vector3();
            const v = new Vector3();
            const dir = new Vector3();
            const ray = new Ray();
            const point = new Vector3();
            const startToPoint = new Vector3();
            const endToPoint = new Vector3();
            return (vertices, length) => {
                starts.length = 0;
                ends.length = 0;
                intersections.length = 0;
                for (let i = 0; i < length; ++i) {
                    start.set(vertices[i * 6], vertices[i * 6 + 1], vertices[i * 6 + 2]);
                    end.set(vertices[i * 6 + 3], vertices[i * 6 + 4], vertices[i * 6 + 5]);
                    v.copy(end).sub(start);
                    dir.copy(v).normalize();
                    ray.set(start, dir);
                    for (let j = 0; j < starts.length; ++j) {
                        const dist = ray.distanceSqToSegment(starts[j], ends[j], null, point);
                        if (dist < EPSILON) {
                            startToPoint.copy(point).sub(start);
                            endToPoint.copy(point).sub(end);
                            if (v.dot(startToPoint) >= -EPSILON && v.dot(endToPoint) <= EPSILON)
                                intersections.push(point.clone());
                        }
                    }
                    starts.push(start.clone());
                    ends.push(end.clone());
                }
                return intersections.slice();
            };
        })();
        this.pickEdge = (() => {
            const glc = new Fbs.GridLineContainer();
            const start = new Vector3();
            const end = new Vector3();
            const hits = [];
            return (geometryIndex, ray, frustum) => {
                hits.length = 0;
                this.geometry.gridLineContainers(geometryIndex, glc);
                const vs = this.getGeometryContainer(geometryIndex).geometry.vertices;
                for (let i = 0, l = glc.gridLineSegmentsLength(); i < l; ++i) {
                    start.set(vs[i * 6], vs[i * 6 + 1], vs[i * 6 + 2]);
                    end.set(vs[i * 6 + 3], vs[i * 6 + 4], vs[i * 6 + 5]);
                    intersectLine(hits, start, end, ray, Infinity);
                }
                return hits.filter(h => frustum.containsPoint(h.point));
            };
        })();
        this.prepareModelTypes();
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const geometry = this.buffers[geometryIndex];
        if (geometry && !geometry.vertices && buildIfEmpty) {
            const grid = this.geometry.gridLineContainers(geometryIndex);
            this.buffers[geometryIndex] = this.build(grid, geometry);
            this.intersections[geometryIndex] = this.buildIntersections(geometry.vertices, grid.gridLineSegmentsLength());
        }
        geometry.gridLabels = this.gridLabels[geometryIndex];
        return { geometry: geometry, producedType: this.producedType };
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.gridLineContainersLength(); i < l; i++) {
            const grid = this.geometry.gridLineContainers(i);
            this.buffers.push(this.calculateBufferSizes(grid));
            this.gridLabels.push(this.buildText(grid));
        }
    }
    build(grid, buffer) {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            const segment = grid.gridLineSegments(i);
            const line = segment.lineSegment();
            LinePrimitiveBuilder.buildLine(line, buffer);
        }
        return buffer;
    }
    buildText(grid) {
        const texts = [];
        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            const segment = grid.gridLineSegments(i);
            const line = segment.lineSegment();
            texts.push({
                position: new Float64Array([
                    line.start().x(),
                    line.start().y(),
                    line.start().z(),
                    line.end().x(),
                    line.end().y(),
                    line.end().z()
                ]),
                text: segment.axisTag()
            });
        }
        return texts;
    }
    calculateBufferSizes(grid) {
        const length = grid.gridLineSegmentsLength() * 6;
        return {
            indicesLength: 0,
            verticesLength: length,
            normalsLength: 0,
            uvsLength: 0,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0
        };
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickEdge(geometryIndex, ray, frustum);
    }
    pickSurface(geometryIndex, ray) {
        return undefined;
    }
    pickPoint(geometryIndex, ray, frustum) {
        return this.intersections[geometryIndex]
            .filter(p => frustum.containsPoint(p))
            .map(p => ({ point: p.clone() }));
    }
}
//# sourceMappingURL=GridGeometryBuilder.js.map