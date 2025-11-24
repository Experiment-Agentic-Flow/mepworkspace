import { Mesh, Quaternion, Vector2, Vector3 } from '@technology/web3d';
import { Api } from '@technology/web3d/dist/esnext/Api.js';
import { PointerInput } from '@technology/web3d/dist/esnext/InputHandler.js';
import { SinglePointerTool } from '@technology/web3d/dist/esnext/Tools/SinglePointerTool.js';
import { Observable, Subscription } from 'rxjs';
import { MeshLine } from '@technology/web3d/dist/esnext/CustomObjects/MeshLine.js';
export declare abstract class AlignmentNavigationViewControl extends SinglePointerTool {
    protected _api: Api;
    /** direction of the alignment at a given time */
    protected _currentAlignmentDirection: Quaternion;
    /** a point on an alignment that the tool/camera is using as a reference point */
    protected _currentAlignmentPoint: Vector3;
    protected _currentLineSegmentId: number;
    protected _centerMarker: Mesh;
    protected _alignmentMarker: MeshLine;
    protected _crossSectionEnabled: boolean;
    private _panSpeed;
    protected _panDragHandle: Subscription;
    protected _verticalPanDragHandle: Subscription;
    protected _panDragObservable: Observable<PointerInput>;
    protected _verticalPanDragObservable: Observable<PointerInput>;
    private _previousEvent;
    private EPS;
    private rotationSpeed;
    protected _orbitDragHandle: Subscription;
    protected _orbitDragObservable: Observable<PointerInput>;
    private _offset;
    private _originalPosition;
    private _originalDirection;
    private _originalUp;
    private _rotationPoint;
    private calculatingRotationPoint;
    private _startEvent;
    private _verticalPanOnly;
    private _viewDirectionBeforeOrbit;
    constructor(_api: Api);
    get enabled(): boolean;
    /** Is camera looking back on the alignment direction */
    protected get lookingBackwards(): boolean;
    set verticalPanOnly(value: boolean);
    get verticalPanOnly(): boolean;
    private set speed(value);
    private panDownCallback;
    private panMoveCallback;
    protected panUpCallback(event: PointerInput): PointerInput;
    protected orbitDownCallback(event: PointerInput): PointerInput;
    protected orbitMoveCallback(event: PointerInput): Promise<void>;
    protected orbitUpCallback(event: PointerInput): PointerInput;
    protected translateCamera(delta: Vector2, sphericalDirection: Vector2): void;
    protected updateOriginalCamera: () => void;
}
