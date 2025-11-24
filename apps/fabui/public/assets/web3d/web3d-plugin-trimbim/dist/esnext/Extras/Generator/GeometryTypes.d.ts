import { Offset, Builder } from "flatbuffers";
import * as Fbs from "../../TrimBim_generated/index.js";
import { GeometryDefinition } from "./GeneratorTypes.js";
import { Box3, Vector2, Vector3 } from "three";
export * from "./AlignmentCurve.js";
export interface IndexedVertex {
    positionIndex: number;
    normalIndex: number;
}
export interface GridLineSegment {
    axisTag: string;
    start: Vector3;
    end: Vector3;
}
export declare class TexturedBillboard extends GeometryDefinition {
    leftUpXY: Vector2;
    leftUpUV: Vector2;
    rightDownXY: Vector2;
    rightDownUV: Vector2;
    IsInWorldUnits: boolean;
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    generate(b: Builder): Offset;
}
export declare class BillboardText extends GeometryDefinition {
    textStyleId: number;
    text: string;
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    generate(b: Builder): Offset;
}
export declare class TriangleMesh extends GeometryDefinition {
    positions: Vector3[];
    normals: Vector3[];
    vertices: IndexedVertex[];
    indices: number[];
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    generate(b: Builder): Offset;
}
export declare class GridLineContainer extends GeometryDefinition {
    gridLineSegments: GridLineSegment[];
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    generate(b: Builder): Offset;
}
export declare class GraphicsContainerDefinition extends GeometryDefinition {
    positions: Vector3[];
    get type(): Fbs.GeometryType;
    get boundingBox(): Box3;
    generate(b: Builder): Offset;
}
