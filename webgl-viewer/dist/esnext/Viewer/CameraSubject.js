import { BehaviorSubject } from "rxjs";
import { Euler, Frustum, Matrix4, Object3D, OrthographicCamera, PerspectiveCamera, Quaternion, Vector2, Vector3 } from "three";
import { EaseQuadOut, singleTween } from "./Animation";
import { SphericalToDirection, Vector3Const } from "./Helpers/Utils";
export class CameraSubject extends BehaviorSubject {
    constructor(_api) {
        super(null);
        this._api = _api;
        this.isCamera = true;
        this._defaultWidestFov = 60;
        this.rotateSpherical = (() => {
            const PI_2 = Math.PI / 2;
            const sphericalUp = new Vector2();
            const right = new Vector3();
            const up = new Vector3();
            const forward = new Vector3();
            const lookAt = new Vector3();
            const scaled_forward = new Vector3();
            const scaled_right = new Vector3();
            const scaled_up = new Vector3();
            const position = new Vector3();
            return (rotationPoint, offset, sphericalDirection) => {
                sphericalUp.set(sphericalDirection.x - PI_2, sphericalDirection.y);
                SphericalToDirection(sphericalDirection, forward);
                SphericalToDirection(sphericalUp, up);
                right.crossVectors(forward, up);
                scaled_forward.copy(forward).multiplyScalar(offset.y);
                scaled_right.copy(right).multiplyScalar(offset.x);
                scaled_up.copy(up).multiplyScalar(offset.z);
                this.position.copy(position
                    .copy(rotationPoint)
                    .sub(scaled_forward)
                    .sub(scaled_right)
                    .sub(scaled_up));
                this.lookAt(lookAt.copy(this.position).add(forward));
            };
        })();
        this._frustum = new Frustum();
        this._matrix = new Matrix4();
        this.rig = new Object3D();
        this.rig.up = Vector3Const.up;
        this._api.scene.add(this.rig);
        this._addCameraToRig(new PerspectiveCamera(this._defaultWidestFov, 1, 0.2, 10000));
    }
    getViewWorldSize(distance) {
        return CameraSubject.getViewWorldSize(this.value, distance);
    }
    static getViewWorldSize(camera, distance) {
        if (camera instanceof PerspectiveCamera) {
            return CameraSubject.getPerspectiveViewWorldSize(camera.fov, distance);
        }
        else if (camera instanceof OrthographicCamera) {
            return camera.top;
        }
    }
    static getPerspectiveViewWorldSize(fov, distance) {
        return Math.tan(fov * Math.PI / 360) * distance;
    }
    getProjectionType() {
        return this.value instanceof PerspectiveCamera ? "perspective" /* Perspective */ : "ortho" /* Ortho */;
    }
    async setProjectionType(projectionType, focusPoint) {
        if (!focusPoint)
            focusPoint = await this._getViewFocusPoint();
        if (projectionType === "perspective" && this.value instanceof OrthographicCamera)
            this._switchToPerspective(focusPoint);
        else if (projectionType === "ortho" && this.value instanceof PerspectiveCamera)
            this._switchToOrthographic(focusPoint);
    }
    _switchToOrthographic(focusPoint) {
        let dist = focusPoint.distanceTo(this.position);
        if (dist === 0)
            dist = 1;
        const prevCam = this.value;
        const orthoSize = CameraSubject.getPerspectiveViewWorldSize(prevCam.fov, dist);
        const aspect = prevCam.aspect;
        const cam = new OrthographicCamera(-orthoSize * aspect, orthoSize * aspect, orthoSize, -orthoSize, prevCam.near, prevCam.far);
        this._addCameraToRig(cam);
    }
    _switchToPerspective(focusPoint) {
        const prevCam = this.value;
        const cam = new PerspectiveCamera(this.aspect > 1 ? this.toVerticalFov(this._defaultWidestFov, this.aspect) : this._defaultWidestFov, this.aspect, prevCam.near, prevCam.far);
        const dist = prevCam.top / CameraSubject.getPerspectiveViewWorldSize(cam.fov, 1);
        this.position.sub(focusPoint).normalize().multiplyScalar(dist).add(focusPoint);
        this._addCameraToRig(cam);
    }
    get verticalFov() {
        return this.value instanceof PerspectiveCamera ? this.value.fov : undefined;
    }
    set verticalFov(value) {
        if (this.value instanceof PerspectiveCamera) {
            this.value.fov = value;
            this.next(this.value);
        }
    }
    get widestFov() {
        return this.value instanceof PerspectiveCamera ?
            this.value.aspect > 1 ? this.toHorizontalFov(this.verticalFov, this.value.aspect) : this.verticalFov :
            undefined;
    }
    set widestFov(value) {
        if (this.value instanceof PerspectiveCamera) {
            this.verticalFov = this.value.aspect > 1 ? this.toVerticalFov(value, this.value.aspect) : value;
        }
    }
    get aspect() {
        return this.value instanceof PerspectiveCamera ? this.value.aspect :
            this.value instanceof OrthographicCamera ? this.value.right / this.value.top :
                undefined;
    }
    toHorizontalFov(verticalFov, aspect) {
        const vFovRad = verticalFov * Math.PI / 180;
        const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
        return hFovRad * 180 / Math.PI;
    }
    toVerticalFov(horizontalFov, aspect) {
        const hFovRad = horizontalFov * Math.PI / 180;
        const vFovRad = 2 * Math.atan(Math.tan(hFovRad / 2) / aspect);
        return vFovRad * 180 / Math.PI;
    }
    get orthoSize() {
        return this.value instanceof OrthographicCamera ? this.value.top : undefined;
    }
    set orthoSize(value) {
        if (this.value instanceof OrthographicCamera) {
            this.value.left = -value * this.aspect;
            this.value.right = value * this.aspect;
            this.value.top = value;
            this.value.bottom = -value;
            this.next(this.value);
        }
    }
    _addCameraToRig(cam) {
        // Dont ask... https://github.com/mrdoob/three.js/issues/737
        const rig2 = new Object3D();
        rig2.up = Vector3Const.up;
        rig2.rotateY(Math.PI);
        rig2.add(cam);
        this.rig.remove(this.rig.children[0]);
        this.rig.add(rig2);
        this.next(cam);
    }
    async _getViewFocusPoint() {
        const canvas = this._api.renderingManager.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        const intersection = await this._api.picker.pickForNavigation(new Vector2(rect.x + rect.width / 2, rect.y + rect.height / 2));
        return intersection ? intersection.point : this._api.models.worldBoundingBox.value.getCenter(new Vector3());
    }
    animate(position, quaternion, animationTime = 1000) {
        if (animationTime === 0) {
            this.position.copy(position);
            this.quaternion.copy(quaternion);
            this.next(this.value);
        }
        else {
            return Promise.all([this.animatePosition(position, animationTime), this.animateRotation(quaternion, animationTime)]);
        }
    }
    animatePosition(position, animationTime) {
        this.stopMoveAnimation();
        const startPosition = this.position.clone();
        const lastPosition = startPosition.clone();
        return new Promise((resolved, rejected) => {
            this.cameraMoverComplete = () => {
                this.next(this.value);
                resolved();
            };
            this.cameraMover = singleTween(animationTime, EaseQuadOut, 0, 1)
                .subscribe((t) => {
                // stop animation if camera was moved by "external forces"
                if (!this.position.equals(lastPosition)) {
                    this.stopMoveAnimation();
                    return;
                }
                this.position.lerpVectors(startPosition, position, t);
                this.next(this.value);
                lastPosition.copy(this.position);
            }, rejected, this.cameraMoverComplete);
        });
    }
    animateRotation(quaternion, animationTime) {
        this.stopRotationAnimation();
        const start = this.quaternion.clone();
        const last = start.clone();
        return new Promise((resolved, rejected) => {
            this.cameraRotatorComplete = () => resolved();
            this.cameraRotator = singleTween(animationTime, EaseQuadOut, 0, 1)
                .subscribe((t) => {
                // stop animation if camera was rotated by "external forces"
                if (!this.quaternion.equals(last)) {
                    this.stopRotationAnimation();
                    return;
                }
                Quaternion.slerp(start, quaternion, this.quaternion, t);
                this.next(this.value);
                last.copy(this.quaternion);
            }, rejected, this.cameraRotatorComplete);
        });
    }
    stopMoveAnimation() {
        if (this.cameraMover) {
            this.cameraMover.unsubscribe();
            this.cameraMover = null;
            this.cameraMoverComplete();
        }
    }
    stopRotationAnimation() {
        if (this.cameraRotator) {
            this.cameraRotator.unsubscribe();
            this.cameraRotator = null;
            this.cameraRotatorComplete();
        }
    }
    async fitToView(boundingbox, animationTime, preset) {
        let dist = 10;
        let center = Vector3Const.zero;
        if (!boundingbox.isEmpty()) {
            const size = boundingbox.max.clone().sub(boundingbox.min);
            const length = size.length() * 1.2;
            const fov = this.value instanceof PerspectiveCamera ? this.widestFov : this._defaultWidestFov;
            dist = length / 2 / CameraSubject.getPerspectiveViewWorldSize(fov, 1);
            if (this.value instanceof OrthographicCamera) {
                const s = length / 2;
                this.value.left = -s * this.aspect;
                this.value.right = s * this.aspect;
                this.value.top = s;
                this.value.bottom = -s;
            }
            center = boundingbox.getCenter(new Vector3());
        }
        const firstLoad = this.position.x === 0 &&
            this.position.y === 0 &&
            this.position.z === 0;
        if (!preset && firstLoad)
            preset = "axon" /* Axon */;
        if (preset) {
            const position = preset === "axon" /* Axon */ ? new Vector3(dist * 0.7, -dist * 0.7, dist * 0.25) :
                preset === "top" /* Top */ ? new Vector3(0, 0, dist) :
                    preset === "bottom" /* Bottom */ ? new Vector3(0, 0, -dist) :
                        preset === "left" /* Left */ ? new Vector3(dist, 0, 0) :
                            preset === "right" /* Right */ ? new Vector3(-dist, 0, 0) :
                                preset === "front" /* Front */ ? new Vector3(0, dist, 0) :
                                    preset === "back" /* Back */ ? new Vector3(0, -dist, 0) : null;
            const quaternion = preset === "top" /* Top */ ? new Quaternion().setFromEuler(new Euler(0, Math.PI, 0)) :
                preset === "bottom" /* Bottom */ ? new Quaternion() :
                    new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(Vector3Const.zero, position, this._api.camera.up));
            await this.animate(position.add(center), quaternion, firstLoad ? 0 : animationTime);
        }
        else {
            const position = this.getWorldDirection(new Vector3()).multiplyScalar(-dist);
            await this.animatePosition(position.add(center), animationTime);
        }
    }
    getWorldDirection(target) {
        return this.rig.getWorldDirection(target);
    }
    updateMatrixWorld(force) {
        this.rig.updateMatrixWorld(force);
    }
    applyMatrix(matrix) {
        this.rig.applyMatrix(matrix);
    }
    lookAt(vector, y, z) {
        this.rig.lookAt(vector, y, z);
    }
    getWorldPosition(target) {
        return this.rig.getWorldPosition(target);
    }
    getWorldQuaternion(target) {
        return this.rig.getWorldQuaternion(target);
    }
    updateProjectionMatrix() {
        const c = this.value;
        c.updateProjectionMatrix();
    }
    get position() {
        return this.rig.position;
    }
    get up() {
        return this.rig.up;
    }
    set up(v) {
        this.rig.up = v;
    }
    get quaternion() {
        return this.rig.quaternion;
    }
    get rotation() {
        return this.rig.rotation;
    }
    get matrixWorld() {
        return this.rig.matrixWorld;
    }
    get layers() {
        return this.value.layers;
    }
    get matrixWorldInverse() {
        return this.value.matrixWorldInverse;
    }
    get projectionMatrix() {
        return this.value.projectionMatrix;
    }
    get near() {
        if (this.value instanceof PerspectiveCamera)
            return this.value.near;
    }
    get far() {
        if (this.value instanceof PerspectiveCamera)
            return this.value.far;
    }
    get frustum() {
        this.updateMatrixWorld(true);
        // camera matrices are not updated in VR mode, so we need to use a special vr camera
        const cam = this._api.renderingManager.vr.toVRCamera(this.value);
        cam.updateMatrixWorld(true);
        this._matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        this._frustum.setFromMatrix(this._matrix);
        return this._frustum;
    }
}
const tmp = new Vector3();
export function getScale(targetPos, camera) {
    const distance = camera.getWorldPosition(tmp).distanceTo(targetPos);
    const projFactor = (798 / CameraSubject.getViewWorldSize(camera, distance)) / 2;
    return 15 / projFactor;
}
//# sourceMappingURL=CameraSubject.js.map