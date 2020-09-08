import {
    Vector3, PerspectiveCamera, Camera
} from "three";
import {DirectionToSpherical, Vector3Const} from "../Helpers/Utils";
import { Api } from "../Api";
import {VRManager as IVRManager} from "../../interfaces";
import { XRNavigation } from "../Tools/XRNavigation";

export class VRManager implements IVRManager {
    private session: any;
    private origOrderIndependentTransparency: boolean;

    constructor(private api: Api) {}

    static async isVRAvailable(): Promise<boolean> {
        if (!("xr" in navigator)) return false;
        // @ts-ignore
        return navigator.xr && await navigator.xr.isSessionSupported("immersive-vr");
    }

    async isAvailable(): Promise<boolean> {
        return VRManager.isVRAvailable();
    }

    set enabled(value: boolean) {
        if (value === this.enabled) return;

        const navigation = this.api.toolManager.tools.get(XRNavigation);

        this.api.renderingManager.renderer.xr.enabled = value;
        if (value) {
            // @ts-ignore
            navigator.xr.requestSession("immersive-vr", {optionalFeatures: ["local-floor", "bounded-floor"]}).then((session) => {
                this.session = session;
                this.api.renderingManager.renderer.xr.setSession(session);

                this.api.renderingManager.addAnimationFrameListener(this._update);
                this.api.renderingManager.addAnimationFrameListener(navigation.update);

                // depth peeling is not supported in VR
                this.origOrderIndependentTransparency = this.api.settings.orderIndependentTransparency;
                this.api.settings.orderIndependentTransparency = false;

                // Reset camera polar rotation, so vr avatar is standing straight up
                const sphericalDirection = DirectionToSpherical(this.api.camera.getWorldDirection(new Vector3()), this.api.camera.up);
                sphericalDirection.x = Math.PI / 2;
                this.api.camera.rotateSpherical(this.api.camera.position, Vector3Const.zero, sphericalDirection);

                navigation.enabled = true;
            });
        } else {
            navigation.enabled = false;
            this.api.renderingManager.removeAnimationFrameListener(this._update);
            this.api.renderingManager.removeAnimationFrameListener(navigation.update);
            this.api.settings.orderIndependentTransparency = this.origOrderIndependentTransparency;
            this.session.end();
            this.session = undefined;
        }
    }

    get enabled(): boolean {
        return !!(this.session && this.api.renderingManager.renderer.xr.isPresenting);
    }

    private _update = (() => {
        return () => this.api.camera.next(this.api.camera.value);
    })();

    // Returns VR camera if vr is enabled, original camera otherwise
    toVRCamera(camera: Camera): Camera {
        return camera instanceof PerspectiveCamera && this.enabled ? this.api.renderingManager.renderer.xr.getCamera(camera) : camera;
    }
}
