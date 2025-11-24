import { expect } from "chai";
import { PublicCamera } from "./PublicCamera.js";
import { Web3DCamera } from "./Rendering/Web3DCamera.js";
import { Box3 } from "three";
import { Vector3Const } from "./Helpers/common-utils.js";
import { Analytics } from "./Analytics.js";
describe("PublicCamera", () => {
    let publicCamera;
    let camera;
    beforeEach(() => {
        camera = new Web3DCamera({
            analytics: new Analytics({ settings: { analyticsEnabled: false } }),
            settingsDispatcher: { settings: {} }
        });
        publicCamera = new PublicCamera(camera, undefined, undefined);
        /**
         * Web3DViewer.ts calls:
         *      Object3D.DefaultUp.copy(Vector3Const.up);
         * For the same rotation behaviour, we must set this up vector for the camera instance:
         */
        camera.up = Vector3Const.up;
    });
    it("Trimble rotation calculated correctly", async () => {
        verifyRotation(publicCamera.rotation, { pitch: 0, yaw: 0 });
        await camera.fitToView(new Box3(), 0, "axon" /* ViewPreset.Axon */);
        verifyRotation(publicCamera.rotation, { pitch: 1.2765, yaw: 0.7853 });
        await camera.fitToView(new Box3(), 0, "top" /* ViewPreset.Top */);
        verifyRotation(publicCamera.rotation, { pitch: 0, yaw: 0 });
        await camera.fitToView(new Box3(), 0, "bottom" /* ViewPreset.Bottom */);
        verifyRotation(publicCamera.rotation, { pitch: Math.PI, yaw: -Math.PI });
        await camera.fitToView(new Box3(), 0, "back" /* ViewPreset.Back */);
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: -Math.PI });
        await camera.fitToView(new Box3(), 0, "front" /* ViewPreset.Front */);
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: 0 });
        await camera.fitToView(new Box3(), 0, "right" /* ViewPreset.Right */);
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: Math.PI / 2 });
        await camera.fitToView(new Box3(), 0, "left" /* ViewPreset.Left */);
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: -Math.PI / 2 });
    });
    it("Trimble rotation changed correctly", () => {
        publicCamera.rotation = { pitch: 1.2765, yaw: 0.7853 };
        verifyRotation(publicCamera.rotation, { pitch: 1.2765, yaw: 0.7853 });
        publicCamera.rotation = { pitch: 3.12, yaw: 2.5 };
        verifyRotation(publicCamera.rotation, { pitch: 3.12, yaw: 2.5 });
        publicCamera.rotation = { pitch: 2.4, yaw: -0.9 };
        verifyRotation(publicCamera.rotation, { pitch: 2.4, yaw: -0.9 });
        publicCamera.rotation = { pitch: 0, yaw: 0 };
        verifyRotation(publicCamera.rotation, { pitch: 0, yaw: 0 });
        publicCamera.rotation = { pitch: Math.PI, yaw: 0 };
        verifyRotation(publicCamera.rotation, { pitch: Math.PI, yaw: 0 });
        publicCamera.rotation = { pitch: Math.PI / 2, yaw: -Math.PI };
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: -Math.PI });
        publicCamera.rotation = { pitch: Math.PI / 2, yaw: 0 };
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: 0 });
        publicCamera.rotation = { pitch: Math.PI / 2, yaw: Math.PI / 2 };
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: Math.PI / 2 });
        publicCamera.rotation = { pitch: Math.PI / 2, yaw: -Math.PI / 2 };
        verifyRotation(publicCamera.rotation, { pitch: Math.PI / 2, yaw: -Math.PI / 2 });
    });
});
function verifyRotation(actual, expected) {
    expect(actual.pitch).closeTo(expected.pitch, 0.0001);
    expect(actual.yaw).closeTo(expected.yaw, 0.0001);
}
//# sourceMappingURL=PublicCamera.spec.js.map