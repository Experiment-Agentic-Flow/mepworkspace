import { Vector3, Object3D, Quaternion } from "three";
import { DirectionToSpherical } from "../Helpers/utils.js";
import { Vector3Const } from "../Helpers/common-utils.js";
export class XRManager {
    api;
    session;
    origOrderIndependentTransparency;
    mode;
    cameraRig;
    onEnd;
    constructor(api) {
        this.api = api;
    }
    static async isVRAvailable() {
        return XRManager.isXRAvailable("immersive-vr");
    }
    static async isARAvailable() {
        return XRManager.isXRAvailable("immersive-ar");
    }
    static async isXRAvailable(mode) {
        if (!("xr" in navigator))
            return false;
        try {
            // @ts-ignore
            return navigator.xr && await navigator.xr.isSessionSupported(mode);
        }
        catch {
            // Access to navigator.xr disallowed by browser permissions
            return false;
        }
    }
    async startXR(mode, options, refSpaceType) {
        this.mode = mode;
        this.api.renderingManager.renderer.xr.enabled = true;
        this.api.renderingManager.renderer.xr.setReferenceSpaceType(refSpaceType);
        this.api.renderingManager.uniforms.xrEnabled = true;
        // @ts-ignore
        const xr = navigator.xr;
        const session = await xr.requestSession(mode, options);
        this.session = session;
        session.onend = this._onEnd;
        await this.api.renderingManager.renderer.xr.setSession(session);
        this.api.renderingManager.addAnimationFrameListener(this._update);
        // depth peeling is not supported in VR
        this.origOrderIndependentTransparency = this.api.settingsDispatcher.settings.orderIndependentTransparency;
        // Reset camera polar rotation, so vr avatar is standing straight up
        const sphericalDirection = DirectionToSpherical(this.api.camera.getWorldDirection(new Vector3()), this.api.camera.up);
        sphericalDirection.x = Math.PI / 2;
        this.api.camera.rotateSpherical(this.api.camera.position, Vector3Const.zero, sphericalDirection);
        this.api.camera.near = 0.01;
        this.api.camera.far = 10000;
        this.api.camera.updateProjectionMatrix();
        this._createCameraRig();
    }
    async startVR() {
        await this.startXR("immersive-vr", { optionalFeatures: ["local-floor", "bounded-floor"] }, "local-floor");
    }
    async startAR() {
        await this.startXR("immersive-ar", undefined, "local");
    }
    end() {
        if (this.session)
            this.session.end();
    }
    get isStarted() {
        return !!(this.session && this.api.renderingManager.renderer.xr.isPresenting);
    }
    get isStartedVR() {
        return this.isStarted && this.mode === "immersive-vr";
    }
    get isStartedAR() {
        return this.isStarted && this.mode === "immersive-ar";
    }
    _onEnd = () => {
        if (!this.session)
            return;
        this.api.renderingManager.removeAnimationFrameListener(this._update);
        this.api.renderingManager.uniforms.xrEnabled = false;
        this.api.settingsDispatcher.settings.orderIndependentTransparency = this.origOrderIndependentTransparency;
        this.session = undefined;
        this._removeCameraRig();
        if (this.onEnd)
            this.onEnd();
    };
    _createCameraRig() {
        this.cameraRig = new Object3D();
        this.cameraRig.position.copy(this.api.camera.position);
        this.cameraRig.quaternion.copy(this.api.camera.quaternion);
        this.api.camera.position.set(0, 0, 0);
        this.api.camera.quaternion.copy(new Quaternion());
        // Dont ask... https://github.com/mrdoob/three.js/issues/737
        const rig2 = new Object3D();
        rig2.up = Vector3Const.up;
        rig2.add(this.api.camera);
        this.cameraRig.add(rig2);
    }
    _removeCameraRig() {
        this.api.camera.position.copy(this.cameraRig.position);
        this.api.camera.quaternion.copy(this.cameraRig.quaternion);
        this.api.camera.parent.remove(this.api.camera);
        this.cameraRig = undefined;
    }
    _update = (() => {
        return () => {
            this.api.camera.updateWorldMatrix(true, false);
            this.api.camera.callListeners();
        };
    })();
    // Returns VR camera if vr is enabled, original camera otherwise
    toVRCamera(camera) {
        return camera.isPerspectiveCamera && this.isStarted ? this.api.renderingManager.renderer.xr.getCamera() : camera;
    }
    getActiveCameraLayers = (() => {
        const array = Array(3);
        const empty = [];
        // In XR, the layers of both the array camera and the child cameras must be taken into account:
        return () => {
            const arrayCam = this.toVRCamera(this.api.camera);
            if (arrayCam.isArrayCamera) {
                array[0] = arrayCam.layers;
                array[1] = arrayCam.cameras[0]?.layers;
                array[2] = arrayCam.cameras[1]?.layers;
                return array;
            }
            return empty;
        };
    })();
    get textureWidth() {
        return this.session.renderState.layers[0].textureWidth;
    }
    get textureHeight() {
        return this.session.renderState.layers[0].textureHeight;
    }
}
//# sourceMappingURL=XRManager.js.map