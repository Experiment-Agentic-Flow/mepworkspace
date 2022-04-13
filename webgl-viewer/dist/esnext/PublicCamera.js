var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _PublicCamera_rotation, _PublicCamera_direction, _PublicCamera_tmpVec3, _PublicCamera_tmpQuat, _PublicCamera_tmpEuler, _PublicCamera_camera, _PublicCamera_models, _PublicCamera_settingsHandler;
import { Box3, Euler, Quaternion, Vector3 } from "three";
export { easeLinear, easeInOutQuad, easeInQuad, easeOutQuad } from "./Animation";
export class PublicCamera {
    constructor(camera, models, settingsHandler) {
        _PublicCamera_rotation.set(this, { pitch: 0, yaw: 0 });
        _PublicCamera_direction.set(this, new Vector3());
        _PublicCamera_tmpVec3.set(this, new Vector3());
        _PublicCamera_tmpQuat.set(this, new Quaternion());
        _PublicCamera_tmpEuler.set(this, new Euler());
        _PublicCamera_camera.set(this, void 0);
        _PublicCamera_models.set(this, void 0);
        _PublicCamera_settingsHandler.set(this, void 0);
        __classPrivateFieldSet(this, _PublicCamera_camera, camera, "f");
        __classPrivateFieldSet(this, _PublicCamera_models, models, "f");
        __classPrivateFieldSet(this, _PublicCamera_settingsHandler, settingsHandler, "f");
    }
    get position() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").position;
    }
    set position(p) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").position.copy(p);
        if (__classPrivateFieldGet(this, _PublicCamera_camera, "f").orthoLodPosition)
            __classPrivateFieldGet(this, _PublicCamera_camera, "f").orthoLodPosition.copy(p);
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").callListeners();
    }
    get quaternion() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").quaternion;
    }
    set quaternion(q) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").quaternion.copy(q);
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").callListeners();
    }
    get nearMin() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").nearMin;
    }
    set nearMin(nearMin) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").nearMin = nearMin;
    }
    /**
     * @deprecated, use quaternion instead
     */
    get rotation() {
        const forward = __classPrivateFieldGet(this, _PublicCamera_tmpVec3, "f").set(0, 0, -1).applyQuaternion(__classPrivateFieldGet(this, _PublicCamera_camera, "f").quaternion);
        __classPrivateFieldGet(this, _PublicCamera_rotation, "f").pitch = Math.PI - Math.atan2(Math.sqrt(forward.x * forward.x + forward.y * forward.y), forward.z);
        if (Math.abs(forward.z) > 0.9999)
            __classPrivateFieldGet(this, _PublicCamera_tmpVec3, "f").set(0, 1, 0).applyQuaternion(__classPrivateFieldGet(this, _PublicCamera_camera, "f").quaternion); // up
        __classPrivateFieldGet(this, _PublicCamera_rotation, "f").yaw = -Math.atan2(__classPrivateFieldGet(this, _PublicCamera_tmpVec3, "f").x, __classPrivateFieldGet(this, _PublicCamera_tmpVec3, "f").y);
        return __classPrivateFieldGet(this, _PublicCamera_rotation, "f");
    }
    /**
     * @deprecated, use quaternion instead
     */
    set rotation(r) {
        this.quaternion = this.rotationToQuaternion(r);
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").callListeners();
    }
    rotationToQuaternion(r) {
        let yaw = r.yaw;
        if (Math.abs(r.pitch - Math.PI) < 0.001)
            yaw += Math.PI;
        __classPrivateFieldGet(this, _PublicCamera_tmpEuler, "f").set(r.pitch, 0, yaw, "YZX");
        return __classPrivateFieldGet(this, _PublicCamera_tmpQuat, "f").setFromEuler(__classPrivateFieldGet(this, _PublicCamera_tmpEuler, "f"));
    }
    get direction() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").getWorldDirection(__classPrivateFieldGet(this, _PublicCamera_direction, "f"));
    }
    get projectionType() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").getProjectionType();
    }
    set projectionType(t) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").setProjectionType(t);
    }
    /**
     * @deprecated use setter
     */
    setProjectionType(t) {
        this.projectionType = t;
    }
    get aspect() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").aspect;
    }
    // Angle of perspective view in degrees of wider aspect ratio (might be horizontal or vertical)
    get fieldOfView() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").fov;
    }
    set fieldOfView(fov) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").fov = fov;
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").callListeners();
    }
    // Orthographic view size in meters of wider aspect ratio (might be horizontal or vertical)
    get orthoSize() {
        return __classPrivateFieldGet(this, _PublicCamera_camera, "f").orthoSize;
    }
    set orthoSize(orthoSize) {
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").orthoSize = orthoSize;
        __classPrivateFieldGet(this, _PublicCamera_camera, "f").callListeners();
    }
    async animate(position, quaternion, rotation, animationTime, easeFunc) {
        if (rotation)
            quaternion = this.rotationToQuaternion(rotation);
        await __classPrivateFieldGet(this, _PublicCamera_camera, "f").animate(position, quaternion, animationTime, easeFunc);
    }
    async fitToView(fit) {
        if (typeof fit === "string")
            fit = { models: new Map([[fit, undefined]]) };
        if (fit === undefined || fit.models === undefined) {
            await __classPrivateFieldGet(this, _PublicCamera_camera, "f").fitToView(fit && fit.box ? fit.box : __classPrivateFieldGet(this, _PublicCamera_models, "f").worldBoundingBox.value, __classPrivateFieldGet(this, _PublicCamera_settingsHandler, "f").settings.animationTime, fit ? fit.viewPreset : undefined, fit ? fit.tightness : undefined);
            return;
        }
        const box = new Box3();
        for (const [modelId, entityIds] of fit.models) {
            const model = __classPrivateFieldGet(this, _PublicCamera_models, "f").get(modelId);
            if (!model)
                throw new Error(`No model found named ${modelId}`);
            box.union(await model.getBoundingBox(entityIds));
        }
        await __classPrivateFieldGet(this, _PublicCamera_camera, "f").fitToView(box, __classPrivateFieldGet(this, _PublicCamera_settingsHandler, "f").settings.animationTime, fit.viewPreset, fit.tightness);
    }
}
_PublicCamera_rotation = new WeakMap(), _PublicCamera_direction = new WeakMap(), _PublicCamera_tmpVec3 = new WeakMap(), _PublicCamera_tmpQuat = new WeakMap(), _PublicCamera_tmpEuler = new WeakMap(), _PublicCamera_camera = new WeakMap(), _PublicCamera_models = new WeakMap(), _PublicCamera_settingsHandler = new WeakMap();
//# sourceMappingURL=PublicCamera.js.map