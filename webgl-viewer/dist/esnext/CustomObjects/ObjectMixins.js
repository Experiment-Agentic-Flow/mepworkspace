import { getScale } from "../Viewer/CameraSubject";
import { Vector3 } from "three";
const tmp = new Vector3();
export const orthoScaleMixin = (size) => ({
    orthoScale: ({ object, renderer, camera }) => {
        const scale = getScale(object.getWorldPosition(tmp), camera) / size;
        object.scale.set(scale, scale, scale);
    }
});
export const autoApplyMixins = (...functions) => {
    return {
        autoApplyFunctions: functions,
        onBeforeRender: function (renderer, scene, camera, geometry, material, group) {
            const object = this;
            const params = { object: object, renderer, scene, camera, geometry, material, group };
            this.autoApplyFunctions.forEach((fun) => fun(params));
            object.updateMatrixWorld(true);
        }
    };
};
//# sourceMappingURL=ObjectMixins.js.map