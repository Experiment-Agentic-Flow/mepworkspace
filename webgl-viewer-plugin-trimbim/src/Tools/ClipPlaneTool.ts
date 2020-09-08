import {
    addIntersection,
    allowInput,
    BehaviorOptions,
    controlsReleased,
    InputHandler,
    isInteractive,
    PointerInput,
    tapBehavior
} from "@technology/webgl-viewer/dist/esnext/Viewer/InputHandler";

import { screenPositionToRayTracePoint } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/Picker";

import { closestPointBetweenRays, makeIterator } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";

import { ClipPlane } from "./ClipPlane";
import { ModelBuilder } from "../Model/ModelBuilder";
import {
    MouseButton,
    Plane,
    ToolName,
} from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Api } from "@technology/webgl-viewer/dist/esnext/Viewer/Api";

import { Cursor3D } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/Cursor3D";
import {
    ClampToEdgeWrapping,
    DoubleSide,
    LinearFilter,
    Material,
    Mesh,
    Ray,
    Raycaster,
    Texture,
    TextureLoader,
    Vector3
} from "three";
import { Subscription } from "rxjs";
import { filter, mergeMap, switchMap, takeUntil, tap } from "rxjs/operators";
import { ClipPlaneEventName, ClipPlaneTool as IClipPlaneTool } from "../interfaces";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";

export class ClipPlaneTool implements IClipPlaneTool {
    private readonly _scissorBw: Texture;

    private readonly _clipPlanes: ClipPlane[] = [];

    private _tapsHandle: Subscription;
    private _intersectionPoint: Vector3;
    private _rayCaster: Raycaster;
    private _selectedClipPlane: ClipPlane;
    private _cursor3D: Cursor3D;

    onFinished: () => void;

    get name(): ToolName {
        return "clipPlanes";
    }

    set intersectingClipPlanes(value: boolean) {
        this._modelBuilder.intersectingClipPlanes = value;
    }

    get intersectingClipPlanes(): boolean {
        return this._modelBuilder.intersectingClipPlanes;
    }

    get length(): number {
        return this._clipPlanes.length;
    }

    [Symbol.iterator] = () => makeIterator(this._clipPlanes, cp => cp);

    constructor(
        private _inputs: InputHandler,
        private _api: Api,
        private _modelBuilder: ModelBuilder
    ) {
        this._modelBuilder.clipPlanes = this._clipPlanes;

        const button = MouseButton.left;
        const touchCount = 1;

        const downCallback = (event: PointerInput) => this._selectCliplane(event);
        const moveCallback = (event: PointerInput) => this._translateClipPlane(event);
        const upCallback = () => {
            this._inputs.cursor = "";
            this.clipPlaneHighLight = false;
        };

        _inputs.pointerDown$
            .pipe(
                filter(allowInput(button, touchCount)),
                mergeMap(addIntersection(_inputs.picker, this._clipPlanes)),
                filter(this._isClipPlane),
                tap(downCallback),
                switchMap(() =>
                    _inputs.pointerMove$.pipe(
                        takeUntil(controlsReleased(_inputs, button, touchCount))
                    )
                ),
                tap(moveCallback),
                tap(() => _api.camera.next(_api.camera.value)),
                switchMap(() => _inputs.pointerUp$),
                tap(upCallback)
            )
            .subscribe();

        this._rayCaster = new Raycaster();

        this._scissorBw = new TextureLoader().load(
            this._api.staticRootUrl + "images/scissors.png",
            () => {
                this._api.renderingManager.redraw();
            }
        );

        this._scissorBw.wrapS = ClampToEdgeWrapping;
        this._scissorBw.wrapT = ClampToEdgeWrapping;
        this._scissorBw.minFilter = LinearFilter;
    }

    set enabled(enabled: boolean) {
        if (this._tapsHandle) {
            this._tapsHandle.unsubscribe();
            this._tapsHandle = null;
            this._cursor3D.unsubscribe();
            this._cursor3D = null;
        }
        if (!enabled) return;

        const behaviorOptions: BehaviorOptions = {
            button: MouseButton.left,
            touchCount: 1
        };
        const taps = tapBehavior(this._inputs, behaviorOptions);
        this._tapsHandle = taps
            .pipe(mergeMap(e => this._cursor3D.calculateIntersection(e)))
            .subscribe(event => {
                this._addClipPlane(event);
                this.onFinished();
            });

        this._cursor3D = this._api.cursor;
        this._cursor3D.subscribe([SnapType.SURFACE, SnapType.EDGE]);
    }

    get enabled(): boolean {
        return !!this._tapsHandle;
    }

    private getClipPlane(event: PointerInput): ClipPlane {
        const m = event.intersection.model;
        return m instanceof ClipPlane ? m as ClipPlane : null;
    }

    public add(plane: Plane): void {
        const clipPlane = new ClipPlane(
            new Vector3(plane.coplanarPoint.x, plane.coplanarPoint.y, plane.coplanarPoint.z),
            new Vector3(plane.normal.x, plane.normal.y, plane.normal.z),
            this._api.models.worldBoundingBox.value,
            this._scissorBw,
            this._api.container,
            this._api.camera,
            this._api.settings,
            this._api.renderingManager
        );

        this._clipPlanes.push(clipPlane);
        this._api.models.add(clipPlane);

        this._modelBuilder.setMeshMaterialsSidedness(DoubleSide, true);
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this._api.renderingManager.redraw();
        this._api.eventDispatcher.dispatch(new CustomEvent(ClipPlaneEventName.Added, { detail: clipPlane }));
    }

    public remove(plane: Plane): void {
        const clipPlane = this._clipPlanes.find(clipPlane => {
            return (
                clipPlane.coplanarPoint.x === plane.coplanarPoint.x &&
                clipPlane.coplanarPoint.y === plane.coplanarPoint.y &&
                clipPlane.coplanarPoint.z === plane.coplanarPoint.z &&
                clipPlane.plane.normal.x === plane.normal.x &&
                clipPlane.plane.normal.y === plane.normal.y &&
                clipPlane.plane.normal.z === plane.normal.z
            );
        });
        this._remove(clipPlane);
    }

    public removeById(id: number): void {
        const clipPlane = this._clipPlanes.find(p => p.id === id);
        this._remove(clipPlane);
    }

    private _remove(clipPlane: ClipPlane): void {
        if (clipPlane) {
            this._clipPlanes.splice(this._clipPlanes.indexOf(clipPlane), 1);
            this._api.models.remove(clipPlane);
            this._api.renderingManager.redraw();
        }
        if (this._clipPlanes.length === 0) {
            this._modelBuilder.restoreMeshMaterialsSidedness();
            this._api.renderingManager.renderer.localClippingEnabled = false;
            this._api.renderingManager.redraw();
        }
    }

    private _isClipPlane = (event: PointerInput) =>
        isInteractive(event) && !!this.getClipPlane(event);

    private _addClipPlane(event: PointerInput): PointerInput {
        this.add({
            coplanarPoint: this._cursor3D.normal.clone().multiplyScalar(0.01).add(this._cursor3D.position()),
            normal: this._cursor3D.normal.clone().negate()
        });
        return event;
    }

    clear(): void {
        for (const plane of this._clipPlanes)
            this._api.models.remove(plane);

        this._clipPlanes.length = 0;
        this._modelBuilder.restoreMeshMaterialsSidedness();
        this._api.renderingManager.renderer.localClippingEnabled = false;
        this._api.camera.next(this._api.camera.value);
    }

    private _selectCliplane(event: PointerInput): PointerInput {
        this._api.inputHandler.cursor = "grabbing";

        const clipPlane = this.getClipPlane(event);

        if (clipPlane) {
            this._selectedClipPlane = clipPlane;
            this.clipPlaneHighLight = true;
        }

        return event;
    }

    private _translateClipPlane(event: PointerInput): PointerInput {
        this._api.inputHandler.cursor = "grabbing";

        const point = screenPositionToRayTracePoint(event, this._api.container);
        this._rayCaster.setFromCamera(point, this._api.camera.value);

        const copy = new Ray().copy(this._selectedClipPlane.userData.travelRay);
        this._intersectionPoint = closestPointBetweenRays(copy, this._rayCaster.ray);

        this._selectedClipPlane.position.copy(this._intersectionPoint);
        this._selectedClipPlane.constant = -this._selectedClipPlane.normal.dot(
            this._intersectionPoint
        );

        return event;
    }

    private set clipPlaneHighLight(visible: boolean) {
        if (this._selectedClipPlane) {
            const surface = <Mesh>this._selectedClipPlane.children[1];
            (surface.material as Material).opacity = visible ? 0.3 : 0.0;
            (surface.material as Material).needsUpdate = true;
            this._api.renderingManager.redraw();
        }
    }
}
