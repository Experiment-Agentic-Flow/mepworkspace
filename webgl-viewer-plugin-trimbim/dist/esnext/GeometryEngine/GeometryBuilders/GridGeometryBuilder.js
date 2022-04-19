import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder";
import { TrimbimGeometryType } from "../../common";
import { Ray, Vector3 } from "three";
import { pickLineSegment } from "../pick-utils";
import { LineGeometryBuilder } from "./LineGeometryBuilder";
import { GridLineContainer, GridLineSegment, Line3d, Vec3d } from "../../TrimBim_generated";
export class GridGeometryBuilder extends LineGeometryBuilder {
    constructor(modelId, geometry, textureManager) {
        super(modelId, geometry);
        this.textureManager = textureManager;
        this.geometryType = TrimbimGeometryType.GridLineContainer;
        this.snapGeometryType = 1 /* LINE */;
        this.intersections = [];
        this.surfaceNormals = new Array();
        this.fontStyle = {
            size: 16,
            font: "sans-serif"
        };
        // Text offset of labels, equivalent to TrimBIM TextStyle.horizontalAlign and verticalAlign:
        this.labelOffset = {
            x: 0,
            y: -1.2,
        };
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
            return (vertices, length, outSurfaceNormal) => {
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
                            if (v.dot(startToPoint) >= -EPSILON && v.dot(endToPoint) <= EPSILON) {
                                intersections.push(point.clone());
                                // calculate grid surface normal, later will be used for surface picking
                                if (outSurfaceNormal.lengthSq() === 0)
                                    outSurfaceNormal.crossVectors(dir, point.sub(starts[j]));
                            }
                        }
                    }
                    starts.push(start.clone());
                    ends.push(end.clone());
                }
                return intersections.slice();
            };
        })();
        this.pickLineWithCallback = (() => {
            const glc = new GridLineContainer();
            const start = new Vector3();
            const end = new Vector3();
            return (geometryIndex, ray, callback) => {
                this.geometry.gridLineContainers(geometryIndex, glc);
                const geometries = this.getGeometries(geometryIndex, true);
                const lineGeometry = Array.isArray(geometries) ? geometries[0] : geometries;
                const vs = lineGeometry.positions;
                for (let i = 0, l = glc.gridLineSegmentsLength(); i < l; ++i) {
                    start.set(vs[i * 6], vs[i * 6 + 1], vs[i * 6 + 2]);
                    end.set(vs[i * 6 + 3], vs[i * 6 + 4], vs[i * 6 + 5]);
                    pickLineSegment(start, end, ray, callback);
                }
            };
        })();
        this.pickLine = (() => {
            const glc = new GridLineContainer();
            const start = new Vector3();
            const end = new Vector3();
            const hits = [];
            return (geometryIndex, ray, frustum, rayPoint = false) => {
                hits.length = 0;
                this.geometry.gridLineContainers(geometryIndex, glc);
                const geometries = this.getGeometries(geometryIndex, true);
                const lineGeometry = Array.isArray(geometries) ? geometries[0] : geometries;
                const vs = lineGeometry.positions;
                for (let i = 0, l = glc.gridLineSegmentsLength(); i < l; ++i) {
                    start.set(vs[i * 6], vs[i * 6 + 1], vs[i * 6 + 2]);
                    end.set(vs[i * 6 + 3], vs[i * 6 + 4], vs[i * 6 + 5]);
                    pickLineSegment(start, end, ray, (pointOnRay, pointOnSegment) => {
                        if (frustum.containsPoint(pointOnSegment))
                            hits.push({
                                point: rayPoint ? pointOnRay.clone() : pointOnSegment.clone(),
                                snapLineStart: start.clone(),
                                snapLineEnd: end.clone()
                            });
                    });
                }
                return hits;
            };
        })();
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometries = this.getCachedGeometryDatas(geometryIndex);
        const lineGeometry = geometries ? geometries[0] : undefined;
        const labelGeometry = geometries ? geometries[1] : undefined;
        if (lineGeometry && !lineGeometry.positions && buildIfEmpty) {
            const grid = this.geometry.gridLineContainers(geometryIndex);
            this.buildGridLines(grid, lineGeometry);
            if (labelGeometry)
                this.buildGridLabels(grid, labelGeometry, this.textureDescs[geometryIndex]);
            this.surfaceNormals[geometryIndex] = new Vector3();
            this.intersections[geometryIndex] = this.buildIntersections(lineGeometry.positions, grid.gridLineSegmentsLength(), this.surfaceNormals[geometryIndex]);
            this.calculateMemSizeAndCache(geometryIndex, geometries);
        }
        return geometries;
    }
    async createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.gridLineContainersLength());
        this.textureDescs = new Array(this.geometry.gridLineContainersLength());
        const grid = new GridLineContainer();
        const lineSegment = new GridLineSegment();
        for (let i = 0, l = this.geometry.gridLineContainersLength(); i < l; i++) {
            this.geometry.gridLineContainers(i, grid);
            const prototypes = [this.createGeometryPrototype(grid, 1 /* LINE */),
                this.createGeometryPrototype(grid, 2 /* POINT */)];
            if (grid.gridLineSegmentsLength() > 0) {
                const texts = new Array(grid.gridLineSegmentsLength());
                const styles = new Array(grid.gridLineSegmentsLength()).fill(this.fontStyle);
                for (let j = 0; j < grid.gridLineSegmentsLength(); ++j) {
                    grid.gridLineSegments(j, lineSegment);
                    texts[j] = lineSegment.axisTag();
                }
                this.textureDescs[i] = await this.textureManager.sendTexts(texts, styles);
                prototypes[1].textureId = this.textureDescs[i][0].textureId; // All labels of a grid must fit in the same atlas
            }
            this.setGeometryPrototype(i, prototypes);
        }
    }
    build(grid, buffer, lineIndex) { }
    buildGridLines(grid, buffer) {
        buffer.positions = new Float32Array(buffer.positionsLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        let positionPointer = 0;
        const segment = new GridLineSegment();
        const line = new Line3d();
        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            grid.gridLineSegments(i, segment);
            segment.lineSegment(line);
            positionPointer = LinePrimitiveBuilder.buildLine(line, buffer, positionPointer);
        }
    }
    buildGridLabels(grid, buffer, textureDescs) {
        buffer.positions = new Float32Array(buffer.positionsLength);
        buffer.pointUvs = new Float32Array(buffer.pointUvsLength);
        buffer.pointSizes = new Float32Array(buffer.pointSizesLength);
        const segment = new GridLineSegment();
        const line = new Line3d();
        const start = new Vec3d();
        const end = new Vec3d();
        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            grid.gridLineSegments(i, segment);
            segment.lineSegment(line);
            segment.lineSegment().start(start);
            segment.lineSegment().end(end);
            const desc = textureDescs[i];
            const offsetX = this.labelOffset.x * desc.width / 2;
            const offsetY = this.labelOffset.y * desc.height / 2;
            buffer.positions[i * 6 + 0] = start.x();
            buffer.positions[i * 6 + 1] = start.y();
            buffer.positions[i * 6 + 2] = start.z();
            buffer.positions[i * 6 + 3] = end.x();
            buffer.positions[i * 6 + 4] = end.y();
            buffer.positions[i * 6 + 5] = end.z();
            buffer.pointUvs.set(desc.pointUvs, i * 8);
            buffer.pointUvs.set(desc.pointUvs, i * 8 + 4);
            buffer.pointSizes[i * 8 + 0] = buffer.pointSizes[i * 8 + 4] = -desc.width / 2 + offsetX;
            buffer.pointSizes[i * 8 + 1] = buffer.pointSizes[i * 8 + 5] = -desc.height / 2 + offsetY;
            buffer.pointSizes[i * 8 + 2] = buffer.pointSizes[i * 8 + 6] = desc.width / 2 + offsetX;
            buffer.pointSizes[i * 8 + 3] = buffer.pointSizes[i * 8 + 7] = desc.height / 2 + offsetY;
        }
    }
    createGeometryPrototype(grid, objectType) {
        const n = grid.gridLineSegmentsLength();
        if (objectType === 2 /* POINT */)
            // Two labels per line segment:
            return {
                objectType: 2 /* POINT */,
                positionsLength: 2 * n * 3,
                pointUvsLength: 2 * n * 4,
                pointSizesLength: 2 * n * 4,
            };
        else
            return {
                objectType: 1 /* LINE */,
                positionsLength: 2 * n * 3,
            };
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickLine(geometryIndex, ray, frustum, true);
    }
    pickFace(geometryIndex, ray, frustum) {
        if (this.surfaceNormals[geometryIndex].lengthSq() === 0)
            return;
        const points = this.pickLine(geometryIndex, ray, frustum);
        for (const p of points)
            p.normal = this.surfaceNormals[geometryIndex];
        return points;
    }
    pickPoint(geometryIndex, ray, frustum) {
        if (!this.intersections[geometryIndex])
            this.getGeometries(geometryIndex, true);
        return this.intersections[geometryIndex]
            .filter(p => frustum.containsPoint(p))
            .map(p => ({ point: p.clone() }));
    }
}
//# sourceMappingURL=GridGeometryBuilder.js.map