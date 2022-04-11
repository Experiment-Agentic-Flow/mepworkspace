import { DoubleSide, Group, MeshBasicMaterial, Points, RingGeometry, Vector2, Vector3, Scene, BufferGeometry } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial";
import { MeshLine } from "../CustomObjects/MeshLine";
import { createPointIconMaterial, createScreenStaticSizeMesh, loadPointIconTexture } from "../Helpers/utils";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry";
import { BufferAttribute } from "three";
export class Cursor3D {
    constructor(_api) {
        this._api = _api;
        this.snapTypes = [2 /* POINT */, 1 /* LINE */, 0 /* FACE */];
        this.normal = new Vector3();
        this.createCursors();
        this.createRenderPass();
        this.cursor = this.faceCursor;
        this.initNavigationIntegration();
    }
    createCursors() {
        const pointsGeometry = new BufferGeometry();
        pointsGeometry.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0]), 3));
        // Surface
        const markerMaterial = createPointIconMaterial(loadPointIconTexture(this._api.staticRootUrl + "images/snap_face.png"), 15);
        this.faceCursor = new Group();
        const points = new Points(pointsGeometry, markerMaterial);
        points.renderOrder = 1;
        this.faceCursor.add(points);
        const material = new MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, opacity: 0.3, side: DoubleSide });
        const ringGeometry = new RingGeometry(2, 2.25, 4);
        ringGeometry.translate(0, 0, 0.01);
        ringGeometry.rotateZ(Math.PI / 4);
        const ringMesh = createScreenStaticSizeMesh(ringGeometry, material, this._api);
        this.faceCursor.add(ringMesh);
        this.faceCursor.renderOrder = 1;
        // Point
        this.pointCursor = new Points(pointsGeometry, createPointIconMaterial(loadPointIconTexture(this._api.staticRootUrl + "images/snap_point.png"), 15));
        // Line
        this.lineCursor = new Points(pointsGeometry, createPointIconMaterial(loadPointIconTexture(this._api.staticRootUrl + "images/snap_edge.png"), 15));
        this.lineHighlight = new MeshLine(new LineGeometry(), new LineMaterial({ linewidth: 3, color: 0xffffff, opacity: 0.3, depthTest: false, depthWrite: false, transparent: true }));
    }
    createRenderPass() {
        this.renderPass = new RenderPass(new Scene(), this._api.camera);
        this.renderPass.clear = false;
        this._api.renderingManager.composer.addPassAfterAntialiasing(this.renderPass);
    }
    initNavigationIntegration() {
        this._api.eventDispatcher.subscribe("navigationstart" /* NavigationStart */, () => {
            this.cursor.visible = false;
            this.lineHighlight.visible = false;
            this.isNavigating = true;
        });
        this._api.eventDispatcher.subscribe("navigationend" /* NavigationEnd */, () => {
            this.isNavigating = false;
        });
    }
    subscribe(onMove) {
        let lastEvent;
        let lastCalculatedEvent;
        let lastEventTime = 0;
        this._moveSubscription = this._api.inputHandler.pointerMove$
            .subscribe(async (e) => {
            if (!this.isNavigating) {
                this.cursor.visible = true;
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
        this.lineCursor.visible = false;
        this.renderPass.scene.add(this.lineCursor);
        this.lineHighlight.visible = false;
        this.renderPass.scene.add(this.lineHighlight);
        this._api.renderingManager.redraw();
    }
    unsubscribe() {
        if (!this._moveSubscription)
            return;
        this._moveSubscription.unsubscribe();
        this._moveSubscription = undefined;
        clearInterval(this.intervalId);
        this.renderPass.scene.remove(this.faceCursor);
        this.renderPass.scene.remove(this.pointCursor);
        this.renderPass.scene.remove(this.lineCursor);
        this.renderPass.scene.remove(this.lineHighlight);
        this._api.renderingManager.redraw();
    }
    async calculateIntersection(event) {
        event.intersection = await this._api.picker.pickSnapped(new Vector2(event.x, event.y), this.snapTypes);
        this.intersection = event.intersection;
        const intersection = this.intersection;
        this.cursor.visible = false;
        if (intersection) {
            this.cursor = intersection.snapType === 2 /* POINT */ ? this.pointCursor :
                intersection.snapType === 1 /* LINE */ ? this.lineCursor :
                    this.faceCursor;
            this.cursor.position.copy(intersection.point);
            if (intersection.normal) {
                this.normal.copy(this._api.camera.position).sub(intersection.point);
                const dot = this.normal.dot(intersection.normal);
                this.normal.copy(intersection.normal);
                if (dot < 0)
                    this.normal.negate();
                this.cursor.lookAt(this.normal.clone().add(intersection.point));
            }
            this.lineHighlight.visible = !!intersection.snapLineStart && !this.isNavigating;
            if (intersection.snapLineStart) {
                this.lineHighlight.position.copy(intersection.snapLineStart);
                this.lineHighlight.update([new Vector3(), intersection.snapLineEnd.clone().sub(intersection.snapLineStart)]);
            }
            this.cursor.updateMatrix();
            this.cursor.visible = !this.isNavigating;
        }
        this._api.renderingManager.redraw(false);
        return event;
    }
}
//# sourceMappingURL=Cursor3D.js.map