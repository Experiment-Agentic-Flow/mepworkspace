import { BufferAttribute } from "three";
import { BufferGeometry } from "three";
import { Object3D } from "three";
import { Material } from "three";
import { WebGLAttributes } from "three/src/renderers/webgl/WebGLAttributes.js";
import { WebGLProgram } from "three/src/renderers/webgl/WebGLProgram.js";

export class WebGLBindingStates {
    constructor(gl: WebGLRenderingContext, attributes: WebGLAttributes);

    setup(
        object: Object3D,
        material: Material,
        program: WebGLProgram,
        geometry: BufferGeometry,
        index: BufferAttribute,
    ): void;
    reset(): void;
    resetDefaultState(): void;
    dispose(): void;
    releaseStatesOfGeometry(): void;
    releaseStatesOfProgram(): void;
    initAttributes(): void;
    enableAttribute(attribute: number): void;
    disableUnusedAttributes(): void;
}
