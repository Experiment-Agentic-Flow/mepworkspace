import { Box3, Matrix4, Object3D, Plane, Quaternion, Raycaster, Scene, Vector3 } from "three";
import { addIntersection, allowInput, controlsReleased } from "../InputHandler.js";
import { ClipBox } from "../ClipBox.js";
import { filter, mergeMap, switchMap, takeUntil, tap } from "rxjs/operators";
import { Tool } from "./Tool.js";
import { ClipPlaneModel } from "../ClipPlaneModel.js";
import { finalize } from "rxjs";
import { screenPositionToRayTracePoint } from "../Picker/Picker.js";
import { loadPointIconTexture } from "../Helpers/utils.js";
import { Key } from "ts-key-enum";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { TransformControls } from "./TransformControls.js";
import { Vector3Const } from "../Helpers/common-utils.js";
export class ClipBoxTool extends Tool {
    _inputs;
    _api;
    settings;
    static get Name() {
        return "clipBox";
    }
    model;
    _clipBoxPlanes = [];
    clipBox;
    _box;
    _scissorBg;
    _square;
    _handleRenderPass;
    clipBoxActive = false;
    _controlsVisible = true;
    _editing = false;
    _mode = "edit" /* ClipBoxMode.EDIT */;
    _tapsHandle;
    _tapsObservableOptions;
    _cursor;
    _snapTypes = [0 /* SnapType.FACE */];
    transformControls;
    transformObject = new Object3D();
    _rayCaster;
    _tmpBox = new Box3();
    _editObservable;
    _editSubscription;
    constructor(_inputs, _api, settings) {
        super();
        this._inputs = _inputs;
        this._api = _api;
        this.settings = settings;
        this._rayCaster = new Raycaster();
        this._box = loadPointIconTexture(this._api.staticRootUrl + "images/clip_box.png");
        this._scissorBg = loadPointIconTexture(this._api.staticRootUrl + "images/icon_bg.png");
        this._square = loadPointIconTexture(this._api.staticRootUrl + "images/square.png");
        this._handleRenderPass = new RenderPass(new Scene(), this._api.camera);
        this._handleRenderPass.clear = false;
        this._api.renderingManager.composer.addPassAfterAntialiasing(this._handleRenderPass);
        // clipping planes
        this.createClipBoxPLanes();
        // visual box
        this.clipBox = new ClipBox(this._api, this._box, this._scissorBg, this._square, this._api.container, this._api.camera, this._api.renderingManager, this._handleRenderPass.scene);
        const onSelectionChangeCallback = (value) => {
            if (value) {
                this.updateClipBoxVisualState();
            }
            else {
                this.updateClipBoxVisualState();
            }
            this._api.renderingManager.redraw();
        };
        this.clipBox.subscribeSelectionChange(onSelectionChangeCallback);
        this.snapTypes = this.allowedSnapTypes;
        this.settings.clipPlaneCuts = false;
        this.settings.intersectingClipPlanes = false;
        this._tapsObservableOptions = { button: 0 /* MouseButton.left */, touchCount: 1 };
        this.startKeyListener();
    }
    get name() {
        return ClipBoxTool.Name;
    }
    get allowedSnapTypes() {
        return [0 /* SnapType.FACE */];
    }
    set snapTypes(value) {
        this._snapTypes = value;
        if (this.enabled)
            this._cursor.snapTypes = value;
    }
    get snapTypes() {
        return this._snapTypes;
    }
    set controlsVisible(visible) {
        if (visible) {
            if (this.clipBox.selected) {
                switch (this._mode) {
                    case "edit" /* ClipBoxMode.EDIT */:
                        this.disableTranslation();
                        break;
                    case "move" /* ClipBoxMode.MOVE */:
                        this.enableTranslation();
                        break;
                    default:
                        console.warn("ClipBoxTool: Unsupported mode", this._mode);
                }
            }
            else {
                this.disableTranslation();
            }
        }
        else {
            this.disableTranslation();
        }
        this._controlsVisible = visible;
        this.updateClipBoxVisualState();
        this._api.renderingManager.redraw();
    }
    get controlsVisible() {
        return this._controlsVisible;
    }
    set mode(mode) {
        this._mode = mode;
        if (this._editing) {
            switch (this._mode) {
                case "edit" /* ClipBoxMode.EDIT */:
                    this.disableTranslation();
                    break;
                case "move" /* ClipBoxMode.MOVE */:
                    this.enableTranslation();
                    break;
                default:
                    console.warn("ClipBoxTool: Unsupported mode", this._mode);
            }
        }
        this.updateClipBoxVisualState();
        this._api.renderingManager.redraw();
    }
    get mode() {
        return this._mode;
    }
    getClipBoxId() {
        return this.clipBox.id;
    }
    /**
     * Returns the active clip box if it exists, otherwise an empty array.
     * This method exists to provide a similar public interface as clip planes, with ClipPlaneTool.getClipPlanes().
     */
    getClipBoxes() {
        if (this.clipBoxActive)
            return [this.clipBox];
        else
            return [];
    }
    get enabled() {
        return !!this._tapsHandle;
    }
    set enabled(enabled) {
        if (this._tapsHandle) {
            this._tapsHandle.unsubscribe();
            this._tapsHandle = null;
            this._cursor.unsubscribe();
        }
        if (!enabled)
            return;
        // deselect clip box when tool is enabled
        this._api.selection.subtract(this.getModel().modelId, [this.getClipBoxId()]);
        this._cursor = this._api.cursor;
        this._cursor.snapTypes = this.snapTypes;
        this._cursor.subscribe();
        const taps = this._inputs.createSnappedTapObservable(this._cursor, this._tapsObservableOptions);
        this._tapsHandle = taps.subscribe(event => {
            this.addClipBox(event);
        });
    }
    add(position, quaternion, size, origin) {
        this.clipBox.update(position, quaternion, size);
        this.updateClipBoxPlanes();
        this.addClipBoxPlanes();
        if (!this.clipBox.parent)
            this.getModel().root.add(this.clipBox);
        this.clipBoxActive = true;
        this.updateClipBoxVisualState();
        this.clipBox.origin = origin;
        this.model.updateBoundingBox();
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this._api.camera.callListeners();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipboxadded" /* ClipPlaneEventName.BoxAdded */, { detail: this.clipBox }));
        return this.clipBox;
    }
    clear(origin) {
        this._api.selection.subtract(this.getModel().modelId, [this.getClipBoxId()]);
        this.removeClipBox(origin);
        this._api.eventDispatcher.dispatch(new CustomEvent("clipboxremoved" /* ClipPlaneEventName.BoxRemoved */, { detail: this.clipBox }));
    }
    selectClipBox() {
        if (this.clipBox.selected)
            return;
        if (this._api.toolManager.activeTool === this.name)
            this._api.toolManager.activateDefaultTool();
        this._api.selection.add(this.getModel().modelId, [this.getClipBoxId()]);
    }
    deselectClipBox() {
        this._api.selection.subtract(this.getModel().modelId, [this.getClipBoxId()]);
    }
    startEditing() {
        this._editing = true;
        if (!this._editSubscription) {
            if (!this._editObservable)
                this.createEditObservable();
            this._editSubscription = this._editObservable.subscribe();
        }
        this.getModelsWorldBoundingBox(this._tmpBox);
        this._tmpBox.expandByScalar(1); // add some margin to the bounding box
        this.clipBox.setMaxBoundingBox(this._tmpBox);
        switch (this._mode) {
            case "edit" /* ClipBoxMode.EDIT */:
                this.disableTranslation();
                break;
            case "move" /* ClipBoxMode.MOVE */:
                this.enableTranslation();
                break;
            default:
                console.warn("ClipBoxTool: Unsupported mode", this._mode);
        }
        this.updateClipBoxVisualState();
    }
    stopEditing() {
        this._editing = false;
        if (this._editSubscription) {
            this._editSubscription.unsubscribe();
            this._editSubscription = null;
        }
        this.updateClipBoxVisualState();
        this.disableTranslation();
    }
    getModel() {
        if (this.model)
            return this.model;
        this.model = this._api.models.get(ClipPlaneModel.ModelId);
        if (this.model)
            return this.model;
        this.model = new ClipPlaneModel(this._api);
        this._api.models.add(this.model);
        return this.model;
    }
    getModelsWorldBoundingBox(boundingBox) {
        boundingBox.makeEmpty();
        const models = this._api.models.getModels();
        for (const m of models) {
            if (m !== this.model)
                boundingBox.union(m.getModelBoundingBox());
        }
    }
    createClipBoxPLanes() {
        const xAxis = new Vector3(1, 0, 0);
        const yAxis = new Vector3(0, 1, 0);
        const zAxis = new Vector3(0, 0, 1);
        this._clipBoxPlanes.push(new Plane(xAxis.clone().negate(), 0));
        this._clipBoxPlanes.push(new Plane(xAxis, 0));
        this._clipBoxPlanes.push(new Plane(yAxis.clone().negate(), 0));
        this._clipBoxPlanes.push(new Plane(yAxis, 0));
        this._clipBoxPlanes.push(new Plane(zAxis.clone().negate(), 0));
        this._clipBoxPlanes.push(new Plane(zAxis, 0));
    }
    addClipBox(event) {
        let position;
        let normal;
        if (this._cursor.intersection.snapLineStart) {
            position = this._cursor.intersection.point.clone();
            normal = this._cursor.intersection.snapLineEnd.clone().sub(this._cursor.intersection.snapLineStart).normalize();
            if (normal.dot(this._api.camera.position.clone().sub(position)) > 0)
                normal.negate();
            // align box to line normal only if line is horizontal
            if (Math.abs(normal.z) > 0.01)
                normal.set(1, 0, 0);
        }
        else if (this._cursor.intersection.normal) {
            position = this._cursor.intersection.point.clone().add(this._cursor.intersection.normal.clone().multiplyScalar(0.01));
            normal = this._cursor.intersection.normal.clone().negate();
            // align box to face normal only if face normal is horizontal
            if (Math.abs(normal.z) > 0.01)
                normal.set(1, 0, 0);
        }
        else {
            position = this._cursor.intersection.point.clone();
            normal = new Vector3(1, 0, 0);
        }
        // const maxSize = this.clipBoxMaxSizeToFitWorldBoundingBox(position); // prevents box extending outside the world bounding box by reducing its size. Alternative approach could be to move the box centre away from the world bounding box edge.
        const maxSize = Infinity;
        const sizeFromCamera = this.clipBoxSizeFromCameraPosition(position);
        const width = Math.min(maxSize, sizeFromCamera);
        const size = new Vector3(width, width, width);
        const up = new Vector3(0, 0, 1);
        const xAxis = normal.clone();
        const yAxis = up.clone().cross(normal).normalize();
        const zAxis = normal.clone().cross(yAxis).normalize();
        const quaternion = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(xAxis, yAxis, zAxis));
        this.add(position, quaternion, size, this);
        return event;
    }
    clipBoxSizeFromCameraPosition(clipBoxPosition) {
        return 0.4 * this._api.camera.position.distanceTo(clipBoxPosition);
    }
    //TODO: remove if not needed.
    clipBoxMaxSizeToFitWorldBoundingBox(position) {
        const wbb = this._api.models.worldBoundingBox.value;
        const x = 2 * Math.min(Math.abs(position.x - wbb.min.x), Math.abs(position.x - wbb.max.x));
        const y = 2 * Math.min(Math.abs(position.y - wbb.min.y), Math.abs(position.y - wbb.max.y));
        const z = 2 * Math.min(Math.abs(position.z - wbb.min.z), Math.abs(position.z - wbb.max.z));
        return Math.min(x, y, z) / Math.sqrt(3);
    }
    removeClipBox(origin) {
        this.clipBox.origin = origin;
        this.clipBoxActive = false;
        this.updateClipBoxVisualState();
        this.removeClipBoxPlanes();
        this._api.camera.callListeners();
        this._api.renderingManager.redraw(true);
    }
    updateClipBoxVisualState() {
        if (!this.clipBoxActive) {
            this.clipBox.updateVisualState("controlsHidden" /* ClipBoxVisualState.CONTROLS_INVISIBLE */);
            return;
        }
        if (this._controlsVisible) {
            if (this.clipBox.selected) {
                if (this._mode === "edit" /* ClipBoxMode.EDIT */) {
                    this.clipBox.updateVisualState("selectedForResize" /* ClipBoxVisualState.SELECTED_FOR_RESIZE */);
                }
                else if (this._mode === "move" /* ClipBoxMode.MOVE */) {
                    this.clipBox.updateVisualState("selectedForMove" /* ClipBoxVisualState.SELECTED_FOR_MOVE */);
                }
            }
            else {
                this.clipBox.updateVisualState("controlsVisible" /* ClipBoxVisualState.CONTROLS_VISIBLE */);
            }
        }
        else {
            this.clipBox.updateVisualState("controlsHidden" /* ClipBoxVisualState.CONTROLS_INVISIBLE */);
        }
    }
    updateClipBoxPlanes = (() => {
        const box = new Box3();
        const xAxis = new Vector3(1, 0, 0);
        const yAxis = new Vector3(0, 1, 0);
        const zAxis = new Vector3(0, 0, 1);
        const tmpA = new Vector3();
        const tmpB = new Vector3();
        const tmpC = new Vector3();
        return () => {
            box.copy(this.clipBox.getBox());
            this.clipBox.matrixWorld.extractBasis(xAxis, yAxis, zAxis);
            // +X plane
            this._clipBoxPlanes[1].setFromNormalAndCoplanarPoint(xAxis, tmpB.copy(this.clipBox.position).add(tmpC.copy(xAxis).multiplyScalar(box.min.x)));
            // -X plane
            this._clipBoxPlanes[0].setFromNormalAndCoplanarPoint(tmpA.copy(xAxis).negate(), tmpB.copy(this.clipBox.position).add(tmpC.copy(xAxis).multiplyScalar(box.max.x)));
            // +Y plane
            this._clipBoxPlanes[3].setFromNormalAndCoplanarPoint(yAxis, tmpB.copy(this.clipBox.position).add(tmpC.copy(yAxis).multiplyScalar(box.min.y)));
            // -Y plane
            this._clipBoxPlanes[2].setFromNormalAndCoplanarPoint(tmpA.copy(yAxis).negate(), tmpB.copy(this.clipBox.position).add(tmpC.copy(yAxis).multiplyScalar(box.max.y)));
            // +Z plane
            this._clipBoxPlanes[5].setFromNormalAndCoplanarPoint(zAxis, tmpB.copy(this.clipBox.position).add(tmpC.copy(zAxis).multiplyScalar(box.min.z)));
            // -Z plane
            this._clipBoxPlanes[4].setFromNormalAndCoplanarPoint(tmpA.copy(zAxis).negate(), tmpB.copy(this.clipBox.position).add(tmpC.copy(zAxis).multiplyScalar(box.max.z)));
        };
    })();
    addClipBoxPlanes() {
        this.removeClipBoxPlanes();
        for (const cbp of this._clipBoxPlanes)
            this._api.renderingManager.clippingPlanes.push(cbp);
    }
    removeClipBoxPlanes() {
        for (let i = this._api.renderingManager.clippingPlanes.length - 1; i > -1; i--) {
            if (this._clipBoxPlanes.includes(this._api.renderingManager.clippingPlanes[i]))
                this._api.renderingManager.clippingPlanes.splice(i, 1);
        }
        if (this._api.renderingManager.clippingPlanes.length === 0) {
            this._api.renderingManager.renderer.localClippingEnabled = false;
        }
    }
    startKeyListener() {
        this._api.inputHandler.keyDown$.subscribe((e) => {
            if (e.code === Key.Delete || e.code === Key.Backspace)
                this.removeIfSelected();
        });
    }
    removeIfSelected() {
        if (this.clipBox.selected) {
            this._api.selection.subtract(this.model.modelId, [this.getClipBoxId()]);
            this.removeClipBox(this);
        }
        this._api.eventDispatcher.dispatch(new CustomEvent("clipboxremoved" /* ClipPlaneEventName.BoxRemoved */, { detail: this.clipBox }));
    }
    _translateClipBoxHandle(event) {
        this._api.inputHandler.cursor = "grabbing";
        const point = screenPositionToRayTracePoint(event, this._api.container);
        this._rayCaster.setFromCamera(point, this._api.camera);
        this.clipBox.translateHandle(this._rayCaster.ray);
        this.updateClipBoxPlanes();
        this._api.camera.callListeners();
        return event;
    }
    _isClipBoxDragHandle = (event) => {
        return event && event.intersection && event.intersection.id === this.clipBox.id;
    };
    createEditObservable() {
        if (!this.model)
            this.model = this.getModel();
        const button = 0 /* MouseButton.left */;
        const touchCount = 1;
        const options = { button, touchCount };
        let dragStarted = false;
        const moveCallback = async (event) => {
            if (!dragStarted) {
                this._api.eventDispatcher.dragStart(this);
                dragStarted = true;
            }
            this._translateClipBoxHandle(event);
        };
        const upCallback = () => {
            this._inputs.cursor = "";
            if (!dragStarted)
                return;
            this.model.updateBoundingBox();
            this.clipBox.origin = this;
            dragStarted = false;
            this._api.eventDispatcher.dragEnd(this);
            this._api.eventDispatcher.dispatch(new CustomEvent("clipboxmodified" /* ClipPlaneEventName.BoxModified */, { detail: this.clipBox }));
        };
        this._editObservable = this._inputs.pointerDown$
            .pipe(filter(allowInput(options)), mergeMap(addIntersection(this._inputs.picker, [this.model])), filter(this._isClipBoxDragHandle), tap(e => this._startTranslating(e)), switchMap(() => this._inputs.pointerMove$.pipe(mergeMap(moveCallback), takeUntil(controlsReleased(this._inputs, options)), finalize(upCallback))));
    }
    _startTranslating(event) {
        if (!event || !event.intersection || !event.intersection.object)
            return;
        const handleId = event.intersection.object.id;
        this.clipBox.setTranslatingHandle(handleId);
    }
    enableTranslation() {
        if (!this.transformControls) {
            this.transformControls = new TransformControls(this._api);
            this.transformControls.space = "local";
            // this.transformControls.rotationSnap = Math.PI / 180 * 15;
            this.transformControls.addEventListener("change", () => this._api.camera.callListeners());
            this.transformControls.addEventListener("dragging-changed", (event) => {
                // @ts-ignore
                if (event.value)
                    this._api.eventDispatcher.dragStart();
                else {
                    this.getMoveLimitBox(this._tmpBox);
                    const contained = this._tmpBox.containsPoint(this.transformObject.position);
                    if (!contained) {
                        // if the box is not contained in the bounding box, move it to the closest point
                        const closestPoint = this._tmpBox.clampPoint(this.transformObject.position, new Vector3());
                        this.transformObject.position.copy(closestPoint);
                        this.transformControls.attach(this.transformObject);
                        this.clipBox.position.copy(this.transformObject.position);
                        this.clipBox.updateDragHandlePositions();
                        this.updateClipBoxPlanes();
                    }
                    this.model.updateBoundingBox();
                    this.clipBox.origin = this;
                    this._api.eventDispatcher.dragEnd();
                    this._api.eventDispatcher.dispatch(new CustomEvent("clipboxmodified" /* ClipPlaneEventName.BoxModified */, { detail: this.clipBox }));
                }
            });
        }
        this.transformControls.addEventListener("objectChange", () => {
            // this.setNormal(Vector3Const.up.clone().applyQuaternion(this.transformObject.quaternion));
            this.clipBox.position.copy(this.transformObject.position);
            this.clipBox.updateDragHandlePositions();
            this.updateClipBoxPlanes();
        });
        this.transformObject.position.copy(this.clipBox.position);
        const mx = new Matrix4().lookAt(this.clipBox.faceDirections[5], Vector3Const.zero, Vector3Const.up);
        this.transformObject.quaternion.setFromRotationMatrix(mx);
        if (!this.transformObject.parent)
            this._api.scene.add(this.transformObject);
        this.transformControls.setMode("translate");
        this.transformControls.attach(this.transformObject);
        this._api.eventDispatcher.dispatch(new CustomEvent("clipboxmoveenabled" /* ClipPlaneEventName.BoxMoveEnabled */));
        if (!this.transformControls.parent)
            this._handleRenderPass.scene.add(this.transformControls);
    }
    disableTranslation() {
        if (!this.transformControls || !this.transformControls.object)
            return;
        this.transformControls.detach();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipboxmovedisabled" /* ClipPlaneEventName.BoxMoveDisabled */));
        this._handleRenderPass.scene.remove(this.transformControls);
    }
    getMoveLimitBox(box) {
        this.getModelsWorldBoundingBox(box);
    }
}
//# sourceMappingURL=ClipBoxTool.js.map