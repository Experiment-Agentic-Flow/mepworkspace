import { Object3D, WebGLRenderer, Scene, Geometry, Material, Group, Camera } from "three";
export interface BeforeRenderParams {
    object: Object3D;
    renderer: WebGLRenderer;
    scene: Scene;
    camera: Camera;
    geometry: Geometry;
    material: Material;
    group: Group;
}
export declare const orthoScaleMixin: (size: number) => {
    orthoScale: ({ object, renderer, camera }: BeforeRenderParams) => void;
};
export declare const autoApplyMixins: (...functions: any[]) => {
    autoApplyFunctions: any[];
    onBeforeRender: (renderer: any, scene: any, camera: any, geometry: any, material: any, group: any) => void;
};
