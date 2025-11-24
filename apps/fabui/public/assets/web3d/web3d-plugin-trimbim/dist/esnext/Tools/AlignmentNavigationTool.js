import { Vector3Const } from '@technology/web3d/dist/esnext/Helpers/common-utils.js';
import { animationFrameScheduler, debounceTime, filter, merge, mergeMap, pairwise, tap } from 'rxjs';
import { Matrix4, Mesh, MeshBasicMaterial, Plane, Quaternion, Ray, SphereGeometry, Vector3 } from 'three';
import { TrimbimModel } from '../Model/TrimbimModel.js';
import { AlignmentNavigationViewControl } from './AlignmentNavigationViewControl.js';
import { msElapsed } from '@technology/web3d/dist/esnext/Animation.js';
import { Key } from 'ts-key-enum';
import { MeshLineGeometry } from '@technology/web3d/dist/esnext/CustomObjects/MeshLineGeometry.js';
import { MeshLine } from '@technology/web3d/dist/esnext/CustomObjects/MeshLine.js';
import { addIntersection } from '@technology/web3d/dist/esnext/InputHandler.js';
import { Web3DLineMaterial } from '@technology/web3d/dist/esnext/Rendering/Web3DLineMaterial.js';
import { Fly, Orbit, Pan, Zoom } from '@technology/web3d';
import { makeScreenStaticSize } from '@technology/web3d/dist/esnext/Helpers/utils.js';
import { AlignmentNavigationToolEvent } from './AlignmentNavigationToolEvent.js';
import { GeometryType } from '../TrimBim_generated/index.js';
import { flatten } from 'lodash';
const SUPPORTED_GEOMETRY_TYPES = [
    GeometryType.AlignmentCurve,
    GeometryType.GraphicsContainer
];
const GEDO_DEFAULT_CROSS_SECTION_DEPTH = 0.3;
const SNAPPING_FORWARD_DISTANCE = 10;
const SNAPPING_HEIGHT_ABOVE_ALIGNMENT = 4;
export var AlignmentNavigationStatus;
(function (AlignmentNavigationStatus) {
    AlignmentNavigationStatus["Inactive"] = "inactive";
    AlignmentNavigationStatus["Picking"] = "picking";
    AlignmentNavigationStatus["Navigating"] = "navigating";
})(AlignmentNavigationStatus || (AlignmentNavigationStatus = {}));
const GeometryTypeNames = {
    [GeometryType.None]: 'None',
    [GeometryType.BRep]: 'BRep',
    [GeometryType.TriangleMesh]: 'TriangleMesh',
    [GeometryType.TriangleMesh8]: 'TriangleMesh8',
    [GeometryType.SweptDiskSolid]: 'SweptDiskSolid',
    [GeometryType.GraphicsContainer]: 'GraphicsContainer',
    [GeometryType.BRepWithUV]: 'BRepWithUV',
    [GeometryType.BRepWithNormals]: 'BRepWithNormals',
    [GeometryType.AlignmentCurve]: 'AlignmentCurve',
    [GeometryType.GridLineContainer]: 'GridLineContainer',
    [GeometryType.TexturedTriangleMesh]: 'TexturedTriangleMesh',
    [GeometryType.TexturedTriangleMesh8]: 'TexturedTriangleMesh8',
    [GeometryType.CoordinateGeometryPoint]: 'CoordinateGeometryPoint',
    [GeometryType.BillboardText]: 'BillboardText',
    [GeometryType.Billboard]: 'Billboard',
    [GeometryType.TexturedBillboard]: 'TexturedBillboard',
    [GeometryType.Bolt]: 'Bolt',
};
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
export class AlignmentNavigationTool extends AlignmentNavigationViewControl {
    _api;
    _subscribedToCursor3D = false;
    _subscribedItselfToCursor3D = false;
    _originalSubscriberSnapTypes = [];
    _pointerMoveObservable;
    _pointerMoveHandle;
    _tapObservable;
    _tapHandle;
    // todo: if this is static, then it should handle race conditions to avoid redundant computations maybe ?
    static _alignmentEntityIdCache = new Map();
    static _nonSelectableEntityIdsCache = new Map();
    #autoPilotInterval = undefined;
    _forwardOnAlignment = new Vector3();
    #autoPilotSpeed = 1;
    _clipBoxPlanes = [];
    static get Name() {
        return 'alignmentNavigation';
    }
    _model;
    _entityId;
    _alignmentName = '';
    _enabled = false;
    _navigationHandle;
    // Keyboard
    keys;
    _keyHandle;
    _keyObservable;
    _mouseScrollObservable;
    _moveHandle;
    _moveObservable;
    _dir = new Vector3();
    acceleration = 0.000005;
    _acceleration = this.acceleration;
    _maxSpeed = 0;
    _minSpeed = 0.002;
    _speed = this._minSpeed;
    _tools;
    get name() {
        return AlignmentNavigationTool.Name;
    }
    _intersection = null;
    intersectionChangedCallback = null;
    onMove = () => {
        if (this._api.cursor.intersection?.point) {
            this._intersection = this._api.cursor.intersection;
            (async () => {
                if (this._api.cursor.intersection?.model && this._api.cursor.intersection.model instanceof TrimbimModel) {
                    const entityId = await this.getAlignmentEntityId(this._api.cursor.intersection?.model, this._api.cursor.intersection?.id || 0);
                    const alignmentName = (await this.getAlignmentName(this._api.cursor.intersection?.model, entityId)) || this._api.cursor.intersection.model.modelId;
                    const formatter = (text, snapType) => {
                        if (snapType === 1 /* SnapType.LINE */) {
                            return alignmentName;
                        }
                        return "";
                    };
                    this._api.cursor.tooltipFormatter = formatter; // tool-level formatter in cursor tooltip
                }
            })().catch((error) => { });
            if (this.intersectionChangedCallback) {
                try {
                    this.intersectionChangedCallback(this._intersection);
                }
                catch (error) {
                    console.debug('Error in intersectionChangedCallback:', error);
                }
            }
        }
    };
    constructor(_api) {
        super(_api);
        this._api = _api;
        this.createClipBoxPlanes();
        this._tools = {
            orbit: new Orbit(this._api),
            fly: new Fly(this._api.inputHandler, this._api.camera),
            pan: new Pan(this._api),
            zoom: new Zoom(this._api),
        };
        this._setPickingModeNavigationToolsEnabled(false);
        // Keyboard
        this.keys = new Map([
            [Key.ArrowUp, { axis: 'y', sign: 1 }],
            [Key.ArrowDown, { axis: 'y', sign: -1 }],
            [Key.ArrowLeft, { axis: 'x', sign: -1 }],
            [Key.ArrowRight, { axis: 'x', sign: 1 }],
        ]);
        this._keyObservable = merge(_api.inputHandler.keyDown$, _api.inputHandler.keyUp$).pipe(tap((e) => this.processKey(e)));
        this._pointerMoveObservable = _api.inputHandler.pointerMove$.pipe(tap((e) => {
            if (!this._subscribedToCursor3D &&
                this.enabled &&
                e.originalEvent instanceof MouseEvent &&
                (e.originalEvent.ctrlKey || e.originalEvent.metaKey)) {
                this._subscribedToCursor3D = true;
                this._api.eventDispatcher.dragStart(this); // disable conflicting tools (with left mouse click in our case)
                this._setPickingModeNavigationToolsEnabled(false);
                this._originalSubscriberSnapTypes = [...this._api.cursor.snapTypes];
                if (!this._api.cursor.isSubscribed()) {
                    // calling subscribe is mandatory for the cursor to be calculated and displayed. The callback is optional
                    // Could temporarily have our callback and set the previous callback when done with picking
                    this._api.cursor.subscribe(this.onMove);
                    this._api.cursor.snapTypes = [1 /* SnapType.LINE */];
                    this._subscribedItselfToCursor3D = true;
                }
                else {
                    if (!this._api.cursor.snapTypes.includes(1 /* SnapType.LINE */)) {
                        this._api.cursor.snapTypes.push(1 /* SnapType.LINE */);
                    }
                    this._subscribedItselfToCursor3D = false;
                }
                (async () => await Promise.all(this._api.models.getModels(TrimbimModel).map(async (model) => {
                    const { selectableEntityIds, nonSelectableEntityIds, selectableParentEntityIds } = await this.getModelEntities(model);
                    if (selectableEntityIds.length > 0) {
                        await model.setPickPriority(selectableEntityIds, 1 /* TrimbimPickPriority.HIGH */);
                    }
                    if (selectableParentEntityIds.length > 0) {
                        await model.setPickPriority(selectableParentEntityIds, 0 /* TrimbimPickPriority.NORMAL */);
                    }
                    if (nonSelectableEntityIds.length > 0) {
                        await model.setPickPriority(nonSelectableEntityIds, 2 /* TrimbimPickPriority.NO_PICK */);
                    }
                })))();
            }
            else if (this._subscribedToCursor3D && e.originalEvent instanceof MouseEvent && !(e.originalEvent.ctrlKey || e.originalEvent.metaKey)) {
                this._subscribedToCursor3D = false;
                if (this._subscribedItselfToCursor3D) {
                    this._api.cursor.unsubscribe();
                }
                this._api.eventDispatcher.dragEnd(this); // re-enable previously enabled tools
                if (this.status === AlignmentNavigationStatus.Picking) {
                    this._setPickingModeNavigationToolsEnabled(true);
                }
                this._api.cursor.snapTypes = [...this._originalSubscriberSnapTypes];
                (async () => await Promise.all(this._api.models.getModels(TrimbimModel).map(async (model) => {
                    const { nonSelectableEntityIds, selectableEntityIds, selectableParentEntityIds } = await this.getModelEntities(model);
                    if (selectableEntityIds.length > 0) {
                        await model.undo();
                    }
                    if (selectableParentEntityIds.length > 0) {
                        await model.undo();
                    }
                    if (nonSelectableEntityIds.length > 0) {
                        await model.undo();
                    }
                })))();
            }
        }));
        this._tapObservable = this._api.inputHandler.createTapObservable({ button: 0 /* MouseButton.left */, touchCount: 1 }).pipe(filter(this.#ctrlKeyEventListenerCallback), mergeMap(addIntersection(this._api.inputHandler.picker)), tap((e) => this.handleIntersection(e.intersection)));
        this._mouseScrollObservable = _api.inputHandler.zoom$.pipe(tap((scrollEvent) => {
            // Zoom
            if (scrollEvent.originalEvent.ctrlKey || scrollEvent.originalEvent.metaKey) {
                this._api.camera.lookAt(this._centerMarker.position);
                const speed = Math.max(10, this.zoom) * -scrollEvent.speed * 0.05;
                // Prevent 1st person view
                if (Math.round(this.zoom) === 1 && scrollEvent.speed < 0) {
                    this.zoom = 1;
                    return;
                }
                if (this._crossSectionEnabled) {
                    this._api.camera.lookAt(this._centerMarker.position);
                    const deltaZoom = scrollEvent.speed * 0.1;
                    const newOrthoSize = Math.max(this._api.camera.orthoSize * (1 + deltaZoom), 0.1);
                    const camOffset = this._api.camera.position.clone().sub(this._centerMarker.position);
                    const newOffset = camOffset.multiplyScalar(1 + deltaZoom);
                    this._api.camera.position.copy(this._centerMarker.position.clone().add(newOffset));
                    this._api.camera.orthoSize = newOrthoSize;
                    this._api.camera.callListeners();
                }
                else if (this._api.camera.isPerspectiveCamera) {
                    this._api.camera.position.add(this._api.camera.getWorldDirection(new Vector3()).multiplyScalar(speed));
                    this._api.camera.callListeners();
                }
            }
            else {
                this._navigateAlongAlignment(this.lookingBackwards ? -scrollEvent.speed : scrollEvent.speed);
            }
            return scrollEvent;
        }), debounceTime(200));
        this._moveObservable = msElapsed(animationFrameScheduler).pipe(pairwise(), tap((t) => this.refreshMove(t[1] - t[0])));
        // initialize alignment marker (up tack) and center marker (red sphere)
        this.initializeAlignmentMarker();
        this.initializeCenterMarker();
        makeScreenStaticSize(this._centerMarker, this._api);
        this._centerMarker.renderOrder = 1;
    }
    #ctrlKeyEventListenerCallback = (e) => {
        return e.originalEvent.ctrlKey || e.originalEvent.metaKey;
    };
    get alignmentName() {
        return this._alignmentName;
    }
    get status() {
        if (this._alignmentName === '') {
            return this.enabled ? AlignmentNavigationStatus.Picking : AlignmentNavigationStatus.Inactive;
        }
        else {
            return AlignmentNavigationStatus.Navigating;
        }
    }
    get currentAlignmentPoint() {
        return this._currentAlignmentPoint;
    }
    get currentAlignmentDirection() {
        return this._currentAlignmentDirection;
    }
    set autoPilot(value) {
        // If autopilot is enabled, start moving along the alignment every 10ms.
        if (value && !this.#autoPilotInterval) {
            this.#autoPilotInterval = setInterval(() => this._navigateAlongAlignment(this.#autoPilotSpeed * (this.lookingBackwards ? 1 : -1)), 50);
        }
        else if (!value && this.#autoPilotInterval) {
            clearInterval(this.#autoPilotInterval);
            this.#autoPilotInterval = undefined;
        }
    }
    get autoPilot() {
        return !!this.#autoPilotInterval;
    }
    set autoPilotSpeed(speed) {
        if (speed > 0 && speed <= 200) {
            this.#autoPilotSpeed = speed / 100;
        }
    }
    get autoPilotSpeed() {
        return this.#autoPilotSpeed * 100;
    }
    /** Distance from camera to the center marker */
    get zoom() {
        return this._api.camera.position.distanceTo(this._centerMarker.position);
    }
    set zoom(distance) {
        if (distance === 0)
            return;
        this._api.camera.position.copy(this._centerMarker.position.clone().add(this._api.camera.getWorldDirection(new Vector3()).multiplyScalar(-distance)));
        this._api.camera.callListeners();
    }
    _setPickingModeNavigationToolsEnabled(enabled) {
        this._tools.fly.enabled = enabled;
        this._tools.orbit.enabled = enabled;
        this._tools.pan.enabled = enabled;
        this._tools.zoom.enabled = enabled;
    }
    enterNavigation() {
        // Picking first alignment, start alignment navigation
        this._setPickingModeNavigationToolsEnabled(false);
        this._startNavigationInputs();
        this._api.scene.add(this._alignmentMarker);
        this._api.scene.add(this._centerMarker);
    }
    _exitNavigation() {
        if (this.enabled) {
            if (this._crossSectionEnabled) {
                this.exitCrossSectionView().then(() => {
                    this._api.camera.callListeners();
                });
            }
            this._stopNavigationInputs();
            this._setPickingModeNavigationToolsEnabled(true);
            this._alignmentMarker?.removeFromParent();
            this._centerMarker?.removeFromParent();
            this._model = undefined;
            this.autoPilot = false;
            this._api.renderingManager.redraw();
            this._alignmentName = '';
            this.dispatch(AlignmentNavigationToolEvent.AlignmentNameChanged);
        }
    }
    exitNavigation() {
        if (this.enabled) {
            this._exitNavigation();
            this.dispatch(AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
        }
    }
    _stopInputs(handles) {
        handles.forEach((handle) => {
            if (this[handle]) {
                this[handle].unsubscribe();
                this[handle] = undefined;
            }
        });
    }
    _stopNavigationInputs() {
        this._stopInputs([
            '_navigationHandle',
            '_verticalPanDragHandle',
            '_panDragHandle',
            '_orbitDragHandle',
            '_keyHandle',
            '_moveHandle',
        ]);
    }
    _stopPickingInputs() {
        this._stopInputs([
            '_pointerMoveHandle',
            '_tapHandle',
        ]);
    }
    _exitTool() {
        this._stopPickingInputs();
        this._exitNavigation();
        this._setPickingModeNavigationToolsEnabled(false);
        this._clearCache();
    }
    _clearCache() {
        AlignmentNavigationTool._alignmentEntityIdCache.clear();
        AlignmentNavigationTool._nonSelectableEntityIdsCache.clear();
    }
    _startPickingInputs() {
        this._pointerMoveHandle = this._pointerMoveObservable.subscribe();
        this._tapHandle = this._tapObservable.subscribe();
    }
    _startNavigationInputs() {
        this._navigationHandle = this._mouseScrollObservable.subscribe();
        this._verticalPanDragHandle = this._verticalPanDragObservable.subscribe();
        this._panDragHandle = this._panDragObservable.subscribe();
        this._orbitDragHandle = this._orbitDragObservable.subscribe();
        this._keyHandle = this._keyObservable.subscribe();
        this._moveHandle = this._moveObservable.subscribe();
    }
    set inputsEnabled(inputsEnabled) {
        if (this.inputsEnabled === inputsEnabled)
            return;
        if (inputsEnabled) {
            this._startPickingInputs();
            if (this._alignmentName !== '') {
                this._startNavigationInputs();
            }
            else {
                this._setPickingModeNavigationToolsEnabled(true);
            }
        }
        else {
            this._stopPickingInputs();
            if (this._alignmentName !== '') {
                this._stopNavigationInputs();
            }
            else {
                this._setPickingModeNavigationToolsEnabled(false);
            }
        }
    }
    get inputsEnabled() {
        return !!this._pointerMoveHandle;
    }
    set enabled(enabled) {
        if (this._enabled === enabled)
            return;
        if (enabled) {
            this._startPickingInputs();
            this._setPickingModeNavigationToolsEnabled(true);
        }
        else {
            this._exitTool();
        }
        this._enabled = enabled;
        this.dispatch(AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
    }
    async enterCrossSectionView() {
        await this._api.camera.setProjectionType("ortho" /* ProjectionType.Ortho */);
        this.snapAlongAlignment();
        this.verticalPanOnly = false;
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this.updateClipPlanes();
    }
    async exitCrossSectionView() {
        this.snapToAlignment();
        await this._api.camera.setProjectionType("perspective" /* ProjectionType.Perspective */);
        this.removeClipBoxPlanes();
        this._api.renderingManager.renderer.localClippingEnabled = false;
    }
    get enabled() {
        return this._enabled;
    }
    set crossSectionEnabled(enabled) {
        if (this._crossSectionEnabled === enabled)
            return;
        this._crossSectionEnabled = enabled;
        if (this.status === AlignmentNavigationStatus.Navigating) {
            (async () => {
                if (enabled) {
                    await this.enterCrossSectionView();
                }
                else {
                    await this.exitCrossSectionView();
                }
            })().then(() => {
                this.dispatch(AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
            });
        }
    }
    get crossSectionEnabled() {
        return this._crossSectionEnabled;
    }
    createClipBoxPlanes() {
        const zAxis = new Vector3(0, 0, 1);
        this._clipBoxPlanes.push(new Plane(zAxis.clone().negate(), 0));
        this._clipBoxPlanes.push(new Plane(zAxis, 0));
    }
    updateClipBoxPlanes() {
        const xAxis = new Vector3(1, 0, 0);
        const yAxis = new Vector3(0, 1, 0);
        const zAxis = new Vector3(0, 0, 1);
        const tmpA = new Vector3();
        const tmpB = new Vector3();
        const tmpC = new Vector3();
        new Matrix4().compose(this.currentAlignmentPoint, this.currentAlignmentDirection, new Vector3(1, 1, 1)).extractBasis(xAxis, yAxis, zAxis);
        // +Z plane
        this._clipBoxPlanes[1].setFromNormalAndCoplanarPoint(zAxis, tmpB.copy(this.currentAlignmentPoint).add(tmpC.copy(zAxis).multiplyScalar(-GEDO_DEFAULT_CROSS_SECTION_DEPTH)));
        // -Z plane
        this._clipBoxPlanes[0].setFromNormalAndCoplanarPoint(tmpA.copy(zAxis).negate(), tmpB.copy(this.currentAlignmentPoint).add(tmpC.copy(zAxis).multiplyScalar(0)));
    }
    ;
    addClipBoxPlanes() {
        this.removeClipBoxPlanes();
        for (const cbp of this._clipBoxPlanes)
            this._api.renderingManager.clippingPlanes.push(cbp);
        this._api.renderingManager.renderer.localClippingEnabled = true;
    }
    removeClipBoxPlanes() {
        for (let i = this._api.renderingManager.clippingPlanes.length - 1; i > -1; i--) {
            if (this._clipBoxPlanes.includes(this._api.renderingManager.clippingPlanes[i])) {
                this._api.renderingManager.clippingPlanes.splice(i, 1);
            }
        }
        if (this._api.renderingManager.clippingPlanes.length === 0) {
            this._api.renderingManager.renderer.localClippingEnabled = false;
        }
    }
    updateClipPlanes() {
        this.updateClipBoxPlanes();
        this.addClipBoxPlanes();
    }
    removeModel(modelId) {
        if (this._model && this._model.modelId === modelId && this.enabled) {
            this.exitNavigation();
        }
    }
    async _setCurrentAlignment(snapLine) {
        this._currentAlignmentPoint = snapLine.point.clone();
        this._currentAlignmentDirection.setFromRotationMatrix(new Matrix4().lookAt(snapLine.snapLineStart, snapLine.snapLineEnd, Vector3Const.up));
        this._forwardOnAlignment.copy(Vector3Const.threejsCameraForward.clone().applyQuaternion(this._currentAlignmentDirection));
        this._currentLineSegmentId = snapLine.id;
    }
    handleIntersection = async (intersection) => {
        if (intersection?.model && intersection.model instanceof TrimbimModel && intersection?.point) {
            this._model = intersection.model;
            this._entityId = await this.getAlignmentEntityId(this._model, intersection?.id || 0);
            let supportedEntityIds = (await this.getModelEntities(this._model)).selectableEntityIds;
            if (supportedEntityIds.includes(this._entityId)) {
                const nextSnapLine = await this._model.pickFollowLine(this._entityId, new Ray(intersection.point.clone(), Vector3Const.up.clone()));
                if (nextSnapLine) {
                    if (this.status === AlignmentNavigationStatus.Picking) {
                        this.enterNavigation();
                    }
                    const previousAlignmentName = this._alignmentName;
                    this._alignmentName = (await this.getAlignmentName(this._model, this._entityId)) || this._model.modelId;
                    this._setCurrentAlignment(nextSnapLine);
                    // set markers to the picked point of the current line and look at the alignment direction.
                    this._centerMarker.position.copy(this._currentAlignmentPoint);
                    this._alignmentMarker.position.copy(this._currentAlignmentPoint);
                    this._alignmentMarker.setRotationFromQuaternion(this._currentAlignmentDirection);
                    if (this._crossSectionEnabled) {
                        await this.enterCrossSectionView();
                    }
                    else {
                        // set camera position before and above the snap line.
                        this._api.camera.position
                            .copy(this._currentAlignmentPoint)
                            .add(this._forwardOnAlignment.clone().multiplyScalar(SNAPPING_FORWARD_DISTANCE * (this.lookingBackwards ? 1 : -1)))
                            .add(Vector3Const.up.clone().multiplyScalar(SNAPPING_HEIGHT_ABOVE_ALIGNMENT));
                        this._api.camera.lookAt(this._centerMarker.position);
                    }
                    this._api.camera.callListeners();
                    if (this._alignmentName !== previousAlignmentName) {
                        this.dispatch(AlignmentNavigationToolEvent.AlignmentNameChanged);
                    }
                    this.dispatch(AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged);
                    this.dispatch(AlignmentNavigationToolEvent.AlignmentMarkerMoved);
                }
            }
            else {
                this.dispatch(AlignmentNavigationToolEvent.AlignmentPickingError);
                console.debug('Entity type not supported for alignment navigation:', this._entityId);
            }
        }
    };
    async _navigateAlongAlignment(originalMoveDirection) {
        const moveDirection = originalMoveDirection;
        const targetPoint = this._currentAlignmentPoint.clone().add(this._forwardOnAlignment.clone().multiplyScalar(-moveDirection));
        const nextSnapLine = await this._model.pickFollowLine(this._entityId, new Ray(targetPoint, Vector3Const.up.clone()), this._currentLineSegmentId);
        if (nextSnapLine?.point) {
            this._navigateToSnapLine(nextSnapLine);
        }
    }
    // cache when only camera is rotating and target position is the same
    previousTargetPosition = new Vector3();
    previousSnapLine = null;
    async navigateToPosition(targetPosition, quaternion) {
        if (this.status === AlignmentNavigationStatus.Navigating) {
            let nextSnapLine = targetPosition.equals(this.previousTargetPosition) ? this.previousSnapLine : undefined;
            if (!nextSnapLine?.point) {
                let attempts = 0;
                do {
                    nextSnapLine = await this._model.pickFollowLine(this._entityId, new Ray(targetPosition, Vector3Const.up.clone()));
                    attempts++;
                } while (!nextSnapLine?.point && attempts < 5);
            }
            if (nextSnapLine?.point) {
                this._navigateToSnapLine(nextSnapLine, quaternion);
                this.previousTargetPosition.copy(targetPosition);
                this.previousSnapLine = nextSnapLine;
            }
        }
    }
    _navigateToSnapLine(nextSnapLine, quaternion) {
        // translate camera and markers to the next snap line point while preserving distance, orbit and panning
        const previousDirection = new Quaternion().copy(quaternion ? this._api.camera.quaternion : this._currentAlignmentDirection);
        const previousPoint = this._currentAlignmentPoint.clone();
        this._setCurrentAlignment(nextSnapLine);
        const rotationBetweenLines = new Quaternion().multiplyQuaternions(quaternion || this._currentAlignmentDirection, // add the rotation which aligns with the quaternion or the alignment segment
        previousDirection.invert() // cancel the rotation which aligns with the previous alignment segment
        );
        if (quaternion) {
            this._api.camera.quaternion.copy(quaternion);
        }
        else {
            this._api.camera.quaternion.premultiply(rotationBetweenLines);
        }
        const cameraRelativePositionToAlignment = new Vector3()
            .subVectors(this._api.camera.position, previousPoint)
            .applyQuaternion(rotationBetweenLines);
        this._api.camera.position.copy(this._currentAlignmentPoint).add(cameraRelativePositionToAlignment);
        this._alignmentMarker.position.copy(this._currentAlignmentPoint);
        this._alignmentMarker.setRotationFromQuaternion(this._currentAlignmentDirection);
        const centerRelativePositionToAlignment = new Vector3()
            .subVectors(this._centerMarker.position, previousPoint)
            .applyQuaternion(rotationBetweenLines);
        this._centerMarker.position.copy(this._currentAlignmentPoint).add(centerRelativePositionToAlignment);
        this.dispatch(AlignmentNavigationToolEvent.AlignmentMarkerMoved);
        this._api.camera.callListeners();
    }
    /**
     * Snap back to alignment at the specified height. Look at the alignment direction.
     * @param {number} height - The height to snap to. Defaults to 0.
     */
    snapToAlignment(height = 0) {
        if (this.enabled) {
            const alignmentToNextPos = new Vector3().copy(Vector3Const.forward).applyQuaternion(this._currentAlignmentDirection).multiplyScalar(height);
            const posChangeFromNow = this._currentAlignmentPoint.clone().add(alignmentToNextPos).sub(this._centerMarker.position);
            this._centerMarker.position.add(posChangeFromNow);
            this._api.camera.position
                .copy(this._centerMarker.position)
                .add(this._forwardOnAlignment.clone().multiplyScalar(SNAPPING_FORWARD_DISTANCE * (this.lookingBackwards ? 1 : -1)))
                .add(Vector3Const.up.clone().multiplyScalar(SNAPPING_HEIGHT_ABOVE_ALIGNMENT));
            this._api.camera.lookAt(this._centerMarker.position);
            this._api.camera.callListeners();
        }
    }
    snapAlongAlignment() {
        if (this.enabled) {
            const alignmentToNextPos = new Vector3().copy(Vector3Const.forward).applyQuaternion(this._currentAlignmentDirection).multiplyScalar(0);
            const posChangeFromNow = this._currentAlignmentPoint.clone().add(alignmentToNextPos).sub(this._centerMarker.position);
            this._centerMarker.position.add(posChangeFromNow);
            this._api.camera.position
                .copy(this._centerMarker.position)
                .add(this._forwardOnAlignment.clone().multiplyScalar(-10));
            this._api.camera.lookAt(this._centerMarker.position);
            this._api.camera.orthoSize = 8;
            this._api.camera.callListeners();
        }
    }
    // Keyboard
    processKey(event) {
        const setAcceleration = (shiftDown) => {
            this._maxSpeed = shiftDown ? this.acceleration * 4000 * 5 : this.acceleration * 4000;
            this._acceleration = shiftDown ? this.acceleration * 20 : this.acceleration;
        };
        if (this.keys.has(event.code)) {
            const desc = this.keys.get(event.code);
            if (event.type === 'keydown') {
                // if vertical pan only is enabled, ignore horizontal movement
                if (this.verticalPanOnly && desc.axis === 'x')
                    return;
                this._dir[desc.axis] = desc.sign;
            }
            else {
                if (this._dir[desc.axis] === desc.sign)
                    this._dir[desc.axis] = 0;
            }
            setAcceleration(event.shiftKey);
            if (this._dir.equals(Vector3Const.zero))
                this._speed = this._minSpeed;
        }
        else if (event.code === 'ShiftLeft') {
            setAcceleration(event.type === 'keydown');
        }
    }
    refreshMove(delta) {
        if (this._dir.lengthSq() === 0)
            return;
        this._speed = Math.min(this._speed + delta * this._acceleration, this._maxSpeed);
        const speed = this._dir.x !== 0 && this.lookingBackwards ? -this._speed : this._speed;
        const add = this._dir
            .clone()
            .applyQuaternion(this._currentAlignmentDirection)
            .multiplyScalar(delta * speed);
        // pan on a 2D plane perpendicular to the alignment direction.
        this._api.camera.position.add(add);
        this._centerMarker.position.add(add);
        this._api.camera.callListeners();
    }
    initializeAlignmentMarker() {
        const geometry = new MeshLineGeometry();
        geometry.setPositions(new Float32Array([
            -0.5,
            0,
            0, // Top left
            0.5,
            0,
            0, // Top right
            0,
            0,
            0, // Top center
            0,
            0.5,
            0, // Bottom center
        ]));
        // declare the outline material before
        const materialOutline = new Web3DLineMaterial({ color: 0xFFFFFF, linewidth: 6, depthTest: true, depthWrite: true }, this._api.renderingManager.uniforms);
        const material = new Web3DLineMaterial({ color: 0x000000, linewidth: 2, depthTest: false, depthWrite: true }, this._api.renderingManager.uniforms);
        this._alignmentMarker = new MeshLine(geometry, materialOutline);
        this._alignmentMarker.add(new MeshLine(geometry, material));
    }
    initializeCenterMarker() {
        const geometry = new SphereGeometry(0.5, 10, 10);
        const material = new MeshBasicMaterial({
            color: 0xff0000,
            depthTest: true,
            depthWrite: true,
        });
        this._centerMarker = new Mesh(geometry, material);
    }
    getModelEntities = async (model) => {
        const cacheKey = model.modelId;
        if (AlignmentNavigationTool._nonSelectableEntityIdsCache.has(cacheKey)) {
            return AlignmentNavigationTool._nonSelectableEntityIdsCache.get(cacheKey);
        }
        const entitiesLength = await model.getEntitiesLength();
        const entityIds = Array.from({ length: entitiesLength }, (_, i) => i);
        const selectableEntityIds = flatten(await Promise.all(SUPPORTED_GEOMETRY_TYPES.map(async (type) => await model.findEntitiesByGeometryType(type))));
        const selectableParentEntityIds = await model.getHierarchyParents(selectableEntityIds, undefined, true);
        const nonSelectableEntityIds = entityIds.filter(id => !selectableEntityIds.includes(id) && !selectableParentEntityIds.includes(id));
        AlignmentNavigationTool._nonSelectableEntityIdsCache.set(cacheKey, { nonSelectableEntityIds, selectableEntityIds, selectableParentEntityIds });
        return { selectableEntityIds, nonSelectableEntityIds, selectableParentEntityIds };
    };
    getAlignmentEntityId = async (model, clickedEntityId) => {
        const cacheKey = model.modelId;
        if (AlignmentNavigationTool._alignmentEntityIdCache.has(cacheKey)) {
            return AlignmentNavigationTool._alignmentEntityIdCache.get(cacheKey);
        }
        const properties = await this.getProperties(model);
        const navigableEntities = properties.filter((property) => property.group === 'AlignmentProperties' && property.name === 'Type' && property.value.toLowerCase().includes('center'));
        if (navigableEntities.length) {
            AlignmentNavigationTool._alignmentEntityIdCache.set(cacheKey, navigableEntities[0].entityId);
            return navigableEntities[0].entityId;
        }
        else {
            return clickedEntityId;
        }
    };
    async setRunMaterial(model, sectionName, material) {
        const entities = await model.getEntities();
        for (let i = 0; i < entities.length; i++) {
            const entity = entities[i];
            const propertiesGroups = await model.getProperties(entity.id);
            const alignmentProperties = propertiesGroups.find((group) => group.name === 'AlignmentProperties');
            const tagProperty = alignmentProperties?.properties.find((prop) => prop.name === 'Tag');
            if (tagProperty?.value === sectionName) {
                await model.setCustomMaterial([entity.id], material);
                break;
            }
        }
    }
    getAlignmentName = async (model, entityId) => {
        const properties = await this.getProperties(model);
        const alignmentNames = [
            ...properties.filter((property) => property.group === 'AlignmentProperties' && property.name === 'Tag' && property.value !== 'unscanned' && property.entityId === entityId),
            ...properties.filter((property) => property.group === 'AlignmentProperties' && property.name === 'Name' && property.entityId === entityId),
        ];
        if (alignmentNames.length) {
            return alignmentNames[0].value;
        }
        else {
            return '';
        }
    };
    async getProperties(model) {
        if (!model)
            return [];
        const entities = await model.getEntities();
        const entitiesWithProperties = await Promise.all(entities.map(async (entity) => {
            const properties = await model.getProperties(entity.id);
            return { ...entity, properties };
        }));
        const properties = entitiesWithProperties.flatMap((entity) => entity.properties.flatMap((propertySet) => propertySet.properties.map((property) => ({
            entityId: entity.id,
            group: propertySet.name,
            name: property.name,
            value: property.value.toString(),
        }))));
        return properties;
    }
    dispatch(event) {
        switch (event) {
            case AlignmentNavigationToolEvent.AlignmentMarkerMoved:
                if (this._crossSectionEnabled) {
                    this.updateClipPlanes();
                }
                this._api.eventDispatcher.dispatch(new CustomEvent(event, {
                    detail: {
                        position: this._alignmentMarker.position.clone(),
                        quaternion: this._alignmentMarker.quaternion.clone(),
                    },
                }));
                break;
            case AlignmentNavigationToolEvent.AlignmentNameChanged:
                this._api.eventDispatcher.dispatch(new CustomEvent(event, {
                    detail: {
                        name: this._alignmentName,
                    },
                }));
                break;
            case AlignmentNavigationToolEvent.AlignmentNavigationStatusChanged:
                this._api.eventDispatcher.dispatch(new CustomEvent(event, {
                    detail: {
                        status: this.status,
                        verticalPanOnly: this.verticalPanOnly,
                        crossSectionEnabled: this._crossSectionEnabled,
                    },
                }));
                break;
            case AlignmentNavigationToolEvent.AlignmentPickingError:
                this._api.eventDispatcher.dispatch(new CustomEvent(event, {
                    detail: {
                        message: 'No navigable object detected.',
                    },
                }));
                break;
            default:
                break;
        }
    }
}
//# sourceMappingURL=AlignmentNavigationTool.js.map