import {
    addIntersection,
    allowInput,
    PointerObservableOptions,
    controlsReleased,
    InputHandler,
    PointerInput, ScrollEvent,
} from "@technology/webgl-viewer/dist/esnext/InputHandler";
import { screenPositionToRayTracePoint } from "@technology/webgl-viewer/dist/esnext/Picker/Picker";
import { ClipPlane } from "./ClipPlane";
import { ModelBuilder } from "../Model/ModelBuilder";
import { Api } from "@technology/webgl-viewer/dist/esnext/Api";
import { Cursor3D } from "@technology/webgl-viewer/dist/esnext/Picker/Cursor3D";
import {
    Plane,
    Raycaster,
    Texture,
    Vector3,
    Vector2, Color, Ray,
} from "three";
import {Subscription} from "rxjs";
import {debounceTime, filter, mergeMap, switchMap, takeUntil, tap} from "rxjs/operators";
import { ClipPlaneEventName, TrimbimSettings } from "../common";
import { ClipPlaneModel } from "./ClipPlaneModel";
import { MouseButton, SnappingTool, SnapType } from "@technology/webgl-viewer/dist/esnext/common";
import {Key} from "ts-key-enum";
import {loadPointIconTexture} from "@technology/webgl-viewer/dist/esnext/Helpers/utils";

export class ClipPlaneTool implements SnappingTool {
    static get Name(): string { return "clipPlane" };
    private readonly _scissor: Texture;
    private readonly _scissorBg: Texture;

    private readonly _clipPlanes: ClipPlane[];
    private model: ClipPlaneModel;

    private _tapsHandle: Subscription;
    private _rayCaster: Raycaster;
    private _translatingClipPlane: ClipPlane;
    private handleOriginalWorldPositions: Map<number, Vector3> = new Map();
    private handleScreenPositions: Map<number, Vector2> = new Map();
    private _cursor: Cursor3D;
    private _snapTypes: SnapType[] = [SnapType.FACE];
    private observableOptions: PointerObservableOptions;
    private _controlsVisible: boolean = true;

    onFinished: () => void;

    get allowedSnapTypes(): SnapType[] {
        return [SnapType.FACE, SnapType.LINE];
    }

    get snapTypes(): SnapType[] {
        return this._snapTypes;
    }

    set snapTypes(value: SnapType[]) {
        this._snapTypes = value;
        if (this.enabled) this._cursor.snapTypes = value;
    }

    get name(): string {
        return ClipPlaneTool.Name;
    }

    set intersectingClipPlanes(value: boolean) {
        this._modelBuilder.intersectingClipPlanes = value;
    }

    get intersectingClipPlanes(): boolean {
        return this._modelBuilder.intersectingClipPlanes;
    }

    set enabled(enabled: boolean) {
        if (this._tapsHandle) {
            this._tapsHandle.unsubscribe();
            this._tapsHandle = null;
            this._cursor.unsubscribe();
        }
        if (!enabled) return;

        this._cursor = this._api.cursor;
        this._cursor.snapTypes = this.snapTypes;
        this._cursor.subscribe();

        const taps = this._inputs.createSnappedTapObservable(this._cursor, this.observableOptions);
        this._tapsHandle = taps.subscribe(event => {
            this._addClipPlane(event);
            this.onFinished();
        });
    }

    get enabled(): boolean {
        return !!this._tapsHandle;
    }

    constructor(
        private _inputs: InputHandler,
        private _api: Api,
        private _modelBuilder: ModelBuilder,
        private _trimbimSettings: TrimbimSettings
    ) {
        this._clipPlanes = _api.renderingManager.clippingPlanes as any as ClipPlane[];

        this._rayCaster = new Raycaster();

        this.observableOptions = {
            button: MouseButton.left,
            touchCount: 1
        };

        this._scissor = loadPointIconTexture(this._api.staticRootUrl + "images/scissors.png");
        this._scissorBg = loadPointIconTexture(this._api.staticRootUrl + "images/icon_bg.png");
        this.startKeyListener();
        this.setupWheelTranslation();
    }

    private setupWheelTranslation(): void {
        const tool = this._api.toolManager.tools.get(ClipPlaneTool);
        let wheelStarted: boolean = false;
        this._api.inputHandler.wheel$.pipe(
            mergeMap(async (event) => {
                if (!wheelStarted && (event.originalEvent as WheelEvent).shiftKey) {
                    this._api.eventDispatcher.dragStart(tool);
                    wheelStarted = true;
                }
                return event;
            }),
            mergeMap(async (e: ScrollEvent) => {
                if (wheelStarted) {
                    for (const cp of this.getClipPlanes()) {
                        if (cp.selected) {
                            const speed = -e.speed * cp.plane.distanceToPoint(this._api.camera.position) * 0.04;
                            const ray = new Ray(
                                cp.travelRay.direction.clone().multiplyScalar(speed).add(cp.position),
                                cp.travelRay.direction.clone().cross(this._api.camera.getWorldDirection(new Vector3())));
                            await cp.translate(ray);
                        }
                    }
                    this._api.camera.callListeners();
                }
            }),
            debounceTime(200),
            tap(() => {
                if (wheelStarted) this._api.eventDispatcher.dragEnd(tool);
                wheelStarted = false;
            })
        ).subscribe();
    }

    get controlsVisible(): boolean {
        return this._controlsVisible;
    }

    set controlsVisible(visible: boolean) {
        this._controlsVisible = visible;
        for (const cp of this._clipPlanes)
            cp.controlsVisible = visible;
    }

    private startKeyListener(): void {
        this._api.inputHandler.keyDown$.subscribe((e: KeyboardEvent) => {
            if (e.code === Key.Delete || e.code === Key.Backspace)
                this.removeSelected();

            if (e.code === Key.Escape && this.enabled)
                this.enabled = false;

            if (e.code === Key.Tab) {
                this.selectNext();
                e.preventDefault();
            }
        });
    }

    private selectNext(): void {
        const planes = this.getClipPlanes();
        for (let i = 0; i < planes.length; i++) {
            if (!planes[(i + 1) % planes.length].selected && planes[i].selected) {
                planes[(i + 1) % planes.length].select();
                planes[i].deselect();
                break;
            }
        }
    }

    private removeSelected(): void {
        for (const cp of this._clipPlanes)
            if (cp.selected) this._remove(cp);
    }

    getClipPlanes(): ClipPlane[] {
        return this._clipPlanes;
    }

    private getModel(): ClipPlaneModel {
        if (this.model) return this.model;

        this.model = new ClipPlaneModel();
        this._api.models.add(this.model);
        this.subscribeToDoubleClick();
        this.subscribeToMovePlanes();
        return this.model;
    }

    private subscribeToDoubleClick(): void {
        const doubleTap = this._inputs.createDoubleTapObservable(this.observableOptions).pipe(
            filter(this._isClipPlane)
        );
        doubleTap.subscribe(event => this.getClipPlane(event).invert());
    }

    private subscribeToMovePlanes(): void {
        const button = MouseButton.left;
        const touchCount = 1;

        let dragStarted = false;
        const moveCallback = (event: PointerInput) => {
            if (!dragStarted) {
                this._api.eventDispatcher.dragStart(this);
                dragStarted = true;
            }
            this._translateClipPlane(event);
        }

        const upCallback = () => {
            dragStarted = false;
            this._inputs.cursor = "";
            this._translatingClipPlane = undefined;
            this._api.eventDispatcher.dragEnd(this);
        };

        const options = {button, touchCount};
        this._inputs.pointerDown$
            .pipe(
                filter(allowInput(options)),
                mergeMap(addIntersection(this._inputs.picker, [this.model])),
                filter(this._isClipPlane),
                tap(e => this._startTranslating(e)),
                switchMap(() =>
                    this._inputs.pointerMove$.pipe(
                        takeUntil(controlsReleased(this._inputs, options))
                    )
                ),
                tap(moveCallback),
                tap(() => this._api.camera.callListeners()),
                switchMap(() => this._inputs.pointerUp$),
                tap(upCallback)
            ).subscribe();
    }

    private getClipPlane(event: PointerInput): ClipPlane {
        if (this._translatingClipPlane) this._translatingClipPlane = undefined;
        if (!event.intersection || !event.intersection.object) return;

        const m = event.intersection.object;
        return m instanceof ClipPlane ? m as ClipPlane : undefined;
    }

    public add(position: Vector3, normal: Vector3, color?: Color, origin?: any): ClipPlane {
        const clipPlane = new ClipPlane(
            position, normal,
            this._api.models.worldBoundingBox,
            this._scissor,
            this._scissorBg,
            this._api.container,
            this._api.camera,
            color || this._trimbimSettings.clipPlaneColor,
            this._api,
            this._api.renderingManager
        );

        clipPlane.origin = origin;
        clipPlane.controlsVisible = this._controlsVisible;

        this._clipPlanes.push(clipPlane);
        this.getModel().add(clipPlane);

        this.handleOriginalWorldPositions.set(clipPlane.handle.id, clipPlane.position);

        this._modelBuilder.enableClipPlaneCuts();
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this._api.camera.callListeners(); // update clip planes in WorkerCamera
        this._api.eventDispatcher.dispatch(new CustomEvent(ClipPlaneEventName.Added, { detail: clipPlane }));
        return clipPlane;
    }

    public remove(plane: Plane): void {
        const clipPlane = this._clipPlanes.find(cp => cp.plane.equals(plane));
        this._remove(clipPlane);
    }

    public removeById(id: number): void {
        const clipPlane = this._clipPlanes.find(p => p.id === id);
        this._remove(clipPlane);
    }

    private _remove(clipPlane: ClipPlane): void {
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

    private _isClipPlane = (event: PointerInput) => {
        const cp = this.getClipPlane(event);
        return !!cp && !cp.isRotating();
    }

    private _addClipPlane(event: PointerInput): PointerInput {
        let position: Vector3;
        let normal: Vector3;
        if (this._cursor.intersection.snapLineStart) {
            position = this._cursor.intersection.point.clone();
            normal = this._cursor.intersection.snapLineEnd.clone().sub(this._cursor.intersection.snapLineStart).normalize();
            if (normal.dot(this._api.camera.position.clone().sub(position)) > 0) normal.negate();
        }
        else if (this._cursor.intersection.normal) {
            position = this._cursor.intersection.point.clone().add(this._cursor.intersection.normal.clone().multiplyScalar(0.01));
            normal = this._cursor.intersection.normal.clone().negate();
        }

        const cp = this.add(position, normal);
        cp.intersection = this._cursor.intersection;
        return event;
    }

    clear(): void {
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

    private _startTranslating(event: PointerInput): PointerInput {
        this._api.inputHandler.cursor = "grabbing";
        const clipPlane = this.getClipPlane(event);

        if (clipPlane)
            this._translatingClipPlane = clipPlane;
        return event;
    }

    private async _translateClipPlane(event: PointerInput): Promise<PointerInput> {
        this._api.inputHandler.cursor = "grabbing";
        const point = screenPositionToRayTracePoint(event, this._api.container);
        this._rayCaster.setFromCamera(point, this._api.camera);
        await this._translatingClipPlane.translate(this._rayCaster.ray);
        return event;
    }
}


