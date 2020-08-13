import { getScale } from "../Viewer/CameraSubject";
import {
    Object3D,
    WebGLRenderer,
    Scene,
    Geometry,
    Material,
    Group,
    Vector3, Camera
} from "three";

export interface BeforeRenderParams {
    object: Object3D;
    renderer: WebGLRenderer;
    scene: Scene;
    camera: Camera;
    geometry: Geometry;
    material: Material;
    group: Group;
}

const tmp = new Vector3();

export const orthoScaleMixin = (size: number) => ({
    orthoScale: ({ object, renderer, camera }: BeforeRenderParams) => {
        const scale = getScale(object.getWorldPosition(tmp), camera) / size;
        object.scale.set(scale, scale, scale);
    }
});

export const autoApplyMixins = (...functions: any[]) => {
    return {
        autoApplyFunctions: functions,
        onBeforeRender: function(
            renderer: any,
            scene: any,
            camera: any,
            geometry: any,
            material: any,
            group: any
        ) {
            const object = this as unknown as Object3D;
            const params = { object: object, renderer, scene, camera, geometry, material, group } as BeforeRenderParams;
            this.autoApplyFunctions.forEach((fun: any) => fun(params));
            object.updateMatrixWorld(true);
        }
    };
};
