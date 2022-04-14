import {Box3, Camera, Euler, Frustum, Matrix4, Quaternion, Vector2, Vector3, MathUtils} from "three";
import {ProjectionType, ViewPreset} from "../common";
import {SphericalToDirection} from "../Helpers/utils";
import {Api} from "../Api";
import {Subscription} from "rxjs/internal/Subscription";
import {easeInOutQuad, singleTween} from "../Animation";
import {getPerspectiveViewWorldSize, Vector3Const} from "../Helpers/common-utils";

export class WVCamera extends Camera {
    projectionType: ProjectionType = ProjectionType.Perspective;

    private readonly farPlaneDefault: number = 10000;
    nearMin: number = 0.05;
    orthoLodPosition: Vector3;

    near = this.nearMin;
    far = this.farPlaneDefault;

    aspect = 1;

    // Angle of perspective view in degrees of wider aspect ratio (might be horizontal or vertical)
    fov = 60;

    // Orthographic view size in meters of wider aspect ratio (might be horizontal or vertical)
    orthoSize = 1;

    // for compatibility with threejs cameras
    get zoom(): number { return 1; }

    get isPerspectiveCamera(): boolean {
        return this.projectionType === ProjectionType.Perspective;
    }

    get isOrthographicCamera(): boolean {
        return this.projectionType === ProjectionType.Ortho;
    }

    constructor(private _api: Api) {
        super();
        this.updateProjectionMatrix();
    }

    updateProjectionMatrix(): void {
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

    private updatePerspectiveProjectionMatrix(): void {
        const wider = this.near * Math.tan(MathUtils.DEG2RAD * 0.5 * this.fov);

        const top = this.aspect > 1 ? wider / this.aspect : wider;
        const height = 2 * top;
        const width = this.aspect * height;
        const left = -0.5 * width;

        this.projectionMatrix.makePerspective(left, left + width, top, top - height, this.near, this.far);
        this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }

    private updateOrthographicProjectionMatrix(): void {
        const dx = this.aspect > 1 ? this.orthoSize : this.orthoSize * this.aspect;
        const dy = dx / this.aspect;

        this.projectionMatrix.makeOrthographic(-dx, dx, dy, -dy, this.near, this.far);
        this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }

    getProjectionCompensatingScale(distance: number): number {
        const res = Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
        return this.getViewWorldSize(distance) * 30 / res;
    }

    getViewWorldSize(distance: number): number {
        return WVCamera.getViewWorldSize(this, distance);
    }

    static getViewWorldSize(camera: WVCamera, distance: number): number {
        if (camera.isPerspectiveCamera) {
            return getPerspectiveViewWorldSize(camera.fov, distance);
        }
        else if (camera.isOrthographicCamera) {
            return camera.orthoSize;
        }
    }

    public getProjectionType(): ProjectionType {
        return this.projectionType;
    }

    public setProjectionType(projectionType: ProjectionType, focusPoint?: Vector3): void {
        if (!focusPoint) focusPoint = this._getViewFocusPoint();
        if (projectionType === ProjectionType.Perspective && this.isOrthographicCamera)
            this._switchToPerspective(focusPoint);
        else if (projectionType === ProjectionType.Ortho && this.isPerspectiveCamera)
            this._switchToOrthographic(focusPoint);
    }

    private _getViewFocusPoint(): Vector3 {
        const canvas = this._api.renderingManager.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        const point = this._api.picker.pickForNavigation(new Vector2(rect.x + rect.width / 2, rect.y + rect.height / 2));
        return point ? point : this._api.models.worldBoundingBox.value.getCenter(new Vector3());
    }

    private _switchToOrthographic(focusPoint: Vector3): void {
        let dist = focusPoint.distanceTo(this.position);
        if (dist === 0) dist = 1;
        const orthoSize = getPerspectiveViewWorldSize(this.fov, dist);
        this.projectionType = ProjectionType.Ortho;
        this.orthoSize = orthoSize;
        this.updateProjectionMatrix();
        this.callListeners();
    }

    private _switchToPerspective(focusPoint: Vector3): void {
        this.projectionType = ProjectionType.Perspective;
        this.updateProjectionMatrix();

        const dist = this.orthoSize / getPerspectiveViewWorldSize(this.fov, 1);
        this.position.sub(focusPoint).normalize().multiplyScalar(dist).add(focusPoint);
        this.callListeners();
    }

    async animate(position?: Vector3, quaternion?: Quaternion, animationTime: number = this._api.settingsDispatcher.settings.animationTime, easeFunc: (t: number) => number = easeInOutQuad): Promise<void> {
        if (animationTime === 0) {
            if (position) this.position.copy(position);
            if (quaternion) this.quaternion.copy(quaternion);
            this.callListeners();
        } else {
            if (position && quaternion)
                await Promise.all([this.animatePosition(position, animationTime, easeFunc), this.animateRotation(quaternion, animationTime, easeFunc)]);
            else if (position)
                await this.animatePosition(position, animationTime, easeFunc);
            else if (quaternion)
                this.animateRotation(quaternion, animationTime, easeFunc);
        }
    }

    private cameraMover: Subscription;
    private cameraMoverComplete: () => void;
    private cameraRotator: Subscription;
    private cameraRotatorComplete: () => void;

    animatePosition(position: Vector3, animationTime: number = this._api.settingsDispatcher.settings.animationTime, easeFunc: (t: number) => number = easeInOutQuad): Promise<void> {
        this.stopMoveAnimation();
        const startPosition = this.position.clone();
        const lastPosition = startPosition.clone();

        return new Promise((resolved, rejected) => {
            this.cameraMoverComplete = () => {
                this.callListeners();
                resolved();
            };
            this.cameraMover = singleTween(animationTime, easeFunc, 0, 1)
                .subscribe((t: number) => {
                        // stop animation if camera was moved by "external forces"
                        if (!this.position.equals(lastPosition)) {
                            this.stopMoveAnimation();
                            return;
                        }
                        this.position.lerpVectors(startPosition, position, t);
                        this.callListeners();
                        lastPosition.copy(this.position);
                    },
                    rejected,
                    this.cameraMoverComplete
                );
        });
    }

    animateRotation(quaternion: Quaternion, animationTime: number = this._api.settingsDispatcher.settings.animationTime, easeFunc: (t: number) => number = easeInOutQuad): Promise<void> {
        this.stopRotationAnimation();
        const start = this.quaternion.clone();
        const last = start.clone();

        return new Promise((resolved, rejected) => {
            this.cameraRotatorComplete = () => resolved();
            this.cameraRotator = singleTween(animationTime, easeFunc, 0, 1)
                .subscribe((t: number) => {
                        // stop animation if camera was rotated by "external forces"
                        if (!this.quaternion.equals(last)) {
                            this.stopRotationAnimation();
                            return;
                        }
                        Quaternion.slerp(start, quaternion, this.quaternion, t);
                        this.callListeners();
                        last.copy(this.quaternion);
                    },
                    rejected,
                    this.cameraRotatorComplete
                );
        });
    }

    private stopMoveAnimation(): void {
        if (this.cameraMover) {
            this.cameraMover.unsubscribe();
            this.cameraMover = null;
            this.cameraMoverComplete();
        }
    }

    private stopRotationAnimation(): void {
        if (this.cameraRotator) {
            this.cameraRotator.unsubscribe();
            this.cameraRotator = null;
            this.cameraRotatorComplete();
        }
    }

    public async fitToView(boundingbox: Box3, animationTime: number, preset?: ViewPreset, tightness: number = 0.65): Promise<void> {
        let dist = 10;
        let center = Vector3Const.zero;

        if (!boundingbox.isEmpty()) {
            const size = boundingbox.max.clone().sub(boundingbox.min);
            const length = size.length();
            dist = length / (tightness * 2) / getPerspectiveViewWorldSize(this.fov, 1);
            this.orthoSize = length;
            center = boundingbox.getCenter(new Vector3());
        }

        const firstLoad =
            this.position.x === 0 &&
            this.position.y === 0 &&
            this.position.z === 0;
        if (!preset && firstLoad) preset = ViewPreset.Axon;

        if (preset) {
            const position =
                preset === ViewPreset.Axon ? new Vector3(dist * 0.7, -dist * 0.7, dist * 0.3) :
                preset === ViewPreset.Top ? new Vector3(0, 0, dist) :
                preset === ViewPreset.Bottom ? new Vector3(0, 0, -dist) :
                preset === ViewPreset.Left ? new Vector3(dist, 0, 0) :
                preset === ViewPreset.Right ? new Vector3(-dist, 0, 0) :
                preset === ViewPreset.Front ? new Vector3(0, dist, 0) :
                preset === ViewPreset.Back ? new Vector3(0, -dist, 0) : null;
            const quaternion = preset === ViewPreset.Top ? new Quaternion() :
                preset === ViewPreset.Bottom ? new Quaternion().setFromEuler(new Euler(0, Math.PI, Math.PI)) :
                new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, Vector3Const.zero, this.up));
            await this.animate(position.add(center), quaternion,firstLoad ? 0 : animationTime);
        }
        else {
            const position = this.getWorldDirection(new Vector3()).multiplyScalar(-dist);
            await this.animatePosition(position.add(center), animationTime);
        }
    }

    rotateSpherical = (() => {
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

        return (rotationPoint: Vector3, offset: Vector3, sphericalDirection: Vector2) => {
            sphericalUp.set(sphericalDirection.x - PI_2, sphericalDirection.y);

            SphericalToDirection(sphericalDirection, forward);
            SphericalToDirection(sphericalUp, up);
            right.crossVectors(forward, up);

            scaled_forward.copy(forward).multiplyScalar(offset.y);
            scaled_right.copy(right).multiplyScalar(offset.x);
            scaled_up.copy(up).multiplyScalar(offset.z);

            this.position.copy(
                position
                    .copy(rotationPoint)
                    .sub(scaled_forward)
                    .sub(scaled_right)
                    .sub(scaled_up)
            );
            this.lookAt(lookAt.copy(this.position).add(forward));
        };
    })();

    private _frustum = new Frustum();
    private _matrix = new Matrix4();
    get frustum(): Frustum {
        // camera matrices are not updated in VR mode, so we need to use a special vr camera
        const cam = this._api.renderingManager.xr.toVRCamera(this);
        this.updateMatrixWorld(true);
        this._matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        this._frustum.setFromProjectionMatrix(this._matrix);
        return this._frustum;
    }

    fitNearAndFarPlanes = (() => {
        const point = new Vector3();
        return (aabb: Box3) => {
            const frustum = this.frustum;
            const farNormal = frustum.planes[4].normal;
            point.set(
                farNormal.x <= 0.0 ? aabb.max.x : aabb.min.x,
                farNormal.y <= 0.0 ? aabb.max.y : aabb.min.y,
                farNormal.z <= 0.0 ? aabb.max.z : aabb.min.z
            );
            const far = frustum.planes[4].distanceToPoint(point);
            this.far = this.far - far > 0 ? (this.far - far) * 1.05 : this.farPlaneDefault;

            const nearNormal = frustum.planes[5].normal;
            point.set(
                nearNormal.x <= 0.0 ? aabb.max.x : aabb.min.x,
                nearNormal.y <= 0.0 ? aabb.max.y : aabb.min.y,
                nearNormal.z <= 0.0 ? aabb.max.z : aabb.min.z
            );

            const near = frustum.planes[5].distanceToPoint(point);
            this.near = Math.max((near + this.near) * 0.95, this.nearMin);

            this.updateProjectionMatrix();
        };
    })();

    private listeners: Array<() => void> = [];

    callListeners(): void {
        this.listeners.forEach(l => l());
    }

    subscribe(listener: () => void): void {
        this.listeners.push(listener);
    }

    unsubscribe(listener: () => void): void {
        this.listeners.splice(this.listeners.indexOf(listener), 1);
    }
}
