import { Quaternion, Vector2, Vector3, Zoom } from '@technology/web3d';
import { Vector3Const } from '@technology/web3d/dist/esnext/Helpers/common-utils.js';
import { DirectionToSpherical } from '@technology/web3d/dist/esnext/Helpers/utils.js';
import { SinglePointerTool } from '@technology/web3d/dist/esnext/Tools/SinglePointerTool.js';
export class AlignmentNavigationViewControl extends SinglePointerTool {
    _api;
    /** direction of the alignment at a given time */
    _currentAlignmentDirection = new Quaternion();
    /** a point on an alignment that the tool/camera is using as a reference point */
    _currentAlignmentPoint;
    _currentLineSegmentId = 0;
    _centerMarker;
    _alignmentMarker;
    _crossSectionEnabled = false;
    // Pan
    _panSpeed;
    _panDragHandle = null;
    _verticalPanDragHandle = null;
    _panDragObservable;
    _verticalPanDragObservable;
    _previousEvent;
    // Orbit
    EPS = 0.02;
    rotationSpeed = new Vector2(0.003, 0.007);
    _orbitDragHandle = null;
    _orbitDragObservable;
    _offset = new Vector3();
    _originalPosition;
    _originalDirection;
    _originalUp;
    _rotationPoint;
    calculatingRotationPoint;
    _startEvent;
    _verticalPanOnly = true;
    // TODO: think about naming this properly according to 3d conventions
    _viewDirectionBeforeOrbit;
    constructor(_api) {
        super();
        this._api = _api;
        // Pan
        this._panDragObservable = _api.inputHandler.createDragObservable({ button: 2 /* MouseButton.right */ }, (e) => this.panDownCallback(e), (e) => this.panMoveCallback(e), (e) => this.panUpCallback(e));
        // Vertical pan
        this._verticalPanDragObservable = _api.inputHandler.createDragObservable({ button: 1 /* MouseButton.middle */ }, (e) => this.panDownCallback(e), (e) => this.panMoveCallback(e), (e) => this.panUpCallback(e));
        // Orbit
        this._orbitDragObservable = _api.inputHandler.createDragObservable({ button: 0 /* MouseButton.left */ }, (e) => this.orbitDownCallback(e), (e) => this.orbitMoveCallback(e), (e) => this.orbitUpCallback(e));
        // do we need that if ?
        if (!this._renderPass)
            this.createRenderPass(this._api.camera, this._api.renderingManager.composer);
    }
    get enabled() {
        return !!this._verticalPanDragHandle && !!this._orbitDragHandle;
    }
    /** Is camera looking back on the alignment direction */
    get lookingBackwards() {
        const direction = (q) => {
            return Vector3Const.down.clone().applyQuaternion(q);
        };
        return direction(this._api.camera.quaternion).dot(direction(this._currentAlignmentDirection)) < 0;
    }
    // Pan
    set verticalPanOnly(value) {
        this._verticalPanOnly = value;
    }
    get verticalPanOnly() {
        return this._verticalPanOnly;
    }
    // todo investigate this: which actual values are getting set ?
    set speed(point) {
        let distance;
        if (point)
            distance = this._api.camera.position.distanceTo(point);
        else {
            // If no point was picked assume camera is far away from any model
            // TODO: use Picker.pickNearestModelCenter instead?
            distance = Zoom.getDistanceToNearestModel(this._api.camera.position, this._api.models, 10, 1000);
        }
        const viewWorldSize = this._api.camera.getViewWorldSize(distance) * 2;
        this._panSpeed = viewWorldSize / Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
    }
    async panDownCallback(event) {
        const point = await this._api.picker.pickForNavigation(new Vector2(event.x, event.y));
        this.speed = point ?? null;
        this._previousEvent = event;
        return event;
    }
    panMoveCallback = (() => {
        return (event) => {
            const up = new Vector3();
            const right = new Vector3();
            const deltaX = event.screenX - this._previousEvent.screenX;
            const deltaY = event.screenY - this._previousEvent.screenY;
            const lockVertical = this.verticalPanOnly;
            up.copy(Vector3Const.forward);
            if (!lockVertical) {
                right.copy(Vector3Const.right);
            }
            up.applyQuaternion(this._currentAlignmentDirection);
            if (!lockVertical) {
                right.applyQuaternion(this._currentAlignmentDirection);
            }
            up.multiplyScalar(deltaY * this._panSpeed);
            if (!lockVertical) {
                right.multiplyScalar(-deltaX * (this.lookingBackwards ? -this._panSpeed : this._panSpeed));
            }
            this._api.camera.position.add(right).add(up);
            this._centerMarker.position.add(right).add(up);
            this._api.camera.callListeners();
            this._previousEvent = event;
            return event;
        };
    })();
    panUpCallback(event) {
        this._api.renderingManager.redraw();
        return event;
    }
    // Orbit
    orbitDownCallback(event) {
        if (!this._crossSectionEnabled) {
            this._viewDirectionBeforeOrbit = this._api.camera.quaternion.clone();
            this._startEvent = event;
            this._rotationPoint = undefined;
        }
        return event;
    }
    async orbitMoveCallback(event) {
        if (!this._crossSectionEnabled) {
            if (this.calculatingRotationPoint)
                return;
            if (!this._rotationPoint) {
                this.calculatingRotationPoint = true;
                this._rotationPoint = this._centerMarker.position;
                this.updateOriginalCamera();
                this.calculatingRotationPoint = false;
            }
            const delta = new Vector2(event.screenX - this._startEvent.screenX, event.screenY - this._startEvent.screenY);
            const sphericalDirection = DirectionToSpherical(this._originalDirection, this._originalUp);
            this.translateCamera(delta, sphericalDirection);
            this._api.camera.callListeners();
        }
    }
    orbitUpCallback(event) {
        if (!this._crossSectionEnabled) {
            this._viewDirectionBeforeOrbit.multiplyQuaternions(this._api.camera.quaternion, this._viewDirectionBeforeOrbit.invert());
            // Reset view direction and rotation point
            this._viewDirectionBeforeOrbit = new Quaternion();
            this._rotationPoint = undefined;
        }
        return event;
    }
    translateCamera(delta, sphericalDirection) {
        sphericalDirection.x = Math.max(this.EPS, Math.min(sphericalDirection.x + delta.y * this.rotationSpeed.y, Math.PI - this.EPS));
        sphericalDirection.y -= delta.x * this.rotationSpeed.x;
        this._api.camera.rotateSpherical(this._rotationPoint, this._offset, sphericalDirection);
    }
    updateOriginalCamera = (() => {
        this._originalUp = new Vector3();
        const right = new Vector3();
        return () => {
            this._originalDirection = this._api.camera.getWorldDirection(new Vector3());
            this._originalPosition = this._api.camera.position.clone();
            this._originalUp.copy(Vector3Const.forward);
            right.copy(Vector3Const.right);
            this._originalUp.applyQuaternion(this._api.camera.quaternion);
            right.applyQuaternion(this._api.camera.quaternion);
            const offset = new Vector3().copy(this._rotationPoint).sub(this._originalPosition);
            const direction = this._originalDirection;
            this._offset.set(offset.dot(right), offset.dot(direction), offset.dot(this._originalUp));
        };
    })();
}
//# sourceMappingURL=AlignmentNavigationViewControl.js.map