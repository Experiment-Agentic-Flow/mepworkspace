import { addIntersection, allowInput, controlsReleased, } from "@technology/webgl-viewer/dist/esnext/InputHandler";
import { screenPositionToRayTracePoint } from "@technology/webgl-viewer/dist/esnext/Picker/Picker";
import { ClipPlane } from "./ClipPlane";
import { Raycaster, Vector3, Ray, } from "three";
import { debounceTime, filter, mergeMap, switchMap, takeUntil, tap } from "rxjs/operators";
import { ClipPlaneModel } from "./ClipPlaneModel";
import { loadPointIconTexture } from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
export class ClipPlaneTool {
    constructor(_inputs, _api, _modelBuilder, _trimbimSettings) {
        this._inputs = _inputs;
        this._api = _api;
        this._modelBuilder = _modelBuilder;
        this._trimbimSettings = _trimbimSettings;
        this.handleOriginalWorldPositions = new Map();
        this.handleScreenPositions = new Map();
        this._snapTypes = [0 /* FACE */];
        this._controlsVisible = true;
        this._isClipPlane = (event) => {
            const cp = this.getClipPlane(event);
            return !!cp && !cp.isRotating();
        };
        this._clipPlanes = _api.renderingManager.clippingPlanes;
        this._rayCaster = new Raycaster();
        this.observableOptions = {
            button: 0 /* left */,
            touchCount: 1
        };
        this._scissor = loadPointIconTexture(this._api.staticRootUrl + "images/scissors.png");
        this._scissorBg = loadPointIconTexture(this._api.staticRootUrl + "images/icon_bg.png");
        this.startKeyListener();
        this.setupWheelTranslation();
    }
    static get Name() { return "clipPlane"; }
    ;
    get allowedSnapTypes() {
        return [0 /* FACE */, 1 /* LINE */];
    }
    get snapTypes() {
        return this._snapTypes;
    }
    set snapTypes(value) {
        this._snapTypes = value;
        if (this.enabled)
            this._cursor.snapTypes = value;
    }
    get name() {
        return ClipPlaneTool.Name;
    }
    set intersectingClipPlanes(value) {
        this._modelBuilder.intersectingClipPlanes = value;
    }
    get intersectingClipPlanes() {
        return this._modelBuilder.intersectingClipPlanes;
    }
    set enabled(enabled) {
        if (this._tapsHandle) {
            this._tapsHandle.unsubscribe();
            this._tapsHandle = null;
            this._cursor.unsubscribe();
        }
        if (!enabled)
            return;
        this._cursor = this._api.cursor;
        this._cursor.snapTypes = this.snapTypes;
        this._cursor.subscribe();
        const taps = this._inputs.createSnappedTapObservable(this._cursor, this.observableOptions);
        this._tapsHandle = taps.subscribe(event => {
            this._addClipPlane(event);
            this.onFinished();
        });
    }
    get enabled() {
        return !!this._tapsHandle;
    }
    setupWheelTranslation() {
        const tool = this._api.toolManager.tools.get(ClipPlaneTool);
        let wheelStarted = false;
        this._api.inputHandler.wheel$.pipe(mergeMap(async (event) => {
            if (!wheelStarted && event.originalEvent.shiftKey) {
                this._api.eventDispatcher.dragStart(tool);
                wheelStarted = true;
            }
            return event;
        }), mergeMap(async (e) => {
            if (wheelStarted) {
                for (const cp of this.getClipPlanes()) {
                    if (cp.selected) {
                        const speed = -e.speed * cp.plane.distanceToPoint(this._api.camera.position) * 0.04;
                        const ray = new Ray(cp.travelRay.direction.clone().multiplyScalar(speed).add(cp.position), cp.travelRay.direction.clone().cross(this._api.camera.getWorldDirection(new Vector3())));
                        await cp.translate(ray);
                    }
                }
                this._api.camera.callListeners();
            }
        }), debounceTime(200), tap(() => {
            if (wheelStarted)
                this._api.eventDispatcher.dragEnd(tool);
            wheelStarted = false;
        })).subscribe();
    }
    get controlsVisible() {
        return this._controlsVisible;
    }
    set controlsVisible(visible) {
        this._controlsVisible = visible;
        for (const cp of this._clipPlanes)
            cp.controlsVisible = visible;
    }
    startKeyListener() {
        this._api.inputHandler.keyDown$.subscribe((e) => {
            if (e.code === "Delete" /* Delete */ || e.code === "Backspace" /* Backspace */)
                this.removeSelected();
            if (e.code === "Escape" /* Escape */ && this.enabled)
                this.enabled = false;
            if (e.code === "Tab" /* Tab */) {
                this.selectNext();
                e.preventDefault();
            }
        });
    }
    selectNext() {
        const planes = this.getClipPlanes();
        for (let i = 0; i < planes.length; i++) {
            if (!planes[(i + 1) % planes.length].selected && planes[i].selected) {
                planes[(i + 1) % planes.length].select();
                planes[i].deselect();
                break;
            }
        }
    }
    removeSelected() {
        for (const cp of this._clipPlanes)
            if (cp.selected)
                this._remove(cp);
    }
    getClipPlanes() {
        return this._clipPlanes;
    }
    getModel() {
        if (this.model)
            return this.model;
        this.model = new ClipPlaneModel();
        this._api.models.add(this.model);
        this.subscribeToDoubleClick();
        this.subscribeToMovePlanes();
        return this.model;
    }
    subscribeToDoubleClick() {
        const doubleTap = this._inputs.createDoubleTapObservable(this.observableOptions).pipe(filter(this._isClipPlane));
        doubleTap.subscribe(event => this.getClipPlane(event).invert());
    }
    subscribeToMovePlanes() {
        const button = 0 /* left */;
        const touchCount = 1;
        let dragStarted = false;
        const moveCallback = (event) => {
            if (!dragStarted) {
                this._api.eventDispatcher.dragStart(this);
                dragStarted = true;
            }
            this._translateClipPlane(event);
        };
        const upCallback = () => {
            dragStarted = false;
            this._inputs.cursor = "";
            this._translatingClipPlane = undefined;
            this._api.eventDispatcher.dragEnd(this);
        };
        const options = { button, touchCount };
        this._inputs.pointerDown$
            .pipe(filter(allowInput(options)), mergeMap(addIntersection(this._inputs.picker, [this.model])), filter(this._isClipPlane), tap(e => this._startTranslating(e)), switchMap(() => this._inputs.pointerMove$.pipe(takeUntil(controlsReleased(this._inputs, options)))), tap(moveCallback), tap(() => this._api.camera.callListeners()), switchMap(() => this._inputs.pointerUp$), tap(upCallback)).subscribe();
    }
    getClipPlane(event) {
        if (this._translatingClipPlane)
            this._translatingClipPlane = undefined;
        if (!event.intersection || !event.intersection.object)
            return;
        const m = event.intersection.object;
        return m instanceof ClipPlane ? m : undefined;
    }
    add(position, normal, color, origin) {
        const clipPlane = new ClipPlane(position, normal, this._api.models.worldBoundingBox, this._scissor, this._scissorBg, this._api.container, this._api.camera, color || this._trimbimSettings.clipPlaneColor, this._api, this._api.renderingManager);
        clipPlane.origin = origin;
        clipPlane.controlsVisible = this._controlsVisible;
        this._clipPlanes.push(clipPlane);
        this.getModel().add(clipPlane);
        this.handleOriginalWorldPositions.set(clipPlane.handle.id, clipPlane.position);
        this._modelBuilder.enableClipPlaneCuts();
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this._api.camera.callListeners(); // update clip planes in WorkerCamera
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplaneadded" /* Added */, { detail: clipPlane }));
        return clipPlane;
    }
    remove(plane) {
        const clipPlane = this._clipPlanes.find(cp => cp.plane.equals(plane));
        this._remove(clipPlane);
    }
    removeById(id) {
        const clipPlane = this._clipPlanes.find(p => p.id === id);
        this._remove(clipPlane);
    }
    _remove(clipPlane) {
        if (clipPlane) {
            this._clipPlanes.splice(this._clipPlanes.indexOf(clipPlane), 1);
            this.getModel().remove(clipPlane);
            clipPlane.dispose();
            this.handleOriginalWorldPositions.delete(clipPlane.handle.id);
            this.handleScreenPositions.delete(clipPlane.handle.id);
            this._api.selection.subtract(this.model.modelId, [clipPlane.id], this);
            this._api.camera.callListeners();
        }
        if (this._clipPlanes.length === 0) {
            this._modelBuilder.disableClipPlaneCuts();
            this._api.renderingManager.renderer.localClippingEnabled = false;
            this._api.renderingManager.redraw();
        }
    }
    _addClipPlane(event) {
        let position;
        let normal;
        if (this._cursor.intersection.snapLineStart) {
            position = this._cursor.intersection.point.clone();
            normal = this._cursor.intersection.snapLineEnd.clone().sub(this._cursor.intersection.snapLineStart).normalize();
            if (normal.dot(this._api.camera.position.clone().sub(position)) > 0)
                normal.negate();
        }
        else if (this._cursor.intersection.normal) {
            position = this._cursor.intersection.point.clone().add(this._cursor.intersection.normal.clone().multiplyScalar(0.01));
            normal = this._cursor.intersection.normal.clone().negate();
        }
        const cp = this.add(position, normal);
        cp.intersection = this._cursor.intersection;
        return event;
    }
    clear() {
        for (const plane of this._clipPlanes) {
            this.getModel().remove(plane);
            plane.dispose();
        }
        this._clipPlanes.length = 0;
        this.handleOriginalWorldPositions.clear();
        this.handleScreenPositions.clear();
        this._modelBuilder.disableClipPlaneCuts();
        this._api.renderingManager.renderer.localClippingEnabled = false;
        this._api.camera.callListeners();
    }
    _startTranslating(event) {
        this._api.inputHandler.cursor = "grabbing";
        const clipPlane = this.getClipPlane(event);
        if (clipPlane)
            this._translatingClipPlane = clipPlane;
        return event;
    }
    async _translateClipPlane(event) {
        this._api.inputHandler.cursor = "grabbing";
        const point = screenPositionToRayTracePoint(event, this._api.container);
        this._rayCaster.setFromCamera(point, this._api.camera);
        await this._translatingClipPlane.translate(this._rayCaster.ray);
        return event;
    }
}
//# sourceMappingURL=ClipPlaneTool.js.map