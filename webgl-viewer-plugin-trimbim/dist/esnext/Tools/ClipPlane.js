import { Model } from "@technology/webgl-viewer/dist/esnext/Viewer/Model";
import { Ray, Plane, DoubleSide, Mesh, MeshBasicMaterial, Face3, Geometry, Line, LineBasicMaterial, Vector3, BufferGeometry, BufferAttribute, PointsMaterial, } from "three";
import { colorToThreeJS, getBoxCorners, Vector3Const } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { RaycastablePoints } from "@technology/webgl-viewer/dist/esnext/CustomObjects/RaycastablePoints";
export class ClipPlane extends Model {
    constructor(coplanarPoint, normal, modelBoundingBox, _scissorBw, container, camera, _settings, renderingManager) {
        super("clipPlane");
        this.modelBoundingBox = modelBoundingBox;
        this._scissorBw = _scissorBw;
        this._settings = _settings;
        this.renderingManager = renderingManager;
        this.clear = () => {
            this.parent.remove(this);
        };
        this.handle = new RaycastablePoints(camera, container, 44);
        this.add(this.handle);
        this.plane = new Plane().setFromNormalAndCoplanarPoint(normal, coplanarPoint);
        this.handle.geometry = new BufferGeometry();
        this.handle.geometry.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0]), 3));
        this.handle.geometry.computeBoundingSphere();
        this.handle.material = new PointsMaterial({
            size: this.handle.pointSize,
            sizeAttenuation: false,
            map: this._scissorBw,
            depthTest: false,
            transparent: true
        });
        this.position.copy(coplanarPoint);
        this.handle.geometry.boundingSphere.radius = this.handle.pointSize;
        this.visualPlane = this.createPlane();
        this.add(this.visualPlane);
        this.userData.interactive = true;
        this.userData.travelRay = new Ray(coplanarPoint, normal);
    }
    get coplanarPoint() {
        return this.position;
    }
    set coplanarPoint(value) {
        this.position.copy(value);
    }
    get normal() {
        return this.plane.normal;
    }
    set normal(value) {
        this.plane.normal = value;
    }
    get constant() {
        return this.plane.constant;
    }
    set constant(v) {
        this.plane.constant = v;
    }
    invert() {
        this.normal.negate();
        this.constant *= -1;
        this.updateVisual();
    }
    makeVertical() {
        this.normal.z = 0;
        this.normal.normalize();
        if (this.normal.equals(Vector3Const.zero))
            this.normal.set(1, 0, 0);
        this.updateVisual();
    }
    makeHorizontal() {
        this.normal.set(0, 0, 1);
        this.normal.normalize();
        this.updateVisual();
    }
    updateVisual() {
        this.plane.setFromNormalAndCoplanarPoint(this.normal, this.position);
        const tr = this.userData.travelRay;
        tr.origin = this.position;
        tr.direction = this.normal;
        this.remove(this.visualPlane);
        this.visualPlane = this.createPlane();
        this.add(this.visualPlane);
        this.renderingManager.redraw();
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
        const lineGeometry = new Geometry();
        const vertices = this.getDirectionalOutline(this.plane, this.modelBoundingBox);
        vertices.forEach(vertex => vertex.sub(this.position));
        lineGeometry.vertices = [...vertices];
        lineGeometry.vertices.push(vertices[0]);
        const lineMaterial = new LineBasicMaterial({ color: colorToThreeJS(this._settings.color) });
        this._settings.colorSubject.subscribe(() => lineMaterial.color = colorToThreeJS(this._settings.color));
        const line = new Line(lineGeometry, lineMaterial);
        const surfaceGeometry = new Geometry();
        surfaceGeometry.vertices = vertices;
        surfaceGeometry.faces.push(new Face3(0, 1, 2));
        surfaceGeometry.faces.push(new Face3(3, 0, 2));
        const surfaceMaterial = new MeshBasicMaterial({
            color: 0xf3f3f7,
            transparent: true,
            opacity: 0,
            depthTest: false,
            depthWrite: false,
            side: DoubleSide
        });
        const surface = new Mesh(surfaceGeometry, surfaceMaterial);
        surface.add(line);
        return surface;
    }
    pick(caster) {
        const intersection = caster.intersectObjects([this.handle], false)[0];
        if (intersection) {
            intersection.object.userData.interactive = true;
            const result = { object: null, id: this.id, caster: caster, model: this, pickPriority: 1 };
            return Promise.resolve(Object.assign(result, intersection));
        }
    }
}
//# sourceMappingURL=ClipPlane.js.map