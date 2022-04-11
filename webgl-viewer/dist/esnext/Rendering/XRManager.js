import { Vector3, Object3D, Quaternion } from "three";
import { DirectionToSpherical } from "../Helpers/utils";
import { XRNavigation } from "../Tools/XRNavigation";
import { GamepadNavigation } from "../Tools/GamepadNavigation";
import { Vector3Const } from "../Helpers/common-utils";
export class XRManager {
    constructor(api) {
        this.api = api;
        this.onEnd = () => {
            if (!this.session)
                return;
            this.api.renderingManager.removeAnimationFrameListener(this._update);
            this.api.settingsDispatcher.settings.orderIndependentTransparency = this.origOrderIndependentTransparency;
            this.session = undefined;
            this._removeCameraRig();
        };
        this._update = (() => {
            return () => {
                this.api.camera.updateWorldMatrix(true, false);
                this.api.camera.callListeners();
            };
        })();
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
        // @ts-ignore
        return navigator.xr && await navigator.xr.isSessionSupported(mode);
    }
    /** @deprecated use isVRAvailable() and isARAvailable */
    async isAvailable() {
        return XRManager.isVRAvailable();
    }
    async startXR(mode, options, refSpaceType) {
        this.mode = mode;
        this.api.renderingManager.renderer.xr.enabled = true;
        this.api.renderingManager.renderer.xr.setReferenceSpaceType(refSpaceType);
        // @ts-ignore
        const xr = navigator.xr;
        const session = await xr.requestSession(mode, options);
        this.session = session;
        session.onend = this.onEnd;
        this.api.renderingManager.renderer.xr.setSession(session);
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
    /** @deprecated use isStarted() */
    get enabled() {
        return this.isStarted;
    }
    /** @deprecated use startVR(), startAR(), end(), enable navigation tools separately */
    set enabled(value) {
        if (value === this.enabled)
            return;
        this.api.renderingManager.renderer.xr.enabled = value;
        if (value) {
            this.startVR();
        }
        else {
            this.end();
        }
        // navigation tools
        this.api.toolManager.tools.get(XRNavigation).enabled = value;
        this.api.toolManager.tools.get(GamepadNavigation).enabled = value;
    }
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
    // Returns VR camera if vr is enabled, original camera otherwise
    toVRCamera(camera) {
        return camera.isPerspectiveCamera && this.isStarted ? this.api.renderingManager.renderer.xr.getCamera(camera) : camera;
    }
}
//# sourceMappingURL=XRManager.js.map