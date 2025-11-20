import { Api } from '@technology/web3d/dist/esnext/Api.js';
import { Observable, Subscription } from 'rxjs';
import { Quaternion, Vector3 } from 'three';
import { TrimbimModel } from '../Model/TrimbimModel.js';
import { AlignmentNavigationViewControl } from './AlignmentNavigationViewControl.js';
import { ScrollEvent } from '@technology/web3d/dist/esnext/InputHandler.js';
import { Fly, IIntersection, Orbit, Pan, Zoom } from '@technology/web3d';
import { AlignmentNavigationToolEvent } from './AlignmentNavigationToolEvent.js';
import { IMetaMaterial } from '../public-interfaces.js';
export declare enum AlignmentNavigationStatus {
    Inactive = "inactive",
    Picking = "picking",
    Navigating = "navigating"
}
export type AlignmentMarkerMovedEvent = CustomEvent<{
    position: Vector3;
    quaternion: Quaternion;
}>;
export type AlignmentNameChangedEvent = CustomEvent<{
    name: string;
}>;
export type AlignmentNavigationStatusChangedEvent = CustomEvent<{
    status: AlignmentNavigationStatus;
    verticalPanOnly: boolean;
    crossSectionEnabled: boolean;
}>;
export type AlignmentPickingErrorEvent = CustomEvent<{
    message: string;
}>;
interface CameraMovement {
    axis: 'x' | 'y' | 'z' | 'rot';
    sign: number;
}
interface ModelEntities {
    selectableEntityIds: number[];
    nonSelectableEntityIds: number[];
    selectableParentEntityIds: number[];
}
/**
 * The AlignmentNavigationTool is designed to be used as a standalone tool.
 * Using other tools like Fly, Pan, Orbit, or Zoom is not necessary and not advisable
 * as the controls will overlap and may cause conflicts.
 *
 * @extends AlignmentNavigationViewControl
 * @example
 * const viewer = new Web3DViewer();
 * viewer.tools.alignmentNavigation.enabled = true;
 */
export declare class AlignmentNavigationTool extends AlignmentNavigationViewControl {
    #private;
    protected _api: Api;
    private _subscribedToCursor3D;
    private _subscribedItselfToCursor3D;
    private _originalSubscriberSnapTypes;
    private _pointerMoveObservable;
    private _pointerMoveHandle;
    private _tapObservable;
    private _tapHandle;
    private static _alignmentEntityIdCache;
    private static _nonSelectableEntityIdsCache;
    private _forwardOnAlignment;
    private readonly _clipBoxPlanes;
    static get Name(): string;
    protected _model: TrimbimModel;
    protected _entityId: number;
    protected _alignmentName: string;
    protected _enabled: boolean;
    protected _navigationHandle: Subscription;
    protected keys: Map<string, CameraMovement>;
    protected _keyHandle: Subscription;
    protected _keyObservable: Observable<KeyboardEvent>;
    protected _mouseScrollObservable: Observable<ScrollEvent>;
    private _moveHandle;
    private _moveObservable;
    protected _dir: Vector3;
    acceleration: number;
    protected _acceleration: number;
    protected _maxSpeed: number;
    protected _minSpeed: number;
    protected _speed: number;
    protected _tools: {
        zoom: Zoom;
        orbit: Orbit;
        fly: Fly;
        pan: Pan;
    };
    get name(): string;
    protected _intersection: IIntersection | null;
    intersectionChangedCallback: ((intersection: IIntersection | null) => void) | null;
    onMove: () => void;
    constructor(_api: Api);
    get alignmentName(): string;
    get status(): AlignmentNavigationStatus;
    get currentAlignmentPoint(): Vector3;
    get currentAlignmentDirection(): Quaternion;
    set autoPilot(value: boolean);
    get autoPilot(): boolean;
    set autoPilotSpeed(speed: number);
    get autoPilotSpeed(): number;
    /** Distance from camera to the center marker */
    get zoom(): number;
    set zoom(distance: number);
    private _setPickingModeNavigationToolsEnabled;
    private enterNavigation;
    private _exitNavigation;
    exitNavigation(): void;
    _stopInputs(handles: string[]): void;
    _stopNavigationInputs(): void;
    _stopPickingInputs(): void;
    _exitTool(): void;
    private _clearCache;
    _startPickingInputs(): void;
    _startNavigationInputs(): void;
    set inputsEnabled(inputsEnabled: boolean);
    get inputsEnabled(): boolean;
    set enabled(enabled: boolean);
    private enterCrossSectionView;
    private exitCrossSectionView;
    get enabled(): boolean;
    set crossSectionEnabled(enabled: boolean);
    get crossSectionEnabled(): boolean;
    private createClipBoxPlanes;
    private updateClipBoxPlanes;
    private addClipBoxPlanes;
    private removeClipBoxPlanes;
    updateClipPlanes(): void;
    removeModel(modelId: string): void;
    private _setCurrentAlignment;
    private readonly handleIntersection;
    private _navigateAlongAlignment;
    previousTargetPosition: Vector3;
    previousSnapLine: IIntersection;
    navigateToPosition(targetPosition: Vector3, quaternion?: Quaternion): Promise<void>;
    private _navigateToSnapLine;
    /**
     * Snap back to alignment at the specified height. Look at the alignment direction.
     * @param {number} height - The height to snap to. Defaults to 0.
     */
    snapToAlignment(height?: number): void;
    snapAlongAlignment(): void;
    protected processKey(event: KeyboardEvent): void;
    protected refreshMove(delta: number): void;
    private initializeAlignmentMarker;
    private initializeCenterMarker;
    protected getModelEntities: (model: TrimbimModel) => Promise<ModelEntities>;
    protected getAlignmentEntityId: (model: TrimbimModel, clickedEntityId: number) => Promise<number>;
    setRunMaterial(model: TrimbimModel, sectionName: string, material: IMetaMaterial): Promise<void>;
    protected getAlignmentName: (model: TrimbimModel, entityId: number) => Promise<string>;
    protected getProperties(model: TrimbimModel | null): Promise<{
        entityId: number;
        group: string;
        name: string;
        value: string;
    }[]>;
    protected dispatch(event: AlignmentNavigationToolEvent): void;
}
export {};
