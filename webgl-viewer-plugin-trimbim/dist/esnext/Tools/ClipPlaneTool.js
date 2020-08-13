import { addIntersection, allowInput, controlsReleased, isInteractive, tapBehavior } from "@technology/webgl-viewer/dist/esnext/Viewer/InputHandler";
import { screenPositionToRayTracePoint } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/Picker";
import { closestPointBetweenRays, makeIterator } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { ClipPlane } from "./ClipPlane";
import { ClampToEdgeWrapping, DoubleSide, LinearFilter, Ray, Raycaster, TextureLoader, Vector3 } from "three";
import { filter, mergeMap, switchMap, takeUntil, tap } from "rxjs/operators";
export class ClipPlaneTool {
    constructor(_inputs, _api, _modelBuilder) {
        this._inputs = _inputs;
        this._api = _api;
        this._modelBuilder = _modelBuilder;
        this._clipPlanes = [];
        this[Symbol.iterator] = () => makeIterator(this._clipPlanes, cp => cp);
        this._isClipPlane = (event) => isInteractive(event) && !!this.getClipPlane(event);
        this._modelBuilder.clipPlanes = this._clipPlanes;
        const button = 0 /* left */;
        const touchCount = 1;
        const downCallback = (event) => this._selectCliplane(event);
        const moveCallback = (event) => this._translateClipPlane(event);
        const upCallback = () => {
            this._inputs.cursor = "";
            this.clipPlaneHighLight = false;
        };
        _inputs.pointerDown$
            .pipe(filter(allowInput(button, touchCount)), mergeMap(addIntersection(_inputs.picker, this._clipPlanes)), filter(this._isClipPlane), tap(downCallback), switchMap(() => _inputs.pointerMove$.pipe(takeUntil(controlsReleased(_inputs, button, touchCount)))), tap(moveCallback), tap(() => _api.camera.next(_api.camera.value)), switchMap(() => _inputs.pointerUp$), tap(upCallback))
            .subscribe();
        this._rayCaster = new Raycaster();
        this._scissorBw = new TextureLoader().load(this._api.staticRootUrl + "images/scissors.png", () => {
            this._api.renderingManager.redraw();
        });
        this._scissorBw.wrapS = ClampToEdgeWrapping;
        this._scissorBw.wrapT = ClampToEdgeWrapping;
        this._scissorBw.minFilter = LinearFilter;
    }
    get name() {
        return "clipPlanes";
    }
    set intersectingClipPlanes(value) {
        this._modelBuilder.intersectingClipPlanes = value;
    }
    get intersectingClipPlanes() {
        return this._modelBuilder.intersectingClipPlanes;
    }
    get length() {
        return this._clipPlanes.length;
    }
    set enabled(enabled) {
        if (this._tapsHandle) {
            this._tapsHandle.unsubscribe();
            this._tapsHandle = null;
            this._cursor3D.unsubscribe();
            this._cursor3D = null;
        }
        if (!enabled)
            return;
        const behaviorOptions = {
            button: 0 /* left */,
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
        this._cursor3D.subscribe([0 /* SURFACE */, 1 /* EDGE */]);
    }
    get enabled() {
        return !!this._tapsHandle;
    }
    getClipPlane(event) {
        const m = event.intersection.model;
        return m instanceof ClipPlane ? m : null;
    }
    add(plane) {
        const clipPlane = new ClipPlane(new Vector3(plane.coplanarPoint.x, plane.coplanarPoint.y, plane.coplanarPoint.z), new Vector3(plane.normal.x, plane.normal.y, plane.normal.z), this._api.models.worldBoundingBox.value, this._scissorBw, this._api.container, this._api.camera, this._api.settings, this._api.renderingManager);
        this._clipPlanes.push(clipPlane);
        this._api.models.add(clipPlane);
        this._modelBuilder.setMeshMaterialsSidedness(DoubleSide, true);
        this._api.renderingManager.renderer.localClippingEnabled = true;
        this._api.renderingManager.redraw();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplaneadded" /* Added */, { detail: clipPlane }));
    }
    remove(plane) {
        const clipPlane = this._clipPlanes.find(clipPlane => {
            return (clipPlane.coplanarPoint.x === plane.coplanarPoint.x &&
                clipPlane.coplanarPoint.y === plane.coplanarPoint.y &&
                clipPlane.coplanarPoint.z === plane.coplanarPoint.z &&
                clipPlane.plane.normal.x === plane.normal.x &&
                clipPlane.plane.normal.y === plane.normal.y &&
                clipPlane.plane.normal.z === plane.normal.z);
        });
        this._remove(clipPlane);
    }
    removeById(id) {
        const clipPlane = this._clipPlanes.find(p => p.id === id);
        this._remove(clipPlane);
    }
    _remove(clipPlane) {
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
    _addClipPlane(event) {
        this.add({
            coplanarPoint: this._cursor3D.normal.clone().multiplyScalar(0.01).add(this._cursor3D.position()),
            normal: this._cursor3D.normal.clone().negate()
        });
        return event;
    }
    clear() {
        for (const plane of this._clipPlanes)
            this._api.models.remove(plane);
        this._clipPlanes.length = 0;
        this._modelBuilder.restoreMeshMaterialsSidedness();
        this._api.renderingManager.renderer.localClippingEnabled = false;
        this._api.camera.next(this._api.camera.value);
    }
    _selectCliplane(event) {
        this._api.inputHandler.cursor = "grabbing";
        const clipPlane = this.getClipPlane(event);
        if (clipPlane) {
            this._selectedClipPlane = clipPlane;
            this.clipPlaneHighLight = true;
        }
        return event;
    }
    _translateClipPlane(event) {
        this._api.inputHandler.cursor = "grabbing";
        const point = screenPositionToRayTracePoint(event, this._api.container);
        this._rayCaster.setFromCamera(point, this._api.camera.value);
        const copy = new Ray().copy(this._selectedClipPlane.userData.travelRay);
        this._intersectionPoint = closestPointBetweenRays(copy, this._rayCaster.ray);
        this._selectedClipPlane.position.copy(this._intersectionPoint);
        this._selectedClipPlane.constant = -this._selectedClipPlane.normal.dot(this._intersectionPoint);
        return event;
    }
    set clipPlaneHighLight(visible) {
        if (this._selectedClipPlane) {
            const surface = this._selectedClipPlane.children[1];
            surface.material.opacity = visible ? 0.3 : 0.0;
            surface.material.needsUpdate = true;
            this._api.renderingManager.redraw();
        }
    }
}
//# sourceMappingURL=ClipPlaneTool.js.map