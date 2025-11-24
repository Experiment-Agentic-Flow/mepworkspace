import { BufferGeometry, DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Object3D, Plane, Ray, Vector3 } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { MeshPoints } from "./CustomObjects/MeshPoints.js";
import { TransformControls } from "./Tools/TransformControls.js";
import { closestPointBetweenRays, createMeshPointIconMaterial, getBoxCorners } from "./Helpers/utils.js";
import { Vector3Const } from "./Helpers/common-utils.js";
import { MeshPointsGeometry } from "./CustomObjects/MeshPointsGeometry.js";
import { MeshLine } from "./CustomObjects/MeshLine.js";
import { MeshLineGeometry } from "./CustomObjects/MeshLineGeometry.js";
export class ClipPlane extends Object3D {
    modelBoundingBox;
    _scissor;
    _scissorBg;
    _color;
    _api;
    renderingManager;
    handleScene;
    _lineMaterial;
    _handleMaterial;
    _handleBgMaterial;
    _surfaceMaterial;
    visualPlane;
    handle;
    travelRay;
    intersection;
    transformControls;
    rotationObject = new Object3D();
    rotationResetNormal;
    plane;
    selected;
    origin;
    get coplanarPoint() {
        return this.position;
    }
    set coplanarPoint(value) {
        this.position.copy(value);
    }
    get normal() {
        return this.plane.normal;
    }
    get constant() {
        return this.plane.constant;
    }
    set constant(v) {
        this.plane.constant = v;
    }
    distanceToPoint(point) {
        return this.plane.distanceToPoint(point);
    }
    setPosition(position) {
        this.position.copy(position);
        this.constant = -this.normal.dot(position);
        this.handle.position.copy(position);
        this.updateVisual();
    }
    offsetPosition(offset) {
        const pos = this.position.clone().add(this.normal.clone().multiplyScalar(offset));
        this.setPosition(pos);
    }
    get color() {
        return this._color;
    }
    set color(color) {
        this._color = color;
        this._handleMaterial.color = color;
        this._lineMaterial.color = color;
        this.renderingManager.redraw();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanemodified" /* ClipPlaneEventName.Modified */, { detail: this }));
    }
    get controlsVisible() {
        return this.handle.visible;
    }
    set controlsVisible(visible) {
        this.handle.visible = visible;
        this.visualPlane.visible = visible;
        this.disableRotation();
        this.renderingManager.redraw();
    }
    constructor(position, normal, modelBoundingBox, _scissor, _scissorBg, container, camera, _color, _api, renderingManager, handleScene) {
        super();
        this.modelBoundingBox = modelBoundingBox;
        this._scissor = _scissor;
        this._scissorBg = _scissorBg;
        this._color = _color;
        this._api = _api;
        this.renderingManager = renderingManager;
        this.handleScene = handleScene;
        this.plane = new Plane().setFromNormalAndCoplanarPoint(normal, position);
        this.position.copy(position);
        this.handle = this.createHandle(camera, container);
        handleScene.add(this.handle);
        this.plane = new Plane().setFromNormalAndCoplanarPoint(normal, position);
        this.position.copy(position);
        this.handle.position.copy(position);
        this._lineMaterial = new LineMaterial();
        this._lineMaterial.color = this.color;
        this._lineMaterial.linewidth = 1.4;
        this.visualPlane = this.createPlane();
        this.add(this.visualPlane);
        this.travelRay = new Ray(position, normal);
        modelBoundingBox.subscribe(() => {
            this.remove(this.visualPlane);
            this.visualPlane = this.createPlane();
            this.add(this.visualPlane);
        });
    }
    async translate(ray) {
        let intersectionPoint;
        const alignmentModel = this.intersection?.model;
        // If clip plane is attached to a line geometry, follow the line geometry instead of linear translation
        if (this.intersection && alignmentModel.pickFollowLine &&
            this.intersection.snapGeometryType === 1 /* GeometryType.LINE */) {
            const hit = await alignmentModel.pickFollowLine(this.intersection.id, ray);
            if (!hit)
                return;
            const prevNormal = this.normal.clone();
            const newNormal = this.normal.copy(hit.snapLineEnd).sub(hit.snapLineStart).normalize();
            // should be codirected with previous normal
            if (newNormal.dot(prevNormal) < 0)
                newNormal.negate();
            this.setNormal(newNormal);
            intersectionPoint = hit.point;
        }
        else {
            const copy = new Ray().copy(this.travelRay);
            intersectionPoint = closestPointBetweenRays(copy, ray);
        }
        this.position.copy(intersectionPoint);
        this.handle.position.copy(intersectionPoint);
        this.constant = -this.normal.dot(intersectionPoint);
    }
    invert() {
        this.normal.negate();
        this.constant *= -1;
        this.updateVisual();
        this._api.camera.callListeners();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanemodified" /* ClipPlaneEventName.Modified */, { detail: this }));
    }
    makeVertical() {
        this.normal.z = 0;
        this.normal.normalize();
        if (this.normal.equals(Vector3Const.zero))
            this.normal.set(1, 0, 0);
        this.updateVisual();
        this._api.camera.callListeners();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanemodified" /* ClipPlaneEventName.Modified */, { detail: this }));
    }
    makeHorizontal() {
        this.normal.set(0, 0, 1);
        this.normal.normalize();
        this.updateVisual();
        this._api.camera.callListeners();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanemodified" /* ClipPlaneEventName.Modified */, { detail: this }));
    }
    select() {
        this.selected = true;
        this.applyColor(this._api.settingsDispatcher.settings.selectionColor);
    }
    deselect() {
        this.selected = false;
        this.applyColor(this._color);
        this.disableRotation();
    }
    applyColor(color) {
        this._handleMaterial.color = color;
        this._lineMaterial.color = color;
        this._surfaceMaterial.color = this.selected ? color : this._api.settingsDispatcher.settings.selectionColor;
        this._surfaceMaterial.opacity = this.selected ? 0.1 : 0.0;
        this._surfaceMaterial.needsUpdate = true;
        this.renderingManager.redraw();
    }
    updateVisual() {
        this.setNormal(this.normal);
    }
    setNormal(normal) {
        this.plane.setFromNormalAndCoplanarPoint(normal, this.position);
        const tr = this.travelRay;
        tr.origin = this.position;
        tr.direction = normal;
        this.remove(this.visualPlane);
        this.visualPlane = this.createPlane();
        this.add(this.visualPlane);
        this._api.renderingManager.redraw();
    }
    createHandle(camera, container) {
        const geometry = new MeshPointsGeometry();
        geometry.setPositions(new Float32Array([0, 0, 0]));
        geometry.computeBoundingSphere();
        const pointSize = 44;
        if (!this._handleMaterial)
            this._handleMaterial = createMeshPointIconMaterial(this._api, this._scissor, pointSize, this.color);
        if (!this._handleBgMaterial)
            this._handleBgMaterial = createMeshPointIconMaterial(this._api, this._scissorBg, pointSize);
        geometry.addGroup(0, 1, 0);
        geometry.addGroup(0, 1, 1);
        geometry.boundingSphere.radius = pointSize;
        return new MeshPoints(geometry, [this._handleBgMaterial, this._handleMaterial], camera, container);
    }
    enableRotation() {
        if (!this.transformControls) {
            this.transformControls = new TransformControls(this._api);
            this.transformControls.space = "local";
            this.transformControls.rotationSnap = Math.PI / 180 * 15;
            this.transformControls.addEventListener("change", () => this._api.camera.callListeners());
            this.transformControls.addEventListener("dragging-changed", (event) => {
                // @ts-ignore
                if (event.value)
                    this._api.eventDispatcher.dragStart();
                else {
                    this._api.eventDispatcher.dragEnd();
                    this._api.eventDispatcher.dispatch(new CustomEvent("clipplanemodified" /* ClipPlaneEventName.Modified */, { detail: this }));
                }
            });
        }
        this.rotationResetNormal = this.normal.clone();
        this.transformControls.addEventListener("objectChange", () => {
            this.setNormal(Vector3Const.up.clone().applyQuaternion(this.rotationObject.quaternion));
        });
        this.rotationObject.position.copy(this.position);
        const mx = new Matrix4().lookAt(this.normal, Vector3Const.zero, Vector3Const.up);
        this.rotationObject.quaternion.setFromRotationMatrix(mx);
        if (!this.rotationObject.parent)
            this._api.scene.add(this.rotationObject);
        this.transformControls.setMode("rotate");
        this.transformControls.attach(this.rotationObject);
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanerotationenabled" /* ClipPlaneEventName.RotationEnabled */));
        if (!this.transformControls.parent)
            this.handleScene.add(this.transformControls);
    }
    disableRotation() {
        if (!this.transformControls || !this.transformControls.object)
            return;
        this.transformControls.detach();
        this._api.eventDispatcher.dispatch(new CustomEvent("clipplanerotationdisabled" /* ClipPlaneEventName.RotationDisabled */));
        this.handleScene.remove(this.transformControls);
    }
    removeHandle() {
        this.handleScene.remove(this.handle);
    }
    cancelRotation() {
        if (!this.isRotating())
            return;
        this.disableRotation();
        this.setNormal(this.rotationResetNormal);
    }
    isRotating() {
        return !!(this.transformControls && this.transformControls.object);
    }
    getDirectionalOutline(plane, box) {
        const tmp = new Vector3();
        const corners = getBoxCorners(box);
        const center = new Vector3();
        plane.projectPoint(box.getCenter(tmp), center);
        const projectedPoints = [];
        const maxVectorA = new Vector3();
        let maxLengthA = 0.0;
        for (const point of corners) {
            const projectedPoint = new Vector3();
            plane.projectPoint(point, projectedPoint).sub(center);
            projectedPoints.push(projectedPoint);
            const length = projectedPoint.lengthSq();
            if (length > maxLengthA) {
                maxLengthA = length;
                maxVectorA.copy(projectedPoint);
            }
        }
        const minVectorA = new Vector3();
        let minLengthA = 0.0;
        const maxVectorB = new Vector3();
        let maxLengthB = 0.0;
        const minVectorB = new Vector3();
        let minLengthB = 0.0;
        const vectorB = new Vector3().crossVectors(plane.normal, maxVectorA);
        for (const vector of projectedPoints) {
            const projA = maxVectorA.dot(vector);
            const projB = vectorB.dot(vector);
            if (projA < minLengthA) {
                minLengthA = projA;
                minVectorA.copy(vector);
            }
            if (projB > maxLengthB) {
                maxLengthB = projB;
                maxVectorB.copy(vector);
            }
            if (projB < minLengthB) {
                minLengthB = projB;
                minVectorB.copy(vector);
            }
        }
        return [
            maxVectorA.add(center),
            minVectorB.add(center),
            minVectorA.add(center),
            maxVectorB.add(center)
        ];
    }
    createPlane() {
        const vertices = this.getDirectionalOutline(this.plane, this.modelBoundingBox.value);
        vertices.forEach(vertex => vertex.sub(this.position));
        const lineSegments = [];
        for (let i = 0; i < vertices.length; i++) {
            if (i === vertices.length - 1)
                lineSegments.push(...[vertices[i], vertices[0]]);
            else
                lineSegments.push(...[vertices[i], vertices[i + 1]]);
        }
        const line = new MeshLine(new MeshLineGeometry(), this._lineMaterial);
        line.update(lineSegments);
        const surfaceGeometry = new BufferGeometry().setFromPoints(vertices);
        surfaceGeometry.setIndex([0, 1, 2, 2, 3, 0]);
        if (!this._surfaceMaterial)
            this._surfaceMaterial = new MeshBasicMaterial({
                color: this._api.settingsDispatcher.settings.selectionColor,
                transparent: true,
                opacity: 0,
                depthTest: false,
                depthWrite: false,
                side: DoubleSide
            });
        const surface = new Mesh(surfaceGeometry, this._surfaceMaterial);
        surface.add(line);
        if (this.visualPlane)
            surface.visible = this.visualPlane.visible;
        return surface;
    }
    dispose() {
        this.disableRotation();
        this.removeHandle();
    }
}
//# sourceMappingURL=ClipPlane.js.map