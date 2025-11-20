import { Api } from "../Api.js";
import { Vector2 } from "three";
import { Fly } from "./Fly.js";
export declare class FPSNavigation extends Fly {
    private api;
    collisionEnabled: boolean;
    multiJumpEnabled: boolean;
    teleportEnabled: boolean;
    crosshairEnabled: boolean;
    autoGhostEnabled: boolean;
    preventInfiniteFalling: boolean;
    readonly joystickInput: Vector2;
    crosshairSize: number;
    mouseSensitivity: number;
    keyRotationSensitivity: number;
    scrollMoveSpeed: number;
    doubleTouchDragSpeed: number;
    autoGhostThresholdCoefficient: number;
    autoGhostActivationDelay: number;
    eyeHeight: number;
    bodyHeight: number;
    bodyWidth: number;
    walkingSpeed: number;
    runningSpeed: number;
    jumpSpeed: number;
    elevatorSpeed: number;
    thresholdSpeed: number;
    g: number;
    private readonly initialized;
    private _enabled;
    private mouseCoords;
    private activeControls;
    private mouseFrameDelta;
    private velocity;
    private _previousMovementSpeed;
    private previousMovementSpeedSmooth;
    private autoGhostStart;
    private autoGhostActive;
    private hasGroundContact;
    private jumpRequested;
    private isOverVoid;
    private ghostModeActive;
    private frameListeners;
    private crosshair;
    private doubleTouchDragObservable;
    private doubleTouchDragHandle;
    private doubleTouchDragCoords;
    private collisionId;
    private collisionPending;
    private pendingDisplacement;
    /**
     * Disables the cross-origin isolation requirement. Not recommended, as it slows down navigation for a lot of
     * complex models.
     * @deprecated This flag should not be used and will be removed.
     */
    allowAsyncCollisions: boolean;
    debug: boolean;
    constructor(api: Api);
    static get Name(): string;
    get name(): string;
    get enabled(): boolean;
    set enabled(enabled: boolean);
    private get previousMovementSpeed();
    private set previousMovementSpeed(value);
    lock(): void;
    addFrameListener(f: (delta: number) => void): void;
    isFallingTooFar(): boolean;
    centerVerticalRotation: () => void;
    private onLockChange;
    private onMouseMove;
    private getMouseFrameDelta;
    move(delta: number): Promise<void>;
    processKey(event: KeyboardEvent): void;
    /**
     * Capture key repeats. Repeat events are not captured by the parent class' key event handler, so they pass through
     * and cause browser default behaviour such as scrolling down the page when space bar or arrow keys are held down.
     */
    private captureKeyRepeats;
    private isGhost;
    private getLookingDirection;
    private getGroundLookingDirection;
    private getNavigationVector;
    private getKeyRotationAngle;
    private updateRotation;
    private updateMovement;
    private forEachCollideableModel;
    private pollCollision;
    private updateVelocity;
    private updatePosition;
    private checkInfiniteFalling;
    private queryIsOverVoid;
    private shouldJump;
    private pan;
    private onScroll;
    private onDoubleTouchDown;
    private onDoubleTouchMove;
    private teleport;
    private getBodyDimensions;
    private detectAutoGhost;
    private initializeCrosshair;
}
