import { UUID } from "../../UUID";
import {Box3, Color, Vector3} from "three";
import {AlignmentType, IdentifierType} from "../../common";
import {GeometryType, TextureType} from "../../TrimBim_generated";
import { Offset, Builder } from "flatbuffers";

export abstract class GeometryDefinition {
    index: number = -1;
    abstract get type(): GeometryType;
    abstract get boundingBox(): Box3;
    abstract generate(b: Builder): Offset;
}

export type Identifier = number|string|UUID;

/**
 * Represents both a trb GeometryInstance and Entity (in this implementation, these have
 * a one-to-one relationship to each other).
 */
export interface Instance {
    idIndex: number,    // The idType-specific index of the ID of the entity corresponding to this instance.
    idType: IdentifierType,
    definitionId: number,
    materialId: number,
    globalPlacement: Vector3,
}

export interface Material {
    textureId: number,
    color: Color,
    opacity?: number
}

export interface Texture {
    bytes: Uint8Array,
    type: TextureType,
}

export interface TextStyle {
    font: string;
    size: number;
    attenuated: boolean;
    alignment: AlignmentType;
    verticalAlign: number;
    horizontalAlign: number;
}
