import { ShaderMaterial, Vector2 } from "three";
export declare class OutlineEdgesMaterial extends ShaderMaterial {
    constructor(texelSize?: Vector2);
    setTexelSize(x: number, y: number): void;
}
