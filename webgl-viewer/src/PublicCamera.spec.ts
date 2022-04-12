import {expect} from "chai";
import {PublicCamera, TrimbleRotation} from "./PublicCamera";
import {WVCamera} from "./Rendering/WVCamera";
import {ViewPreset} from "./common";
import {Box3} from "three";

describe("PublicCamera", () => {
    let publicCamera: PublicCamera;
    let camera: WVCamera;

    beforeEach(() => {
        camera = new WVCamera(undefined);
        publicCamera = new PublicCamera(camera, undefined, undefined);
    });

    it("Trimble rotation calculated correctly", () => {
        verifyRotation(publicCamera.rotation, {pitch: 0, yaw: 0});
        camera.fitToView(new Box3(), 0, ViewPreset.Axon);
        verifyRotation(publicCamera.rotation, {pitch: 1.2765, yaw: 0.7853});
        camera.fitToView(new Box3(), 0, ViewPreset.Top);
        verifyRotation(publicCamera.rotation, {pitch: 0, yaw: 0});
        camera.fitToView(new Box3(), 0, ViewPreset.Bottom);
        verifyRotation(publicCamera.rotation, {pitch: Math.PI, yaw: -Math.PI});
        camera.fitToView(new Box3(), 0, ViewPreset.Front);
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: -Math.PI});
        camera.fitToView(new Box3(), 0, ViewPreset.Back);
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: 0});
        camera.fitToView(new Box3(), 0, ViewPreset.Left);
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: Math.PI / 2});
        camera.fitToView(new Box3(), 0, ViewPreset.Right);
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: -Math.PI / 2});
    });

    it("Trimble rotation changed correctly", () => {
        publicCamera.rotation = {pitch: 1.2765, yaw: 0.7853};
        verifyRotation(publicCamera.rotation, {pitch: 1.2765, yaw: 0.7853});
        publicCamera.rotation = {pitch: 3.12, yaw: 2.5};
        verifyRotation(publicCamera.rotation, {pitch: 3.12, yaw: 2.5});
        publicCamera.rotation = {pitch: 2.4, yaw: -0.9};
        verifyRotation(publicCamera.rotation, {pitch: 2.4, yaw: -0.9});
        publicCamera.rotation = {pitch: 0, yaw: 0};
        verifyRotation(publicCamera.rotation, {pitch: 0, yaw: 0});
        publicCamera.rotation = {pitch: Math.PI, yaw: 0};
        verifyRotation(publicCamera.rotation, {pitch: Math.PI, yaw: 0});
        publicCamera.rotation = {pitch: Math.PI / 2, yaw: -Math.PI};
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: -Math.PI});
        publicCamera.rotation = {pitch: Math.PI / 2, yaw: 0};
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: 0});
        publicCamera.rotation = {pitch: Math.PI / 2, yaw: Math.PI / 2};
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: Math.PI / 2});
        publicCamera.rotation = {pitch: Math.PI / 2, yaw: -Math.PI / 2};
        verifyRotation(publicCamera.rotation, {pitch: Math.PI / 2, yaw: -Math.PI / 2});
    });
});

function verifyRotation(actual: TrimbleRotation, expected: TrimbleRotation): void {
    expect(actual.pitch).closeTo(expected.pitch, 0.0001);
    expect(actual.yaw).closeTo(expected.yaw, 0.0001);
}
