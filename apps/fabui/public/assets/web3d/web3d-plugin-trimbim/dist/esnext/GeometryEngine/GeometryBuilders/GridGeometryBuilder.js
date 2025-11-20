import { LinePrimitiveBuilder } from "./LinePrimitiveBuilder.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { Ray, Vector3 } from "three";
import { pickLineSegment } from "../pick-utils.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
import { Arc3d, GridArc, GridLineContainer, GridLineSegment, Line3d, Vec3d } from "../../TrimBim_generated/index.js";
export class GridGeometryBuilder extends LineGeometryBuilder {
    textureManager;
    geometryType = TrimbimGeometryType.GridLineContainer;
    snapGeometryType = 1 /* GeometryType.LINE */;
    intersections = [];
    surfaceNormals = new Array();
    textureDescs;
    gridArc = new GridArc();
    arc = new Arc3d();
    gridLineSegment = new GridLineSegment();
    fontStyle = {
        size: 16,
        font: "sans-serif"
    };
    // Text offset of labels, equivalent to TrimBIM TextStyle.horizontalAlign and verticalAlign:
    labelOffset = {
        x: 0,
        y: -1.2,
    };
    constructor(modelId, geometry, textureManager) {
        super(modelId, geometry);
        this.textureManager = textureManager;
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometries = this.getCachedGeometryDatas(geometryIndex);
        const lineGeometry = geometries ? geometries[0] : undefined;
        const labelGeometry = geometries ? geometries[1] : undefined;
        if (lineGeometry && !lineGeometry.positions && buildIfEmpty) {
            const grid = this.geometry.gridLineContainers(geometryIndex);
            this.build(grid, lineGeometry, labelGeometry, geometryIndex);
            this.calculateMemSizeAndCache(geometryIndex, geometries);
        }
        return geometries;
    }
    async createGeometryPrototypes() {
        this.textureDescs = new Array(this.geometry.gridLineContainersLength());
        const grid = new GridLineContainer();
        for (let i = 0, l = this.geometry.gridLineContainersLength(); i < l; i++) {
            this.geometry.gridLineContainers(i, grid);
            const prototypes = [this.createGeometryPrototype(grid, 1 /* ObjectType.LINE */),
                this.createGeometryPrototype(grid, 2 /* ObjectType.POINT */)];
            const gridLineSegmentsLength = grid.gridLineSegmentsLength();
            const gridLinesLength = gridLineSegmentsLength + grid.gridArcsLength();
            if (gridLinesLength > 0) {
                const texts = new Array(gridLinesLength);
                const styles = new Array(gridLinesLength).fill(this.fontStyle);
                for (let j = 0; j < gridLinesLength; j++) {
                    if (j < gridLineSegmentsLength) {
                        grid.gridLineSegments(j, this.gridLineSegment);
                        texts[j] = this.gridLineSegment.axisTag();
                    }
                    else {
                        grid.gridArcs(j - gridLineSegmentsLength, this.gridArc);
                        texts[j] = this.gridArc.axisTag();
                    }
                }
                this.textureDescs[i] = await this.textureManager.sendTexts(texts, styles);
                prototypes[1].textureId = this.textureDescs[i][0].textureId; // All labels of a grid must fit in the same atlas
            }
            this.setGeometryPrototype(i, prototypes);
        }
    }
    build(grid, buffer, labelGeometry, geometryIndex) {
        const positionPointer = this.buildGridLines(grid, buffer);
        const positionLength = this.buildGridArcs(grid, buffer, positionPointer);
        if (labelGeometry)
            this.buildGridLabels(grid, labelGeometry, this.textureDescs[geometryIndex]);
        this.surfaceNormals[geometryIndex] = new Vector3();
        this.intersections[geometryIndex] = this.buildIntersections(buffer.positions, positionLength / 6, this.surfaceNormals[geometryIndex]);
    }
    buildGridArcs(grid, buffer, positionPointer) {
        for (let i = 0, l = grid.gridArcsLength(); i < l; i++) {
            grid.gridArcs(i, this.gridArc);
            this.gridArc.arc(this.arc);
            positionPointer = LinePrimitiveBuilder.buildArcs(this.arc, buffer, positionPointer);
        }
        return positionPointer;
    }
    buildGridLines(grid, buffer) {
        buffer.positions = new Float32Array(buffer.positionsLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        let positionPointer = 0;
        const line = new Line3d();
        for (let i = 0, l = grid.gridLineSegmentsLength(); i < l; i++) {
            grid.gridLineSegments(i, this.gridLineSegment);
            this.gridLineSegment.lineSegment(line);
            positionPointer = LinePrimitiveBuilder.buildLine(line, buffer, positionPointer);
        }
        return positionPointer;
    }
    buildGridLabels(grid, buffer, textureDescs) {
        buffer.positions = new Float32Array(buffer.positionsLength);
        buffer.pointUvs = new Float32Array(buffer.pointUvsLength);
        buffer.pointSizes = new Float32Array(buffer.pointSizesLength);
        const line = new Line3d();
        const lineStart = new Vec3d();
        const lineEnd = new Vec3d();
        const start = new Vector3();
        const end = new Vector3();
        const arcCenter = new Vector3();
        const arcAxis = new Vector3();
        const gridLineSegmentsLength = grid.gridLineSegmentsLength();
        const gridLinesLength = gridLineSegmentsLength + grid.gridArcsLength();
        for (let i = 0; i < gridLinesLength; i++) {
            if (i < gridLineSegmentsLength) {
                grid.gridLineSegments(i, this.gridLineSegment);
                this.gridLineSegment.lineSegment(line);
                this.gridLineSegment.lineSegment().start(lineStart);
                this.gridLineSegment.lineSegment().end(lineEnd);
                start.set(lineStart.x(), lineStart.y(), lineStart.z());
                end.set(lineEnd.x(), lineEnd.y(), lineEnd.z());
            }
            else {
                grid.gridArcs(i - gridLineSegmentsLength, this.gridArc);
                this.gridArc.arc(this.arc);
                arcCenter.set(this.arc.center().x(), this.arc.center().y(), this.arc.center().z());
                arcAxis.set(this.arc.axis().x(), this.arc.axis().y(), this.arc.axis().z());
                start.set(this.arc.refDirection().x(), this.arc.refDirection().y(), this.arc.refDirection().z());
                end.copy(start);
                end.applyAxisAngle(arcAxis, this.arc.angle());
                end.multiplyScalar(this.arc.radius());
                end.add(arcCenter);
                start.multiplyScalar(this.arc.radius());
                start.add(arcCenter);
            }
            const desc = textureDescs[i];
            const offsetX = this.labelOffset.x * desc.width / 2;
            const offsetY = this.labelOffset.y * desc.height / 2;
            buffer.positions[i * 6 + 0] = start.x;
            buffer.positions[i * 6 + 1] = start.y;
            buffer.positions[i * 6 + 2] = start.z;
            buffer.positions[i * 6 + 3] = end.x;
            buffer.positions[i * 6 + 4] = end.y;
            buffer.positions[i * 6 + 5] = end.z;
            buffer.pointUvs.set(desc.pointUvs, i * 8);
            buffer.pointUvs.set(desc.pointUvs, i * 8 + 4);
            buffer.pointSizes[i * 8 + 0] = buffer.pointSizes[i * 8 + 4] = -desc.width / 2 + offsetX;
            buffer.pointSizes[i * 8 + 1] = buffer.pointSizes[i * 8 + 5] = -desc.height / 2 + offsetY;
            buffer.pointSizes[i * 8 + 2] = buffer.pointSizes[i * 8 + 6] = desc.width / 2 + offsetX;
            buffer.pointSizes[i * 8 + 3] = buffer.pointSizes[i * 8 + 7] = desc.height / 2 + offsetY;
        }
    }
    buildIntersections = (() => {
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
    createGeometryPrototype(grid, objectType) {
        const lineSegmentsLength = grid.gridLineSegmentsLength();
        const gridArcsLength = grid.gridArcsLength();
        const labelsLength = lineSegmentsLength + gridArcsLength;
        const linesLength = lineSegmentsLength + (LinePrimitiveBuilder.getTotalGridArcSectionsCount(grid) - gridArcsLength);
        if (objectType === 2 /* ObjectType.POINT */)
            // Two labels per line segment:
            return {
                objectType: 2 /* ObjectType.POINT */,
                positionsLength: 2 * labelsLength * 3,
                pointUvsLength: 2 * labelsLength * 4,
                pointSizesLength: 2 * labelsLength * 4,
            };
        else
            return {
                objectType: 1 /* ObjectType.LINE */,
                positionsLength: 2 * linesLength * 3,
            };
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickLine(geometryIndex, ray, frustum);
    }
    pickFace(geometryIndex, ray, frustum) {
        if (this.surfaceNormals[geometryIndex].lengthSq() === 0)
            return;
        return this.pickLine(geometryIndex, ray, frustum);
    }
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
                    snapLineEnd: end.clone(),
                    normal: this.surfaceNormals[geometryIndex]
                });
            });
            this.pickLineWithCallback(geometryIndex, ray, callback);
            return hits;
        };
    })();
    pickLineWithCallback = (() => {
        const glc = new GridLineContainer();
        const start = new Vector3();
        const end = new Vector3();
        return (geometryIndex, ray, callback) => {
            this.geometry.gridLineContainers(geometryIndex, glc);
            const geometries = this.getGeometries(geometryIndex, true);
            const lineGeometry = Array.isArray(geometries) ? geometries[0] : geometries;
            const vs = lineGeometry.positions;
            const gridLineSegmentsLength = glc.gridLineSegmentsLength();
            const gridArcsLength = glc.gridArcsLength();
            const linesLength = gridLineSegmentsLength + (LinePrimitiveBuilder.getTotalGridArcSectionsCount(glc) - gridArcsLength);
            for (let i = 0, l = linesLength; i < l; ++i) {
                start.set(vs[i * 6], vs[i * 6 + 1], vs[i * 6 + 2]);
                end.set(vs[i * 6 + 3], vs[i * 6 + 4], vs[i * 6 + 5]);
                pickLineSegment(start, end, ray, callback);
            }
        };
    })();
    pickPoint(geometryIndex, ray, frustum) {
        if (!this.intersections[geometryIndex])
            this.getGeometries(geometryIndex, true);
        return this.intersections[geometryIndex]
            .filter(p => frustum.containsPoint(p))
            .map(p => ({ point: p.clone() }));
    }
}
//# sourceMappingURL=GridGeometryBuilder.js.map