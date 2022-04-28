import { Camera, Euler, Frustum, Matrix4, Quaternion, Vector2, Vector3, MathUtils } from "three";
import { SphericalToDirection } from "../Helpers/utils";
import { easeInOutQuad, singleTween } from "../Animation";
import { getPerspectiveViewWorldSize, Vector3Const } from "../Helpers/common-utils";
export class WVCamera extends Camera {
    constructor(_api) {
        super();
        this._api = _api;
        this.projectionType = "perspective" /* Perspective */;
        this.farPlaneDefault = 10000;
        this.nearMin = 0.05;
        this.near = this.nearMin;
        this.far = this.farPlaneDefault;
        this.aspect = 1;
        // Angle of perspective view in degrees of wider aspect ratio (might be horizontal or vertical)
        this.fov = 60;
        // Orthographic view size in meters of wider aspect ratio (might be horizontal or vertical)
        this.orthoSize = 1;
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
        this.fitNearAndFarPlanes = (() => {
            const point = new Vector3();
            return (aabb) => {
                const frustum = this.frustum;
                const farNormal = frustum.planes[4].normal;
                point.set(farNormal.x <= 0.0 ? aabb.max.x : aabb.min.x, farNormal.y <= 0.0 ? aabb.max.y : aabb.min.y, farNormal.z <= 0.0 ? aabb.max.z : aabb.min.z);
                const far = frustum.planes[4].distanceToPoint(point);
                this.far = this.far - far > 0 ? (this.far - far) * 1.05 : this.farPlaneDefault;
                const nearNormal = frustum.planes[5].normal;
                point.set(nearNormal.x <= 0.0 ? aabb.max.x : aabb.min.x, nearNormal.y <= 0.0 ? aabb.max.y : aabb.min.y, nearNormal.z <= 0.0 ? aabb.max.z : aabb.min.z);
                const near = frustum.planes[5].distanceToPoint(point);
                this.near = Math.max((near + this.near) * 0.95, this.nearMin);
                this.updateProjectionMatrix();
            };
        })();
        this.listeners = [];
        this.updateProjectionMatrix();
    }
    // for compatibility with threejs cameras
    get zoom() { return 1; }
    get isPerspectiveCamera() {
        return this.projectionType === "perspective" /* Perspective */;
    }
    get isOrthographicCamera() {
        return this.projectionType === "ortho" /* Ortho */;
    }
    updateProjectionMatrix() {
        if (this.isPerspectiveCamera) {
            this.updatePerspectiveProjectionMatrix();
            if (this.orthoLodPosition)
                this.orthoLodPosition = undefined;
        }
        else {
            this.updateOrthographicProjectionMatrix();
            if (!this.orthoLodPosition)
                this.orthoLodPosition = this.position.clone();
        }
    }
    updatePerspectiveProjectionMatrix() {
        const wider = this.near * Math.tan(MathUtils.DEG2RAD * 0.5 * this.fov);
        const top = this.aspect > 1 ? wider / this.aspect : wider;
        const height = 2 * top;
        const width = this.aspect * height;
        const left = -0.5 * width;
        this.projectionMatrix.makePerspective(left, left + width, top, top - height, this.near, this.far);
        this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    updateOrthographicProjectionMatrix() {
        const dx = this.aspect > 1 ? this.orthoSize : this.orthoSize * this.aspect;
        const dy = dx / this.aspect;
        this.projectionMatrix.makeOrthographic(-dx, dx, dy, -dy, this.near, this.far);
        this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    getProjectionCompensatingScale(distance) {
        const res = Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
        return this.getViewWorldSize(distance) * 30 / res;
    }
    getViewWorldSize(distance) {
        return WVCamera.getViewWorldSize(this, distance);
    }
    static getViewWorldSize(camera, distance) {
        if (camera.isPerspectiveCamera) {
            return getPerspectiveViewWorldSize(camera.fov, distance);
        }
        else if (camera.isOrthographicCamera) {
            return camera.orthoSize;
        }
    }
    getProjectionType() {
        return this.projectionType;
    }
    setProjectionType(projectionType, focusPoint) {
        if (!focusPoint)
            focusPoint = this._getViewFocusPoint();
        if (projectionType === "perspective" /* Perspective */ && this.isOrthographicCamera)
            this._switchToPerspective(focusPoint);
        else if (projectionType === "ortho" /* Ortho */ && this.isPerspectiveCamera)
            this._switchToOrthographic(focusPoint);
    }
    _getViewFocusPoint() {
        const canvas = this._api.renderingManager.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        const point = this._api.picker.pickForNavigation(new Vector2(rect.x + rect.width / 2, rect.y + rect.height / 2));
        return point ? point : this._api.models.worldBoundingBox.value.getCenter(new Vector3());
    }
    _switchToOrthographic(focusPoint) {
        let dist = focusPoint.distanceTo(this.position);
        if (dist === 0)
            dist = 1;
        const orthoSize = getPerspectiveViewWorldSize(this.fov, dist);
        this.projectionType = "ortho" /* Ortho */;
        this.orthoSize = orthoSize;
        this.updateProjectionMatrix();
        this.callListeners();
    }
    _switchToPerspective(focusPoint) {
        this.projectionType = "perspective" /* Perspective */;
        this.updateProjectionMatrix();
        const dist = this.orthoSize / getPerspectiveViewWorldSize(this.fov, 1);
        this.position.sub(focusPoint).normalize().multiplyScalar(dist).add(focusPoint);
        this.callListeners();
    }
    async animate(position, quaternion, animationTime = this._api.settingsDispatcher.settings.animationTime, easeFunc = easeInOutQuad) {
        if (animationTime === 0) {
            if (position)
                this.position.copy(position);
            if (quaternion)
                this.quaternion.copy(quaternion);
            this.callListeners();
        }
        else {
            if (position && quaternion)
                await Promise.all([this.animatePosition(position, animationTime, easeFunc), this.animateRotation(quaternion, animationTime, easeFunc)]);
            else if (position)
                await this.animatePosition(position, animationTime, easeFunc);
            else if (quaternion)
                this.animateRotation(quaternion, animationTime, easeFunc);
        }
    }
    animatePosition(position, animationTime = this._api.settingsDispatcher.settings.animationTime, easeFunc = easeInOutQuad) {
        this.stopMoveAnimation();
        const startPosition = this.position.clone();
        const lastPosition = startPosition.clone();
        return new Promise((resolved, rejected) => {
            this.cameraMoverComplete = () => {
                this.callListeners();
                resolved();
            };
            this.cameraMover = singleTween(animationTime, easeFunc, 0, 1)
                .subscribe((t) => {
                // stop animation if camera was moved by "external forces"
                if (!this.position.equals(lastPosition)) {
                    this.stopMoveAnimation();
                    return;
                }
                this.position.lerpVectors(startPosition, position, t);
                this.callListeners();
                lastPosition.copy(this.position);
            }, rejected, this.cameraMoverComplete);
        });
    }
    animateRotation(quaternion, animationTime = this._api.settingsDispatcher.settings.animationTime, easeFunc = easeInOutQuad) {
        this.stopRotationAnimation();
        const start = this.quaternion.clone();
        const last = start.clone();
        return new Promise((resolved, rejected) => {
            this.cameraRotatorComplete = () => resolved();
            this.cameraRotator = singleTween(animationTime, easeFunc, 0, 1)
                .subscribe((t) => {
                // stop animation if camera was rotated by "external forces"
                if (!this.quaternion.equals(last)) {
                    this.stopRotationAnimation();
                    return;
                }
                Quaternion.slerp(start, quaternion, this.quaternion, t);
                this.callListeners();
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
    async fitToView(boundingbox, animationTime, preset, tightness = 0.65) {
        let dist = 10;
        let center = Vector3Const.zero;
        if (!boundingbox.isEmpty()) {
            const size = boundingbox.max.clone().sub(boundingbox.min);
            const length = size.length();
            dist = length / (tightness * 2) / getPerspectiveViewWorldSize(this.fov, 1);
            this.orthoSize = length;
            center = boundingbox.getCenter(new Vector3());
        }
        const firstLoad = this.position.x === 0 &&
            this.position.y === 0 &&
            this.position.z === 0;
        if (!preset && firstLoad)
            preset = "axon" /* Axon */;
        if (preset) {
            const position = preset === "axon" /* Axon */ ? new Vector3(dist * 0.7, -dist * 0.7, dist * 0.3) :
                preset === "top" /* Top */ ? new Vector3(0, 0, dist) :
                    preset === "bottom" /* Bottom */ ? new Vector3(0, 0, -dist) :
                        preset === "left" /* Left */ ? new Vector3(dist, 0, 0) :
                            preset === "right" /* Right */ ? new Vector3(-dist, 0, 0) :
                                preset === "front" /* Front */ ? new Vector3(0, dist, 0) :
                                    preset === "back" /* Back */ ? new Vector3(0, -dist, 0) : null;
            const quaternion = preset === "top" /* Top */ ? new Quaternion() :
                preset === "bottom" /* Bottom */ ? new Quaternion().setFromEuler(new Euler(0, Math.PI, Math.PI)) :
                    new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, Vector3Const.zero, this.up));
            await this.animate(position.add(center), quaternion, firstLoad ? 0 : animationTime);
        }
        else {
            const position = this.getWorldDirection(new Vector3()).multiplyScalar(-dist);
            await this.animatePosition(position.add(center), animationTime);
        }
    }
    get frustum() {
        // camera matrices are not updated in VR mode, so we need to use a special vr camera
        const cam = this._api.renderingManager.xr.toVRCamera(this);
        this.updateMatrixWorld(true);
        this._matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        this._frustum.setFromProjectionMatrix(this._matrix);
        return this._frustum;
    }
    callListeners() {
        this.listeners.forEach(l => l());
    }
    subscribe(listener) {
        this.listeners.push(listener);
    }
    unsubscribe(listener) {
        this.listeners.splice(this.listeners.indexOf(listener), 1);
    }
}
//# sourceMappingURL=WVCamera.js.map