import {WebGLExtensions} from "three/src/renderers/webgl/WebGLExtensions";
import {WebGLAttributes} from "three/src/renderers/webgl/WebGLAttributes";
import { WebGLProgram } from 'three/src/renderers/webgl/WebGLProgram';
import { WebGLCapabilities } from 'three/src/renderers/webgl/WebGLCapabilities';
import { Object3D } from 'three';
import { BufferGeometry } from 'three';
import { BufferAttribute } from 'three';
import { Material } from 'three';

export class WebGLBindingStates {
    constructor(
        gl: WebGLRenderingContext,
        extensions: WebGLExtensions,
        attributes: WebGLAttributes,
        capabilities: WebGLCapabilities,
    );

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
