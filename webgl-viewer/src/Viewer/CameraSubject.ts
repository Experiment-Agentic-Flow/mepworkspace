import {BehaviorSubject} from "rxjs";
import {
    Box3,
    Camera,
    Euler,
    Frustum,
    Matrix4,
    Object3D,
    OrthographicCamera,
    PerspectiveCamera,
    Quaternion,
    Vector2,
    Vector3,
    Layers
} from "three";
import {Api} from "./Api";
import {ProjectionType, ViewPreset} from "../interfaces";
import {EaseQuadOut, singleTween} from "./Animation";
import {Subscription} from "rxjs/internal/Subscription";
import {SphericalToDirection, Vector3Const} from "./Helpers/Utils";

export class CameraSubject extends BehaviorSubject<Camera> {
    isCamera = true;

    private _defaultWidestFov = 60;
    private readonly rig: Object3D;

    constructor(private _api: Api) {
        super(null);
        this.rig = new Object3D();
        this.rig.up = Vector3Const.up;
        this._api.scene.add(this.rig);
        this._addCameraToRig(new PerspectiveCamera(this._defaultWidestFov, 1, 0.2, 10000));
    }

    getViewWorldSize(distance: number): number {
        return CameraSubject.getViewWorldSize(this.value, distance);
    }

    static getViewWorldSize(camera: Camera, distance: number): number {
        if (camera instanceof PerspectiveCamera) {
            return CameraSubject.getPerspectiveViewWorldSize(camera.fov, distance);
        }
        else if (camera instanceof OrthographicCamera) {
            return camera.top;
        }
    }

    static getPerspectiveViewWorldSize(fov: number, distance: number): number {
        return Math.tan(fov * Math.PI / 360) * distance;
    }

    public getProjectionType(): ProjectionType {
        return this.value instanceof PerspectiveCamera ? ProjectionType.Perspective : ProjectionType.Ortho;
    }

    public async setProjectionType(projectionType: ProjectionType, focusPoint?: Vector3): Promise<void> {
        if (!focusPoint) focusPoint = await this._getViewFocusPoint();
        if (projectionType === "perspective" && this.value instanceof OrthographicCamera)
            this._switchToPerspective(focusPoint);
        else if (projectionType === "ortho" && this.value instanceof PerspectiveCamera)
            this._switchToOrthographic(focusPoint);
    }

    private _switchToOrthographic(focusPoint: Vector3): void {
        let dist = focusPoint.distanceTo(this.position);
        if (dist === 0) dist = 1;
        const prevCam = this.value as PerspectiveCamera;
        const orthoSize = CameraSubject.getPerspectiveViewWorldSize(prevCam.fov, dist);
        const aspect = prevCam.aspect;
        const cam = new OrthographicCamera(-orthoSize * aspect, orthoSize * aspect, orthoSize, -orthoSize, prevCam.near, prevCam.far);
        this._addCameraToRig(cam);
    }

    private _switchToPerspective(focusPoint: Vector3): void {
        const prevCam = this.value as OrthographicCamera;
        const cam = new PerspectiveCamera(
            this.aspect > 1 ? this.toVerticalFov(this._defaultWidestFov, this.aspect) : this._defaultWidestFov,
            this.aspect,
            prevCam.near, prevCam.far
        );
        const dist = prevCam.top / CameraSubject.getPerspectiveViewWorldSize(cam.fov, 1);
        this.position.sub(focusPoint).normalize().multiplyScalar(dist).add(focusPoint);
        this._addCameraToRig(cam);
    }

    get verticalFov(): number {
        return this.value instanceof PerspectiveCamera ? this.value.fov : undefined;
    }

    set verticalFov(value: number) {
        if (this.value instanceof PerspectiveCamera) {
            this.value.fov = value;
            this.next(this.value);
        }
    }

    get widestFov(): number {
        return this.value instanceof PerspectiveCamera ?
            this.value.aspect > 1 ? this.toHorizontalFov(this.verticalFov, this.value.aspect) : this.verticalFov :
            undefined;
    }

    set widestFov(value: number) {
        if (this.value instanceof PerspectiveCamera) {
            this.verticalFov = this.value.aspect > 1 ? this.toVerticalFov(value, this.value.aspect) : value;
        }
    }

    get aspect(): number {
        return this.value instanceof PerspectiveCamera ? this.value.aspect :
            this.value instanceof OrthographicCamera ? this.value.right / this.value.top :
            undefined;
    }

    private toHorizontalFov(verticalFov: number, aspect: number): number {
        const vFovRad = verticalFov * Math.PI / 180;
        const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
        return hFovRad * 180 / Math.PI;
    }

    private toVerticalFov(horizontalFov: number, aspect: number): number {
        const hFovRad = horizontalFov * Math.PI / 180;
        const vFovRad = 2 * Math.atan(Math.tan(hFovRad / 2) / aspect);
        return vFovRad * 180 / Math.PI;
    }

    get orthoSize(): number {
        return this.value instanceof OrthographicCamera ? this.value.top : undefined;
    }

    set orthoSize(value: number) {
        if (this.value instanceof OrthographicCamera) {
            this.value.left = -value * this.aspect;
            this.value.right = value * this.aspect;
            this.value.top = value;
            this.value.bottom = -value;
            this.next(this.value);
        }
    }

    private _addCameraToRig(cam: Camera): void {
        // Dont ask... https://github.com/mrdoob/three.js/issues/737
        const rig2 = new Object3D();
        rig2.up = Vector3Const.up;
        rig2.rotateY(Math.PI);
        rig2.add(cam);

        this.rig.remove(this.rig.children[0]);
        this.rig.add(rig2);
        this.next(cam);
    }

    private async _getViewFocusPoint(): Promise<Vector3> {
        const canvas = this._api.renderingManager.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        const intersection = await this._api.picker.pickForNavigation(new Vector2(rect.x + rect.width / 2, rect.y + rect.height / 2));
        return intersection ? intersection.point : this._api.models.worldBoundingBox.value.getCenter(new Vector3());
    }

    animate(position: Vector3, quaternion: Quaternion, animationTime: number = 1000): Promise<[void, void]> {
        if (animationTime === 0) {
            this.position.copy(position);
            this.quaternion.copy(quaternion);
            this.next(this.value);
        } else {
            return Promise.all([this.animatePosition(position, animationTime), this.animateRotation(quaternion, animationTime)]);
        }
    }

    private cameraMover: Subscription;
    private cameraMoverComplete: () => void;
    private cameraRotator: Subscription;
    private cameraRotatorComplete: () => void;

    animatePosition(position: Vector3, animationTime: number): Promise<void> {
        this.stopMoveAnimation();
        const startPosition = this.position.clone();
        const lastPosition = startPosition.clone();

        return new Promise((resolved, rejected) => {
            this.cameraMoverComplete = () => {
                this.next(this.value);
                resolved();
            };
            this.cameraMover = singleTween(animationTime, EaseQuadOut, 0, 1)
                .subscribe((t: number) => {
                    // stop animation if camera was moved by "external forces"
                    if (!this.position.equals(lastPosition)) {
                        this.stopMoveAnimation();
                        return;
                    }
                    this.position.lerpVectors(startPosition, position, t);
                    this.next(this.value);
                    lastPosition.copy(this.position);
                },
                rejected,
                this.cameraMoverComplete
            );
        });
    }

    animateRotation(quaternion: Quaternion, animationTime: number): Promise<void> {
        this.stopRotationAnimation();
        const start = this.quaternion.clone();
        const last = start.clone();

        return new Promise((resolved, rejected) => {
            this.cameraRotatorComplete = () => resolved();
            this.cameraRotator = singleTween(animationTime, EaseQuadOut, 0, 1)
                .subscribe((t: number) => {
                    // stop animation if camera was rotated by "external forces"
                    if (!this.quaternion.equals(last)) {
                        this.stopRotationAnimation();
                        return;
                    }
                    Quaternion.slerp(start, quaternion, this.quaternion, t);
                    this.next(this.value);
                    last.copy(this.quaternion);
                },
                rejected,
                this.cameraRotatorComplete
            );
        });
    }

    stopMoveAnimation(): void {
        if (this.cameraMover) {
            this.cameraMover.unsubscribe();
            this.cameraMover = null;
            this.cameraMoverComplete();
        }
    }

    stopRotationAnimation(): void {
        if (this.cameraRotator) {
            this.cameraRotator.unsubscribe();
            this.cameraRotator = null;
            this.cameraRotatorComplete();
        }
    }

    public async fitToView(boundingbox: Box3, animationTime: number, preset?: ViewPreset): Promise<void> {
        let dist = 10;
        let center = Vector3Const.zero;

        if (!boundingbox.isEmpty())
        {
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

        const firstLoad =
            this.position.x === 0 &&
            this.position.y === 0 &&
            this.position.z === 0;
        if (!preset && firstLoad) preset = ViewPreset.Axon;

        if (preset) {
            const position =
                preset === ViewPreset.Axon ? new Vector3(dist * 0.7, -dist * 0.7, dist * 0.25) :
                preset === ViewPreset.Top ? new Vector3(0, 0, dist) :
                preset === ViewPreset.Bottom ? new Vector3(0, 0, -dist) :
                preset === ViewPreset.Left ? new Vector3(dist, 0, 0) :
                preset === ViewPreset.Right ? new Vector3(-dist, 0, 0) :
                preset === ViewPreset.Front ? new Vector3(0, dist, 0) :
                preset === ViewPreset.Back ? new Vector3(0, -dist, 0) : null;
            const quaternion = preset === ViewPreset.Top ? new Quaternion().setFromEuler(new Euler(0, Math.PI, 0)) :
                preset === ViewPreset.Bottom ? new Quaternion() :
                new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(Vector3Const.zero, position, this._api.camera.up));
            await this.animate(position.add(center), quaternion, firstLoad ? 0 : animationTime);
        }
        else {
            const position = this.getWorldDirection(new Vector3()).multiplyScalar(-dist);
            await this.animatePosition(position.add(center), animationTime);
        }
    }

    getWorldDirection(target: Vector3): Vector3 {
        return this.rig.getWorldDirection(target);
    }

    updateMatrixWorld(force: boolean): void {
        this.rig.updateMatrixWorld(force);
    }

    applyMatrix(matrix: Matrix4): void {
        this.rig.applyMatrix(matrix);
    }

    lookAt(vector: Vector3 | number, y?: number, z?: number): void {
        this.rig.lookAt(vector, y, z);
    }

    getWorldPosition(target: Vector3): Vector3 {
        return this.rig.getWorldPosition(target);
    }

    getWorldQuaternion(target: Quaternion): Quaternion {
        return this.rig.getWorldQuaternion(target);
    }

    updateProjectionMatrix(): void {
        const c = this.value as PerspectiveCamera | OrthographicCamera;
        c.updateProjectionMatrix();
    }

    get position(): Vector3 {
        return this.rig.position;
    }

    get up(): Vector3 {
        return this.rig.up;
    }

    set up(v: Vector3) {
        this.rig.up = v;
    }

    get quaternion(): Quaternion {
        return this.rig.quaternion;
    }

    get rotation(): Euler {
        return this.rig.rotation;
    }

    get matrixWorld(): Matrix4 {
        return this.rig.matrixWorld;
    }

    get layers(): Layers {
        return this.value.layers;
    }

    get matrixWorldInverse(): Matrix4 {
        return this.value.matrixWorldInverse;
    }

    get projectionMatrix(): Matrix4 {
        return this.value.projectionMatrix;
    }

    get near(): number {
        if (this.value instanceof PerspectiveCamera)
            return this.value.near;
    }

    get far(): number {
        if (this.value instanceof PerspectiveCamera)
            return this.value.far;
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
export function getScale(targetPos: Vector3, camera: Camera): number {
    const distance = camera.getWorldPosition(tmp).distanceTo(targetPos);
    const projFactor = (798 / CameraSubject.getViewWorldSize(camera, distance)) / 2;
    return 15 / projFactor;
}
