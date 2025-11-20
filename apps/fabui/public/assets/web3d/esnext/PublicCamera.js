import { Box3, Euler, Quaternion, Vector3 } from "three";
export { easeLinear, easeInOutQuad, easeInQuad, easeOutQuad } from "./Animation.js";
export class PublicCamera {
    #rotation = { pitch: 0, yaw: 0 };
    #direction = new Vector3();
    #tmpVec3 = new Vector3();
    #tmpQuat = new Quaternion();
    #tmpEuler = new Euler();
    #camera;
    #models;
    #settingsHandler;
    constructor(camera, models, settingsHandler) {
        this.#camera = camera;
        this.#models = models;
        this.#settingsHandler = settingsHandler;
    }
    get position() {
        return this.#camera.position;
    }
    set position(p) {
        this.#camera.position.copy(p);
        this.#camera.isInitial();
        this.#camera.callListeners();
    }
    get quaternion() {
        return this.#camera.quaternion;
    }
    set quaternion(q) {
        this.#camera.quaternion.copy(q);
        this.#camera.isInitial();
        this.#camera.callListeners();
    }
    get projectionMatrix() {
        return this.#camera.projectionMatrix;
    }
    get matrixWorld() {
        return this.#camera.matrixWorld;
    }
    get nearMin() {
        return this.#camera.nearMin;
    }
    set nearMin(nearMin) {
        this.#camera.nearMin = nearMin;
    }
    /**
     * @deprecated, use quaternion instead
     */
    get rotation() {
        const forward = this.#tmpVec3.set(0, 0, -1).applyQuaternion(this.#camera.quaternion);
        this.#rotation.pitch = Math.PI - Math.atan2(Math.sqrt(forward.x * forward.x + forward.y * forward.y), forward.z);
        if (Math.abs(forward.z) > 0.9999)
            this.#tmpVec3.set(0, 1, 0).applyQuaternion(this.#camera.quaternion); // up
        this.#rotation.yaw = -Math.atan2(this.#tmpVec3.x, this.#tmpVec3.y);
        return this.#rotation;
    }
    /**
     * @deprecated, use quaternion instead
     */
    set rotation(r) {
        this.quaternion = this.rotationToQuaternion(r);
        this.#camera.callListeners();
    }
    rotationToQuaternion(r) {
        let yaw = r.yaw;
        if (Math.abs(r.pitch - Math.PI) < 0.001)
            yaw += Math.PI;
        this.#tmpEuler.set(r.pitch, 0, yaw, "YZX");
        return this.#tmpQuat.setFromEuler(this.#tmpEuler);
    }
    get direction() {
        return this.#camera.getWorldDirection(this.#direction);
    }
    get projectionType() {
        return this.#camera.getProjectionType();
    }
    set projectionType(t) {
        this.#camera.setProjectionType(t);
    }
    async setProjectionType(t) {
        await this.#camera.setProjectionType(t);
    }
    get aspect() {
        return this.#camera.aspect;
    }
    // Angle of perspective view in degrees of wider aspect ratio (might be horizontal or vertical)
    get fieldOfView() {
        return this.#camera.fov;
    }
    set fieldOfView(fov) {
        this.#camera.fov = fov;
        this.#camera.callListeners();
    }
    /** Orthographic view half size (similar to radius) in meters of wider aspect ratio (might be horizontal or vertical) */
    get orthoSize() {
        return this.#camera.orthoSize;
    }
    set orthoSize(orthoSize) {
        this.#camera.orthoSize = orthoSize;
        this.#camera.callListeners();
    }
    async animate(position, quaternion, rotation, animationTime, easeFunc) {
        if (rotation)
            quaternion = this.rotationToQuaternion(rotation);
        await this.#camera.animate(position, quaternion, animationTime, easeFunc);
    }
    /**
     * Animate camera orbitally around a point by spherical interpolation. The target camera orientation is such that
     * the camera looks at the center point, while also rolled accordingly to retain world orientation.
     * @param position The target position for the camera
     * @param center The center point around which to orbit
     * @param animationTime The time of the animation
     * @param easeFunc The easing function of the animation
     */
    async animateOrbit(position, center, animationTime, easeFunc) {
        await this.#camera.animateOrbit(position, center, animationTime, easeFunc);
    }
    async animateOrthoSize(orthoSize, animationTime, easeFunc) {
        await this.#camera.animateOrthoSize(orthoSize, animationTime, easeFunc);
    }
    /**
     * Animate camera to fit content into view
     * @param fit modelId if of string type, otherwise Fit interface describing the fit content and camera parameters
     */
    async fitToView(fit) {
        if (typeof fit === "string")
            fit = { models: new Map([[fit, undefined]]) };
        if (fit === undefined || fit.models === undefined) {
            await this.#camera.fitToView(fit && fit.box ? fit.box : this.#models.worldBoundingBox.value, this.#settingsHandler.settings.animationTime, fit ? fit.viewPreset : undefined, fit ? fit.tightness : undefined);
            return;
        }
        const box = new Box3();
        for (const [modelId, entityIds] of fit.models) {
            const model = this.#models.get(modelId);
            if (!model)
                throw new Error(`No model found named ${modelId}`);
            box.union(await model.getBoundingBox(entityIds));
        }
        await this.#camera.fitToView(box, this.#settingsHandler.settings.animationTime, fit.viewPreset, fit.tightness);
    }
}
//# sourceMappingURL=PublicCamera.js.map