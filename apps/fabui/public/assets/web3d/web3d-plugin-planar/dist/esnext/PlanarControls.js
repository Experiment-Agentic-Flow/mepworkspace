import { SinglePointerTool } from "@technology/web3d/dist/esnext/Tools/SinglePointerTool.js";
import { MathUtils, Vector3 } from "three";
import { Vector3Const } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
export class PlanarControls extends SinglePointerTool {
    static get Name() { return "planarControls"; }
    #inputs;
    #camera;
    #dragObservable;
    #pinchObservable;
    #dragHandle;
    #zoomHandle;
    #pinchHandle;
    #isUserInteracting = false;
    #origLon = undefined;
    #origLat = undefined;
    #lon = 0;
    #lat = 0;
    #onPointerDownPointerX = 0;
    #onPointerDownPointerY = 0;
    #onPointerDownLon = 0;
    #onPointerDownLat = 0;
    #degreesToRadians = Math.PI / 180;
    #minFov = 12.5;
    #maxFov = 137.5;
    #fovRangeX = 180;
    #fovRangeY = 90;
    get name() {
        return PlanarControls.Name;
    }
    constructor(api) {
        super();
        this.#inputs = api.inputHandler;
        this.#camera = api.camera;
        this.mouseButton = 0 /* MouseButton.left */;
        this.touchCount = 1;
        this.#dragObservable = this.#inputs.createDragObservable(this.observableOptions, e => this.#downCallback(e), e => this.#moveCallback(e), e => this.#upCallback(e));
        let pinchPrevDistance;
        this.#pinchObservable = this.#inputs.createPinchObservable((e, d) => pinchPrevDistance = d, (e, d) => {
            // Use the center point between the two touch points for pinch zoom
            const touchEvent = e.originalEvent;
            const centerX = (touchEvent.touches[0].clientX + touchEvent.touches[1].clientX) / 2;
            const centerY = (touchEvent.touches[0].clientY + touchEvent.touches[1].clientY) / 2;
            this.#zoomCallback((pinchPrevDistance - d) * 0.1, centerX, centerY);
            pinchPrevDistance = d;
            return e;
        });
    }
    set enabled(enabled) {
        if (this.#dragHandle) {
            this.#dragHandle.unsubscribe();
            this.#dragHandle = null;
            this.#zoomHandle.unsubscribe();
            this.#pinchHandle.unsubscribe();
        }
        if (!enabled)
            return;
        this.#dragHandle = this.#dragObservable.subscribe();
        this.#zoomHandle = this.#inputs.zoom$.subscribe((e) => this.#zoomCallback(e.speed, e.x, e.y));
        this.#pinchHandle = this.#pinchObservable.subscribe();
        this.#lat = Math.PI / 2;
        this.#lon = 0;
        this.#origLat = undefined;
        this.#origLon = undefined;
        this.#updateCamera();
    }
    get enabled() {
        return !!this.#dragHandle;
    }
    set fovRangeX(fov) {
        this.#fovRangeX = fov;
    }
    get fovRangeX() {
        return this.#fovRangeX;
    }
    set fovRangeY(fov) {
        this.#fovRangeY = fov;
    }
    get fovRangeY() {
        return this.#fovRangeY;
    }
    set minFov(fov) {
        this.#minFov = fov;
    }
    get minFov() {
        return this.#minFov;
    }
    set maxFov(fov) {
        this.#maxFov = fov;
    }
    get maxFov() {
        return this.#maxFov;
    }
    lookAt(target) {
        this.#camera.lookAt(target);
    }
    #downCallback(e) {
        this.#onPointerDownPointerX = e.screenX;
        this.#onPointerDownPointerY = e.screenY;
        this.#isUserInteracting = true;
        this.#cameraRotationToLatLon();
        this.#onPointerDownLon = this.#lon;
        this.#onPointerDownLat = this.#lat;
        return e;
    }
    #moveCallback(e) {
        if (this.#isUserInteracting) {
            const x = e.screenX;
            const y = e.screenY;
            const fov = MathUtils.degToRad(this.#camera.fov);
            this.#lon = (x - this.#onPointerDownPointerX) / this.#inputs.container.clientWidth * fov * this.#inputs.container.clientWidth / this.#inputs.container.clientHeight + this.#onPointerDownLon;
            this.#lat = (-y + this.#onPointerDownPointerY) / this.#inputs.container.clientHeight * fov + this.#onPointerDownLat;
            this.#limitLatLonToPlanarFov();
            this.#updateCamera();
        }
        return e;
    }
    #cameraRotationToLatLon() {
        const forward = Vector3Const.threejsCameraForward.clone().applyQuaternion(this.#camera.quaternion);
        this.#lat = Math.acos(forward.z);
        this.#lon = Math.atan2(forward.y, forward.x);
        if (this.#origLat === undefined) {
            this.#origLat = this.#lat;
            this.#origLon = this.#lon;
        }
    }
    #updateCamera() {
        this.#camera.lookAt(new Vector3(Math.sin(this.#lat) * Math.cos(this.#lon), Math.sin(this.#lat) * Math.sin(this.#lon), Math.cos(this.#lat)).add(this.#camera.position));
        this.#camera.callListeners();
    }
    #updateCameraFov(fov) {
        this.#camera.fov = MathUtils.clamp(fov, this.#minFov, this.#maxFov);
        this.#camera.updateProjectionMatrix();
        this.#camera.callListeners();
    }
    #upCallback(e) {
        this.#isUserInteracting = false;
        return e;
    }
    #zoomCallback(delta, mouseX, mouseY) {
        let mouseOffsetX = 0;
        let mouseOffsetY = 0;
        if (mouseX !== undefined && mouseY !== undefined) {
            const rect = this.#inputs.container.getBoundingClientRect();
            mouseOffsetX = ((mouseX - rect.left) / rect.width) * 2 - 1;
            mouseOffsetY = -((mouseY - rect.top) / rect.height) * 2 + 1;
        }
        const oldFov = this.#camera.fov;
        this.#updateCameraFov(this.#camera.fov + delta * 3);
        const newFov = this.#camera.fov;
        this.#cameraRotationToLatLon();
        this.#limitLatLonToPlanarFov();
        if (mouseX !== undefined && mouseY !== undefined && (Math.abs(mouseOffsetX) > 0.01 || Math.abs(mouseOffsetY) > 0.01)) {
            this.#applyMouseCenteredAdjustment(mouseOffsetX, mouseOffsetY, oldFov, newFov);
        }
        this.#updateCamera();
    }
    #limitLatLonToPlanarFov() {
        const lonOffset = this.fovRangeX / 2 * this.#degreesToRadians;
        const latOffset = this.fovRangeY / 2 * this.#degreesToRadians;
        const halfFovX = this.#camera.fov / 2 * this.#degreesToRadians;
        const halfFovY = Math.atan(Math.tan(halfFovX) / this.#camera.aspect);
        const minLon = this.#origLon - lonOffset + halfFovX;
        const maxLon = this.#origLon + lonOffset - halfFovX;
        const minLat = this.#origLat - latOffset + halfFovY;
        const maxLat = this.#origLat + latOffset - halfFovY;
        this.#lon = MathUtils.clamp(this.#lon, minLon, maxLon);
        this.#lat = MathUtils.clamp(this.#lat, minLat, maxLat);
    }
    #applyMouseCenteredAdjustment(mouseOffsetX, mouseOffsetY, oldFov, newFov) {
        // Calculate how much the view "moved" due to zoom
        const oldHalfFovX = MathUtils.degToRad(oldFov) / 2;
        const newHalfFovX = MathUtils.degToRad(newFov) / 2;
        const oldHalfFovY = Math.atan(Math.tan(oldHalfFovX) / this.#camera.aspect);
        const newHalfFovY = Math.atan(Math.tan(newHalfFovX) / this.#camera.aspect);
        // Calculate the adjustment needed to keep mouse point centered
        const adjustmentX = -mouseOffsetX * (oldHalfFovX - newHalfFovX);
        const adjustmentY = -mouseOffsetY * (oldHalfFovY - newHalfFovY);
        // Apply small, bounded adjustment
        const maxAdjustment = MathUtils.degToRad(5);
        this.#lon += MathUtils.clamp(adjustmentX, -maxAdjustment, maxAdjustment);
        this.#lat += MathUtils.clamp(adjustmentY, -maxAdjustment, maxAdjustment);
        // Ensure we stay within bounds after adjustment
        this.#limitLatLonToPlanarFov();
    }
}
//# sourceMappingURL=PlanarControls.js.map