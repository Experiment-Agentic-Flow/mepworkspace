import * as Fbs from "../../TrimBim_generated/index.js";
import { forEachRev } from "./generator-utils.js";
import { GeometryDefinition } from "./GeneratorTypes.js";
import { Box3, Vector3 } from "three";
const ZeroBox = new Box3(new Vector3(0, 0, 0), new Vector3(0, 0, 0));
export * from "./AlignmentCurve.js";
export class TexturedBillboard extends GeometryDefinition {
    leftUpXY;
    leftUpUV;
    rightDownXY;
    rightDownUV;
    IsInWorldUnits;
    get type() {
        return Fbs.GeometryType.TexturedBillboard;
    }
    get boundingBox() {
        return ZeroBox;
    }
    generate(b) {
        return Fbs.TexturedBillboard.createTexturedBillboard(b, this.leftUpXY.x, this.leftUpXY.y, this.leftUpUV.x, this.leftUpUV.y, this.rightDownXY.x, this.rightDownXY.y, this.rightDownUV.x, this.rightDownUV.y, this.IsInWorldUnits);
    }
}
export class BillboardText extends GeometryDefinition {
    textStyleId;
    text;
    get type() {
        return Fbs.GeometryType.BillboardText;
    }
    get boundingBox() {
        return ZeroBox;
    }
    generate(b) {
        const stringOffset = b.createString(this.text);
        Fbs.BillboardText.startBillboardText(b);
        Fbs.BillboardText.addTextStyleId(b, this.textStyleId);
        Fbs.BillboardText.addText(b, stringOffset);
        return Fbs.BillboardText.endBillboardText(b);
    }
}
export class TriangleMesh extends GeometryDefinition {
    positions;
    normals;
    vertices;
    indices;
    get type() {
        return Fbs.GeometryType.TriangleMesh;
    }
    get boundingBox() {
        const box = new Box3(this.positions[0].clone(), this.positions[0].clone());
        for (const p of this.positions)
            box.expandByPoint(p);
        return box;
    }
    generate(b) {
        Fbs.TriangleMesh.startPositionsVector(b, this.positions.length);
        forEachRev(this.positions, p => {
            Fbs.Vec3f.createVec3f(b, p.x, p.y, p.z);
        });
        const positionsOffset = b.endVector();
        Fbs.TriangleMesh.startNormalsVector(b, this.normals.length);
        forEachRev(this.normals, n => {
            Fbs.Vec3f.createVec3f(b, n.x, n.y, n.z);
        });
        const normalsOffset = b.endVector();
        Fbs.TriangleMesh.startVerticesVector(b, this.vertices.length);
        forEachRev(this.vertices, v => {
            Fbs.IndexedVertex.createIndexedVertex(b, v.positionIndex, v.normalIndex);
        });
        const verticesOffset = b.endVector();
        const indicesOffset = Fbs.TriangleMesh.createIndicesVector(b, this.indices);
        Fbs.TriangleMesh.startTriangleMesh(b);
        Fbs.TriangleMesh.addPositions(b, positionsOffset);
        Fbs.TriangleMesh.addNormals(b, normalsOffset);
        Fbs.TriangleMesh.addVertices(b, verticesOffset);
        Fbs.TriangleMesh.addIndices(b, indicesOffset);
        return Fbs.TriangleMesh.endTriangleMesh(b);
    }
}
export class GridLineContainer extends GeometryDefinition {
    gridLineSegments;
    get type() {
        return Fbs.GeometryType.GridLineContainer;
    }
    get boundingBox() {
        if (this.gridLineSegments.length === 0)
            return ZeroBox;
        const min = new Vector3(Infinity, Infinity, Infinity);
        const max = new Vector3(-Infinity, -Infinity, -Infinity);
        for (const l of this.gridLineSegments) {
            min.x = Math.min(min.x, l.start.x, l.end.x);
            min.y = Math.min(min.y, l.start.y, l.end.y);
            min.z = Math.min(min.z, l.start.z, l.end.z);
            max.x = Math.max(max.x, l.start.x, l.end.x);
            max.y = Math.max(max.y, l.start.y, l.end.y);
            max.z = Math.max(max.z, l.start.z, l.end.z);
        }
        return new Box3(min, max);
    }
    generate(b) {
        const gridLineSegments = this.gridLineSegments.map(s => {
            const stringOffset = b.createString(s.axisTag);
            Fbs.GridLineSegment.startGridLineSegment(b);
            Fbs.GridLineSegment.addAxisTag(b, stringOffset);
            Fbs.GridLineSegment.addLineSegment(b, Fbs.Line3d.createLine3d(b, s.start.x, s.start.y, s.start.z, s.end.x, s.end.y, s.end.z));
            return Fbs.GridLineSegment.endGridLineSegment(b);
        });
        const gridLineSegmentsOffset = Fbs.GridLineContainer.createGridLineSegmentsVector(b, gridLineSegments);
        const gridArcsOffset = Fbs.GridLineContainer.createGridArcsVector(b, []);
        Fbs.GridLineContainer.startGridLineContainer(b);
        Fbs.GridLineContainer.addGridLineSegments(b, gridLineSegmentsOffset);
        Fbs.GridLineContainer.addGridArcs(b, gridArcsOffset);
        return Fbs.GridLineContainer.endGridLineContainer(b);
    }
}
export class GraphicsContainerDefinition extends GeometryDefinition {
    positions;
    get type() {
        return Fbs.GeometryType.GraphicsContainer;
    }
    get boundingBox() {
        const box = new Box3(this.positions[0].clone(), this.positions[0].clone());
        for (const p of this.positions)
            box.expandByPoint(p);
        return box;
    }
    generate(b) {
        Fbs.GraphicsContainer.startLineSegmentsVector(b, this.positions.length - 1);
        Array.from({ length: this.positions.length - 1 }).forEach((_p, i) => Fbs.Line3f.createLine3f(b, this.positions[i].x, this.positions[i].y, this.positions[i].z, this.positions[i + 1].x, this.positions[i + 1].y, this.positions[i + 1].z));
        const lineSegmentsOffset = b.endVector();
        Fbs.GraphicsContainer.startArcsVector(b, 0);
        const arcsOffset = b.endVector();
        Fbs.GraphicsContainer.startGraphicsContainer(b);
        Fbs.GraphicsContainer.addLineSegments(b, lineSegmentsOffset);
        Fbs.GraphicsContainer.addArcs(b, arcsOffset);
        return Fbs.GraphicsContainer.endGraphicsContainer(b);
    }
}
//# sourceMappingURL=GeometryTypes.js.map