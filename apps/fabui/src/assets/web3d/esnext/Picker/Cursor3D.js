import { DoubleSide, Group, MeshBasicMaterial, RingGeometry, Scene, Vector2, Vector3 } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { MeshLine } from "../CustomObjects/MeshLine.js";
import { createMeshPointIconMaterial, createScreenStaticSizeMesh, loadPointIconTexture } from "../Helpers/utils.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { MeshLineGeometry } from "../CustomObjects/MeshLineGeometry.js";
import { MeshPoints } from "../CustomObjects/MeshPoints.js";
import { MeshPointsGeometry } from "../CustomObjects/MeshPointsGeometry.js";
import { Vector3Const } from "../Helpers/common-utils.js";
import { worldToScreenPoint } from "../Picker/Picker.js";
export class Cursor3D {
    _api;
    _moveSubscription;
    intervalId;
    faceCursor;
    pointCursor;
    centerCursor;
    lineCursor;
    lineHighlight;
    cursor;
    faceMesh;
    renderPassBeforeAA;
    renderPass;
    isNavigating;
    element;
    tooltipTimer = null;
    lastIntersection;
    tooltipFormatter; // tool-level formatter
    snapTypes = [4 /* SnapType.CENTER_POINT */, 3 /* SnapType.CENTER_LINE */, 2 /* SnapType.POINT */, 1 /* SnapType.LINE */, 0 /* SnapType.FACE */];
    intersection;
    snapTypeTexts = new Map([
        [0 /* SnapType.FACE */, "Face"],
        [1 /* SnapType.LINE */, "Line"],
        [2 /* SnapType.POINT */, "Point"],
        [3 /* SnapType.CENTER_LINE */, "Center Line"],
        [4 /* SnapType.CENTER_POINT */, "Center Point"],
        [5 /* SnapType.CONTROL_POINT */, "Control Point"],
        [6 /* SnapType.MIDPOINT */, "Midpoint"],
        [7 /* SnapType.PERPENDICUAR_POINT */, "Perpendicular Point"],
        [8 /* SnapType.INTERSECTION_POINT */, "Intersection Point"]
    ]);
    normal = new Vector3();
    createCursors() {
        const pointsGeometry = new MeshPointsGeometry();
        pointsGeometry.setPositions(new Float32Array([0, 0, 0]));
        // Surface
        const markerMaterial = createMeshPointIconMaterial(this._api, loadPointIconTexture(this._api.staticRootUrl + "images/snap_face.png"), 16);
        this.faceCursor = new Group();
        const points = new MeshPoints(pointsGeometry, markerMaterial, this._api.camera, this._api.container);
        this.faceCursor.add(points);
        const material = new MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, opacity: 0.3, side: DoubleSide });
        const ringGeometry = new RingGeometry(1.75, 2, 32);
        ringGeometry.translate(0, 0, 0.01);
        ringGeometry.rotateZ(Math.PI / 4);
        this.faceMesh = createScreenStaticSizeMesh(ringGeometry, material, this._api);
        this.faceMesh.visible = false;
        // Point
        this.pointCursor = new MeshPoints(pointsGeometry, createMeshPointIconMaterial(this._api, loadPointIconTexture(this._api.staticRootUrl + "images/snap_point.png"), 16), this._api.camera, this._api.container);
        // Center point
        this.centerCursor = new MeshPoints(pointsGeometry, createMeshPointIconMaterial(this._api, loadPointIconTexture(this._api.staticRootUrl + "images/snap_midpoint.png"), 16), this._api.camera, this._api.container);
        // Line
        this.lineCursor = new MeshPoints(pointsGeometry, createMeshPointIconMaterial(this._api, loadPointIconTexture(this._api.staticRootUrl + "images/snap_edge.png"), 16), this._api.camera, this._api.container);
        this.lineHighlight = new MeshLine(new MeshLineGeometry(), new LineMaterial({ linewidth: 3, color: 0xffffff, opacity: 0.3, depthTest: false, depthWrite: false, transparent: true }));
    }
    createRenderPass() {
        this.renderPass = new RenderPass(new Scene(), this._api.camera);
        this.renderPass.clear = false;
        this._api.renderingManager.composer.addPassAfterAntialiasing(this.renderPass);
        this.renderPassBeforeAA = new RenderPass(new Scene(), this._api.camera);
        this.renderPassBeforeAA.clear = false;
        this._api.renderingManager.composer.addPassBeforeAntialiasing(this.renderPassBeforeAA);
    }
    constructor(_api) {
        this._api = _api;
        this.createRenderPass();
        this.createCursors();
        this.cursor = this.faceCursor;
        this.initNavigationIntegration();
        this.initTooltip();
    }
    initTooltip() {
        // Create tooltip DOM element only if it doesn't exist
        if (!this.element) {
            this.element = document.createElement("div");
            this.element.textContent = "";
            this.element.style.textAlign = "center";
            this.element.style.display = "inline-block";
            this.element.style.position = "absolute";
            this.element.style.backgroundColor = "#585c65";
            this.element.style.color = "#fff";
            this.element.style.padding = "0.25rem 0.5rem";
            this.element.style.borderRadius = "0.25rem";
            this.element.style.fontSize = "0.875rem"; // 14px
            this.element.style.maxWidth = "20rem";
            this.element.style.pointerEvents = "none";
            this.element.style.whiteSpace = "normal";
            this._api.container.appendChild(this.element); // Append to shadow DOM
        }
    }
    initNavigationIntegration() {
        this._api.eventDispatcher.subscribe("navigationstart" /* Web3DEventName.NavigationStart */, () => {
            this.cursor.visible = false;
            this.faceMesh.visible = false;
            this.lineHighlight.visible = false;
            this.hideTooltip();
            this.isNavigating = true;
        });
        this._api.eventDispatcher.subscribe("navigationend" /* Web3DEventName.NavigationEnd */, () => {
            this.isNavigating = false;
        });
    }
    isSubscribed() {
        return !!this._moveSubscription;
    }
    subscribe(onMove) {
        this.unsubscribe();
        // Ensure tooltip element exists when subscribing
        this.initTooltip();
        let lastEvent;
        let lastCalculatedEvent;
        let lastEventTime = 0;
        this._moveSubscription = this._api.inputHandler.pointerMove$
            .subscribe(async (e) => {
            if (!this.isNavigating) {
                lastEvent = e;
                lastEventTime = performance.now();
                // avoid flooding trimbim worker message queue
                if (!this._api.picker.pickerBusy) {
                    lastCalculatedEvent = e;
                    await this.calculateIntersection(e);
                    if (onMove)
                        onMove();
                }
            }
        });
        this.intervalId = setInterval(async () => {
            // if picker was busy during last move event, recalculate
            if (!this.isNavigating && lastCalculatedEvent !== lastEvent && performance.now() > lastEventTime + 200) {
                lastCalculatedEvent = lastEvent;
                await this.calculateIntersection(lastEvent);
                if (onMove)
                    onMove();
            }
        }, 200);
        this.faceCursor.visible = false;
        this.renderPass.scene.add(this.faceCursor);
        this.pointCursor.visible = false;
        this.renderPass.scene.add(this.pointCursor);
        this.centerCursor.visible = false;
        this.renderPass.scene.add(this.centerCursor);
        this.lineCursor.visible = false;
        this.renderPass.scene.add(this.lineCursor);
        this.renderPassBeforeAA.scene.add(this.lineHighlight);
        this.lineHighlight.visible = false;
        this.renderPassBeforeAA.scene.add(this.faceMesh);
        this.faceMesh.visible = false;
        this._api.renderingManager.redraw();
    }
    unsubscribe() {
        if (!this._moveSubscription)
            return;
        this.hideTooltip();
        this._moveSubscription.unsubscribe();
        this._moveSubscription = undefined;
        clearInterval(this.intervalId);
        this.renderPass.scene.remove(this.faceCursor);
        this.renderPass.scene.remove(this.pointCursor);
        this.renderPass.scene.remove(this.centerCursor);
        this.renderPass.scene.remove(this.lineCursor);
        this.renderPassBeforeAA.scene.remove(this.lineHighlight);
        this.renderPassBeforeAA.scene.remove(this.faceMesh);
        this.clearTooltipTimer();
        this._api.renderingManager.redraw();
    }
    async calculateIntersection(event) {
        this.hideTooltip();
        event.intersection = await this._api.picker.pickSnapped(new Vector2(event.x, event.y), this.snapTypes);
        this.intersection = event.intersection;
        const intersection = this.intersection;
        this.cursor.visible = false;
        this.faceMesh.visible = false;
        this.lineHighlight.visible = false;
        if (intersection) {
            switch (intersection.snapType) {
                case 4 /* SnapType.CENTER_POINT */:
                case 3 /* SnapType.CENTER_LINE */:
                case 5 /* SnapType.CONTROL_POINT */:
                case 6 /* SnapType.MIDPOINT */:
                case 7 /* SnapType.PERPENDICUAR_POINT */:
                case 8 /* SnapType.INTERSECTION_POINT */:
                    this.cursor = this.centerCursor;
                    break;
                case 1 /* SnapType.LINE */:
                    this.cursor = this.lineCursor;
                    break;
                case 0 /* SnapType.FACE */:
                    this.cursor = this.faceCursor;
                    break;
                case 2 /* SnapType.POINT */:
                    this.cursor = this.pointCursor;
                    break;
            }
            this.showTooltip(event);
            this.cursor.position.copy(intersection.point);
            this.faceMesh.visible = !this.isNavigating && !!intersection.normal && this.cursor === this.faceCursor;
            if (this.faceMesh.visible) {
                this.normal.copy(this._api.camera.position).sub(intersection.point);
                const dot = this.normal.dot(intersection.normal);
                this.normal.copy(intersection.normal);
                if (dot < 0)
                    this.normal.negate();
                this.faceMesh.quaternion.setFromUnitVectors(Vector3Const.down, this.normal);
                this.faceMesh.position.copy(intersection.point);
            }
            this.lineHighlight.visible = !!intersection.snapLineStart && !this.isNavigating;
            if (intersection.snapLineStart) {
                this.lineHighlight.position.copy(intersection.snapLineStart);
                this.lineHighlight.update([new Vector3(), intersection.snapLineEnd.clone().sub(intersection.snapLineStart)]);
            }
            this.cursor.updateMatrix();
            this.cursor.visible = !this.isNavigating;
        }
        else {
            this.hideTooltip();
        }
        this._api.renderingManager.redraw(false);
        return event;
    }
    showTooltip(event) {
        // Check viewer settings instead of internal config
        const settings = this._api.settingsDispatcher.settings;
        const snapTooltipConfig = settings.snapTooltipConfig;
        if (!snapTooltipConfig || !snapTooltipConfig.enabled || this.isNavigating || !this._moveSubscription)
            return;
        this.clearTooltipTimer();
        this.lastIntersection = event ? { event } : null;
        this.tooltipTimer = setTimeout(() => {
            if (!this.lastIntersection || !this.intersection)
                return;
            // Generate tooltip text based on current intersection
            const snapType = this.intersection.snapType;
            let tooltipText = this.snapTypeTexts.get(snapType) || "";
            // Apply custom formatter if available
            if (this.tooltipFormatter) {
                tooltipText = this.tooltipFormatter(tooltipText, snapType); // Tool-level formatter
            }
            else if (settings.snapTooltipConfig.formatter) {
                tooltipText = settings.snapTooltipConfig.formatter(tooltipText, snapType); // App-level formatter
            }
            if (tooltipText === "")
                return;
            this.element.textContent = tooltipText;
            this.element.style.display = "inline-block";
            // Get canvas dimensions from the container
            const canvasRect = this._api.container.getBoundingClientRect();
            const canvasWidth = canvasRect.width;
            const canvasHeight = canvasRect.height;
            // Convert 3D point (intersection point) to screen coordinates
            const screenPosition = worldToScreenPoint(this.intersection.point, this._api.camera, canvasWidth, canvasHeight);
            if (event) {
                const tooltipOffset = 15;
                let left = screenPosition.x + tooltipOffset;
                let top = screenPosition.y - tooltipOffset;
                this.element.style.left = `${left}px`;
                this.element.style.top = `${top}px`;
            }
        }, snapTooltipConfig.delay || 200);
    }
    clearTooltipTimer() {
        if (this.tooltipTimer !== null) {
            clearTimeout(this.tooltipTimer);
            this.tooltipTimer = null;
        }
    }
    hideTooltip() {
        this.clearTooltipTimer();
        this.lastIntersection = null;
        this.element.style.display = "none";
    }
}
//# sourceMappingURL=Cursor3D.js.map