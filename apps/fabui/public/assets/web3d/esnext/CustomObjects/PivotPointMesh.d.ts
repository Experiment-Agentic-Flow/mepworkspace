import { Mesh } from 'three';
export declare class PivotPointMesh extends Mesh {
    constructor(webgpu: boolean);
    updateMatrixWorld(): void;
    dispose(): void;
}
