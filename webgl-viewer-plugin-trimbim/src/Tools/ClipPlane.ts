import {
    Box3,
    BufferAttribute,
    BufferGeometry,
    Color,
    DoubleSide,
    Material, Matrix4,
    Mesh,
    MeshBasicMaterial,
    Object3D,
    Plane,
    PointsMaterial,
    Quaternion,
    Ray,
    Texture,
    Vector3
} from "three";
import {
    closestPointBetweenRays,
    createPointIconMaterial,
    getBoxCorners
} from "@technology/webgl-viewer/dist/esnext/Helpers/utils";
import { WVCamera } from "@technology/webgl-viewer/dist/esnext/Rendering/WVCamera";
import { RaycastablePoints } from "@technology/webgl-viewer/dist/esnext/CustomObjects/RaycastablePoints";
import { IIntersection } from "@technology/webgl-viewer/dist/esnext/Picker/IIntersection";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial";
import { MeshLine } from "@technology/webgl-viewer/dist/esnext/CustomObjects/MeshLine";
import { Api } from "@technology/webgl-viewer/dist/esnext/Api";
import { RenderingManager } from "@technology/webgl-viewer/dist/esnext/Rendering/RenderingManager";
import {LineGeometry} from "three/examples/jsm/lines/LineGeometry";
import {Vector3Const} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {TransformControls} from "@technology/webgl-viewer/dist/esnext/Tools/TransformControls";
import {Geometry} from "three/examples/jsm/deprecated/Geometry";
import {ClipPlaneEventName} from "../common";
import {BehaviorSubject} from "rxjs";
import {TrimbimModel} from "../Model/TrimbimModel";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";

export class ClipPlane extends Object3D {
    private _lineMaterial: LineMaterial;
    private _handleMaterial: PointsMaterial;
    private _handleBgMaterial: PointsMaterial;
    private _surfaceMaterial: MeshBasicMaterial;
    plane: Plane;
    private visualPlane: Mesh;
    handle: RaycastablePoints<Material[]>;
    travelRay: Ray;
    intersection: IIntersection;
    selected: boolean;
    origin?: any;
    private transformControls: TransformControls;
    private rotationObject = new Object3D();
    private rotationResetNormal: Vector3;

    get coplanarPoint(): Vector3 {
        return this.position;
    }

    set coplanarPoint(value: Vector3) {
        this.position.copy(value);
    }

    get normal(): Vector3 {
        return this.plane.normal;
    }

    get constant(): number {
        return this.plane.constant;
    }

    set constant(v: number) {
        this.plane.constant = v;
    }

    get color(): Color {
        return this._color;
    }

    set color(color: Color) {
        this._color = color;
        this._handleMaterial.color = color;
        this._lineMaterial.color = color;
        this.renderingManager.redraw();
    }

    set controlsVisible(visible: boolean) {
        this.handle.visible = visible;
        this.visualPlane.visible = visible;
        this.disableRotation();
        this.renderingManager.redraw();
    }

    constructor(
        position: Vector3,
        normal: Vector3,
        private modelBoundingBox: BehaviorSubject<Box3>,
        private _scissor: Texture,
        private _scissorBg: Texture,
        container: HTMLElement,
        camera: WVCamera,
        private _color: Color,
        private _api: Api,
        private renderingManager: RenderingManager
    ) {
        super();

        this.handle = this.createHandle(camera, container);
        this.add(this.handle);
        this.plane = new Plane().setFromNormalAndCoplanarPoint(normal, position);
        this.position.copy(position);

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

    async translate(ray: Ray): Promise<void> {
        let intersectionPoint: Vector3;

        // If clip plane is attached to a line geometry, follow the line geometry instead of linear translation
        if (this.intersection && this.intersection.model instanceof TrimbimModel &&
            this.intersection.snapGeometryType === GeometryType.LINE) {
            const model = this.intersection.model;

            const hit = await model.pickOnLine(this.intersection.id, ray);
            if (!hit) return;

            const prevNormal = this.normal.clone();
            const newNormal = this.normal.copy(hit.snapLineEnd).sub(hit.snapLineStart).normalize();
            // should be codirected with previous normal
            if (newNormal.dot(prevNormal) < 0) newNormal.negate();

            this.update(newNormal);
            intersectionPoint = hit.point;
        }
        else {
            const copy = new Ray().copy(this.travelRay);
            intersectionPoint = closestPointBetweenRays(copy, ray);
        }

        this.position.copy(intersectionPoint);
        this.constant = -this.normal.dot(intersectionPoint);
    }

    invert(): void {
        this.normal.negate();
        this.constant *= -1;
        this.updateVisual();
        this._api.camera.callListeners();
    }

    makeVertical(): void {
        this.normal.z = 0;
        this.normal.normalize();
        if (this.normal.equals(Vector3Const.zero)) this.normal.set(1, 0, 0);
        this.updateVisual();
        this._api.camera.callListeners();
    }

    makeHorizontal(): void {
        this.normal.set(0, 0, 1);
        this.normal.normalize();
        this.updateVisual();
        this._api.camera.callListeners();
    }

    select(): void {
        this.selected = true;
        this.applyColor(this._api.settingsDispatcher.settings.selectionColor);
    }

    deselect(): void {
        this.selected = false;
        this.applyColor(this._color);
        this.disableRotation();
    }

    private applyColor(color: Color): void {
        this._handleMaterial.color = color;
        this._lineMaterial.color = color;
        this._surfaceMaterial.color = this.selected ? color : this._api.settingsDispatcher.settings.selectionColor;
        this._surfaceMaterial.opacity = this.selected ? 0.1 : 0.0;
        this._surfaceMaterial.needsUpdate = true;
        this.renderingManager.redraw();
    }

    private updateVisual(): void {
        this.update(this.normal);
        this._api.renderingManager.redraw();
    }

    update(normal?: Vector3, quaternion?: Quaternion): void {
        const newNormal = normal ? normal : Vector3Const.up.clone().applyQuaternion(quaternion);
        this.plane.setFromNormalAndCoplanarPoint(newNormal, this.position);

        const tr = this.travelRay;
        tr.origin = this.position;
        tr.direction = newNormal;

        this.remove(this.visualPlane);
        this.visualPlane = this.createPlane();
        this.add(this.visualPlane);
    }

    createHandle(camera: WVCamera, container: HTMLElement): RaycastablePoints<Material[]> {
        const handle = new RaycastablePoints<Material[]>(camera, container, 44);
        handle.geometry = new BufferGeometry();
        handle.geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0]), 3));
        handle.geometry.computeBoundingSphere();

        if (!this._handleMaterial)
            this._handleMaterial = createPointIconMaterial(this._scissor, handle.pointSize, this.color);
        if (!this._handleBgMaterial)
            this._handleBgMaterial = createPointIconMaterial(this._scissorBg, handle.pointSize);

        handle.material = [this._handleBgMaterial, this._handleMaterial];
        handle.geometry.addGroup(0, 1, 0);
        handle.geometry.addGroup(0, 1, 1);

        handle.geometry.boundingSphere.radius = handle.pointSize;

        return handle;
    }

    enableRotation(): void {
        if (!this.transformControls) {
            this.transformControls = new TransformControls(this._api);
            this.transformControls.space = "local";
            this.transformControls.rotationSnap = Math.PI / 180 * 15;
            this.transformControls.addEventListener("change", () => this._api.camera.callListeners());
            this.transformControls.addEventListener('dragging-changed', (event) => {
                if (event.value) this._api.eventDispatcher.dragStart();
                else this._api.eventDispatcher.dragEnd();
            });
        }

        this.rotationResetNormal = this.normal.clone();

        this.transformControls.addEventListener("objectChange", () => {
            this.update(undefined, this.rotationObject.quaternion);
        });

        this.rotationObject.position.copy(this.position);
        const mx = new Matrix4().lookAt(this.normal, Vector3Const.zero, Vector3Const.up);
        this.rotationObject.quaternion.setFromRotationMatrix(mx);
        if (!this.rotationObject.parent) this._api.scene.add(this.rotationObject);

        this.transformControls.setMode("rotate");
        this.transformControls.attach(this.rotationObject);
        this._api.eventDispatcher.dispatch(new CustomEvent(ClipPlaneEventName.RotationEnabled));
        if (!this.transformControls.parent) this._api.scene.add(this.transformControls);
    }

    disableRotation(): void {
        if (!this.transformControls || !this.transformControls.object) return;

        this.transformControls.detach();
        this._api.eventDispatcher.dispatch(new CustomEvent(ClipPlaneEventName.RotationDisabled));
        this._api.scene.remove(this.transformControls);
    }

    cancelRotation(): void {
        if (!this.isRotating()) return;

        this.disableRotation();
        this.update(this.rotationResetNormal);
    }

    isRotating(): boolean {
        return !!(this.transformControls && this.transformControls.object);
    }

    private getDirectionalOutline(plane: Plane, box: Box3): Vector3[] {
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

    public createPlane(): Mesh {
        const vertices = this.getDirectionalOutline(this.plane, this.modelBoundingBox.value);
        vertices.forEach(vertex => vertex.sub(this.position));

        const lineSegments: Vector3[] = [];
        for (let i = 0; i < vertices.length; i++) {
            if (i === vertices.length - 1) lineSegments.push(...[vertices[i], vertices[0]]);
            else lineSegments.push(...[vertices[i], vertices[i + 1]]);
        }
        const line = new MeshLine(new LineGeometry(), this._lineMaterial);
        line.update(lineSegments);

        const surfaceGeometry = new Geometry();
        surfaceGeometry.vertices = vertices;

        surfaceGeometry.faces.push(new Face3(0, 1, 2) as any);
        surfaceGeometry.faces.push(new Face3(3, 0, 2) as any);

        const surfacebufferGeometry = surfaceGeometry.toBufferGeometry();
        if (!this._surfaceMaterial)
            this._surfaceMaterial = new MeshBasicMaterial({
                color: this._api.settingsDispatcher.settings.selectionColor,
                transparent: true,
                opacity: 0,
                depthTest: false,
                depthWrite: false,
                side: DoubleSide
            });

        const surface = new Mesh(surfacebufferGeometry, this._surfaceMaterial);
        surface.add(line);

        if (this.visualPlane)
            surface.visible = this.visualPlane.visible;
        return surface;
    }

    dispose(): void {
        this.disableRotation();
    }
}

export class Face3 {

    normal = new Vector3();
    vertexNormals: Vector3[] = [];

    color = new Color();
    vertexColors: Color[] = [];

    constructor(public a: number, public b: number, public c: number) {
    }
}
