import { addIntersection } from "../InputHandler.js";
import { filter, mergeMap } from "rxjs/operators";
import { Matrix4, Quaternion } from "three";
import { Tool } from "./Tool.js";
export class CameraShortcuts extends Tool {
    api;
    publicCamera;
    static get Name() { return "cameraShortcuts"; }
    doubleTapSubscription;
    keySubscription;
    constructor(api, publicCamera) {
        super();
        this.api = api;
        this.publicCamera = publicCamera;
        this.enabled = true;
    }
    get name() {
        return CameraShortcuts.Name;
    }
    get enabled() {
        return !!this.doubleTapSubscription;
    }
    set enabled(enabled) {
        if (this.doubleTapSubscription) {
            this.doubleTapSubscription.unsubscribe();
            this.doubleTapSubscription = undefined;
            this.keySubscription.unsubscribe();
            this.keySubscription = undefined;
        }
        if (!enabled)
            return;
        const doubleTap = this.api.inputHandler.createDoubleTapObservable({ button: 0 /* MouseButton.left */, touchCount: 1 }).pipe(filter((e) => e.originalEvent.altKey), mergeMap(addIntersection(this.api.picker)));
        this.doubleTapSubscription = doubleTap.subscribe(event => this.animateCamera(event.intersection));
        this._subscribeKeys();
    }
    _subscribeKeys() {
        this.keySubscription = this.api.inputHandler.keyDown$.subscribe((e) => {
            if (e.code === "KeyF")
                this.publicCamera.fitToView({ models: this.api.selection.size ? this.api.selection : undefined });
            if (e.code === "KeyO")
                this.api.camera.setProjectionType(this.api.camera.projectionType === "perspective" /* ProjectionType.Perspective */ ?
                    "ortho" /* ProjectionType.Ortho */ : "perspective" /* ProjectionType.Perspective */);
        });
    }
    async animateCamera(intersection) {
        if (!intersection || !intersection.point || !intersection.normal)
            return;
        const position = intersection.point.clone().add(intersection.normal.clone().multiplyScalar(intersection.point.distanceTo(this.api.camera.position)));
        const quat = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, intersection.point, this.api.camera.up));
        await this.api.camera.animate(position, quat);
        this.api.camera.setProjectionType("ortho" /* ProjectionType.Ortho */);
    }
}
//# sourceMappingURL=CameraShortcuts.js.map