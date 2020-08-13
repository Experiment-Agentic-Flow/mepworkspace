import { DirectionToSpherical, Vector3Const } from "../Helpers/Utils";
import {
    InputHandler,
    PointerInput,
    controlsReleased,
    isInteractive, allowPointerInput
} from "../InputHandler";
import { Vector3, Vector2, Box3 } from "three";
import * as interfaces from "../../interfaces";

import { BehaviorSubject, Observable, Subscription } from "rxjs";
import { filter, tap, switchMap, takeUntil, mergeMap } from "rxjs/operators";
import { CameraSubject } from "../CameraSubject";
import { MouseButton } from "../../interfaces";
import { SinglePointerTool } from "./SinglePointerTool";

export abstract class AbstractOrbit extends SinglePointerTool {
    protected EPS = 0.02;

    protected _camera: CameraSubject;
    private _dragHandle: Subscription;
    private dragBehavior: Observable<PointerInput>;
    private _offset = new Vector3();

    protected _originalPosition: Vector3;
    protected _originalDirection: Vector3;
    protected _originalUp: Vector3;
    protected _rotationPoint: Vector3;

    protected _startPoint: Vector2;

    abstract name: interfaces.ToolName;

    protected constructor(private inputs: InputHandler, camera: CameraSubject) {
        super();
        this.mouseButton = MouseButton.left;
        this.touchCount = 1;

        this._camera = camera;

        this.dragBehavior = inputs.pointerDown$.pipe(
            filter(e => allowPointerInput(e, this.mouseButton, this.touchCount)),
            mergeMap(e => this.pick(e)),
            filter(event => !isInteractive(event)),
            tap(event => this.downCallback(event)),
            switchMap(() =>
                inputs.pointerMove$.pipe(takeUntil(controlsReleased(inputs, this.mouseButton, this.touchCount).pipe(tap(e => this.upCallback(e)))))
            ),
            tap(event => this.moveCallback(event)),
        );
    }

    set enabled(enabled: boolean) {
        if (this._dragHandle) {
            this._dragHandle.unsubscribe();
            this._dragHandle = null;
        }
        if (!enabled) return;

        this._dragHandle = this.dragBehavior.subscribe();
    }

    get enabled(): boolean {
        return !!this._dragHandle;
    }

    protected async pick(event: PointerInput): Promise<PointerInput> {
        event.intersection = await this.inputs.picker.pickForNavigation(new Vector2(event.x, event.y));
        return event;
    }

    protected downCallback(event: PointerInput): PointerInput {
        this._startPoint = new Vector2(event.x, event.y);
        this.updateOriginalCamera();
        return event;
    }

    protected moveCallback(event: PointerInput): PointerInput {
        const delta = new Vector2(event.x, event.y).sub(this._startPoint);
        const sphericalDirection = DirectionToSpherical(
            this._originalDirection,
            this._originalUp
        );
        this.translateCamera(delta, sphericalDirection);
        this._camera.next(this._camera.value);
        return event;
    }

    protected abstract upCallback(event: PointerInput): PointerInput;

    protected translateCamera(delta: Vector2, sphericalDirection: Vector2): void {
        sphericalDirection.x = Math.max(this.EPS, Math.min(sphericalDirection.x + delta.y * 0.007, Math.PI - this.EPS));
        sphericalDirection.y -= delta.x * 0.003;
        this._camera.rotateSpherical(this._rotationPoint, this._offset, sphericalDirection);
    }

    updateOriginalCamera = (() => {
        this._originalUp = new Vector3();
        const right = new Vector3();

        return () => {
            this._originalDirection = this._camera.getWorldDirection(new Vector3());
            this._originalPosition = this._camera.position.clone();

            this._originalUp.copy(Vector3Const.forward);
            right.copy(Vector3Const.left);

            this._originalUp.applyQuaternion(this._camera.quaternion);
            right.applyQuaternion(this._camera.quaternion);

            const offset = new Vector3()
                .copy(this._rotationPoint)
                .sub(this._originalPosition);
            const direction = this._originalDirection;

            this._offset.set(offset.dot(right), offset.dot(direction), offset.dot(this._originalUp));
        };
    })();
}

export class Orbit extends AbstractOrbit {

    useWorldCenter: boolean = false;

    get name(): interfaces.ToolName {
        return "orbit";
    }

    constructor(inputs: InputHandler, camera: CameraSubject, private _worldBoundingBox: BehaviorSubject<Box3>) {
        super(inputs, camera);
        this.enabled = true;
    }


    protected async pick(event: PointerInput): Promise<PointerInput> {
        if (!this.useWorldCenter)
            await super.pick(event);
        return event;
    }

    public downCallback(event: PointerInput): PointerInput {
        if (!this.useWorldCenter && event.intersection && event.intersection.point) {
            this._rotationPoint = event.intersection.point;
        } else {
            this._rotationPoint = this._worldBoundingBox.value.getCenter(new Vector3());
        }
        super.downCallback(event);
        return event;
    }

    public upCallback(event: PointerInput): PointerInput {
        return event;
    }
}
