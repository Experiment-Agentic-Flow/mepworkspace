import { UUID } from "../../UUID.js";
import { Box3, Color, Vector3 } from "three";
import { AlignmentType, IdentifierType } from "../../public-interfaces.js";
import { GeometryType, TextureType } from "../../TrimBim_generated/index.js";
import { Offset, Builder } from "flatbuffers";
export declare abstract class GeometryDefinition {
    index: number;
    abstract get type(): GeometryType;
    abstract get boundingBox(): Box3;
    abstract generate(b: Builder): Offset;
}
export type Identifier = number | string | UUID;
/**
 * Represents both a trb GeometryInstance and Entity (in this implementation, these have
 * a one-to-one relationship to each other).
 */
export interface Instance {
    idIndex: number;
    idType: IdentifierType;
    definitionId: number;
    materialId: number;
    globalPlacement: Vector3;
}
export interface Material {
    textureId: number;
    color: Color;
    opacity?: number;
}
export interface Texture {
    bytes: Uint8Array;
    type: TextureType;
}
export interface TextStyle {
    font: string;
    size: number;
    attenuated: boolean;
    alignment: AlignmentType;
    verticalAlign: number;
    horizontalAlign: number;
}
