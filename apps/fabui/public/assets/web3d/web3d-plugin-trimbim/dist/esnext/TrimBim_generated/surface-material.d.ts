import * as flatbuffers from 'flatbuffers';
import { LineStyle } from "./line-style.js";
import { Sidedness } from "./sidedness.js";
export declare class SurfaceMaterial {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): SurfaceMaterial;
    r(): number;
    mutate_r(value: number): boolean;
    g(): number;
    mutate_g(value: number): boolean;
    b(): number;
    mutate_b(value: number): boolean;
    a(): number;
    mutate_a(value: number): boolean;
    textureId(): number;
    mutate_textureId(value: number): boolean;
    sidedness(): Sidedness;
    mutate_sidedness(value: Sidedness): boolean;
    lineStyle(): LineStyle;
    mutate_lineStyle(value: LineStyle): boolean;
    metallic(): number;
    mutate_metallic(value: number): boolean;
    roughness(): number;
    mutate_roughness(value: number): boolean;
    static sizeOf(): number;
    static createSurfaceMaterial(builder: flatbuffers.Builder, r: number, g: number, b: number, a: number, textureId: number, sidedness: Sidedness, lineStyle: LineStyle, metallic: number, roughness: number): flatbuffers.Offset;
}
