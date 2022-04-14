import { ShaderMaterial, Vector2 } from "three";
export declare class OutlineEffectMaterial extends ShaderMaterial {
    constructor(texelSize?: Vector2);
    setTexelSize(x: number, y: number): void;
}
