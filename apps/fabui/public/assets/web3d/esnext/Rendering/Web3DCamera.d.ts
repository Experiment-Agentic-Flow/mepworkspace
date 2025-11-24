import { Box3, Camera, Frustum, Quaternion, Vector2, Vector3 } from "three";
import { ProjectionType, ViewPreset } from "../common.js";
import { Api } from "../Api.js";
export declare class Web3DCamera extends Camera {
    #private;
    private _api;
    projectionType: ProjectionType;
    nearMin: number;
    near: number;
    far: number;
    aspect: number;
    fov: number;
    orthoSize: number;
    private fitToViewMaxAspect;
    get zoom(): number;
    set zoom(v: number);
    get isPerspectiveCamera(): boolean;
    get isOrthographicCamera(): boolean;
    constructor(_api: Api);
    updateProjectionMatrix(): void;
    private updatePerspectiveProjectionMatrix;
    private updateOrthographicProjectionMatrix;
    getProjectionCompensatingScale(distance: number): number;
    getViewWorldSize(cameraDistance: number): number;
    static getViewWorldSize(camera: Web3DCamera, cameraDistance: number): number;
    getProjectionType(): ProjectionType;
    setProjectionType(projectionType: ProjectionType, focusPoint?: Vector3): Promise<void>;
    private _getViewFocusPoint;
    private _switchToOrthographic;
    private _switchToPerspective;
    animate(position?: Vector3, quaternion?: Quaternion, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    animateOrbit(position: Vector3, center: Vector3, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    private cameraMover;
    private cameraMoverComplete;
    private cameraRotator;
    private cameraRotatorComplete;
    private cameraOrthoZoomer;
    private cameraOrthoZoomerComplete;
    animatePosition(position: Vector3, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    /**
     * Slerps quaternion qi from q1 to q2 based on t, and performs the same rotation on the vector r1. The rotated
     * vector is stored into ri.
     */
    static slerpQuaternionsWithPosition: (q1: Quaternion, q2: Quaternion, r1: Vector3, t: number, qi: Quaternion, ri: Vector3) => void;
    animateOrbitCombined(position: Vector3, center: Vector3, quaternion: Quaternion, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    animateRotation(quaternion: Quaternion, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    animateOrthoSize(size: number, animationTime?: number, easeFunc?: (t: number) => number): Promise<void>;
    private stopMoveAnimation;
    private stopRotationAnimation;
    private stopOrthoZoomAnimation;
    isInitial(): boolean;
    fitToView(boundingbox: Box3, animationTime: number, preset?: ViewPreset, tightness?: number): Promise<void>;
    rotateSpherical: (rotationPoint: Vector3, offset: Vector3, sphericalDirection: Vector2) => void;
    private _frustum;
    private _matrix;
    get frustum(): Frustum;
    get fovXR(): number;
    fitNearAndFarPlanes: (aabb: Box3) => void;
    getApproxPixelSize: (size: number, distance: number) => number;
    private listeners;
    callListeners(): void;
    subscribe(listener: () => void): void;
    unsubscribe(listener: () => void): void;
}
