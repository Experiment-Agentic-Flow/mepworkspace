import { Box3, BoxGeometry, Color, DoubleSide, Float32BufferAttribute, LessEqualDepth, Mesh, MeshBasicMaterial, Object3D, Plane, Quaternion, Ray, Vector3 } from "three";
import { MeshLine } from "./CustomObjects/MeshLine.js";
import { MeshLineGeometry } from "./CustomObjects/MeshLineGeometry.js";
import { Web3DLineMaterial } from "./Rendering/Web3DLineMaterial.js";
import { AlwaysDepth } from "three/src/constants.js";
import { MeshPoints } from "./CustomObjects/MeshPoints.js";
import { MeshPointsGeometry } from "./CustomObjects/MeshPointsGeometry.js";
import { closestPointBetweenRays, createMeshPointIconMaterial } from "./Helpers/utils.js";
export class ClipBox extends Object3D {
    _api;
    _scissor;
    _scissorBg;
    _square;
    renderingManager;
    handleScene;
    handle;
    faceHandles = [];
    cornerHandles = [];
    origin;
    boxMesh;
    maxBoundingBox = new Box3();
    faceDirections = []; // directions of the faces in world space.
    box;
    _color;
    _positionSigns = [1, 1, 1, 1, 1, -1, 1, -1, 1, 1, -1, -1, -1, 1, -1, -1, 1, 1, -1, -1, -1, -1, -1, 1, -1, 1, -1, 1, 1, -1, -1, 1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, -1, -1, 1, -1, -1, -1, 1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, 1, 1, -1, -1, 1, -1, 1, -1, -1, -1, -1, -1];
    _boxGeometryColors = new Float32Array(24 * 3);
    _boxGeometry;
    _boxMeshMaterial;
    boxLines = []; // The 12 lines that make up the edges of the box
    localCornerPositions = [];
    minusXDragPlane = new Plane();
    plusXDragPlane = new Plane();
    minusYDragPlane = new Plane();
    plusYDragPlane = new Plane();
    plusZDragPlane = new Plane();
    minusZDragPlane = new Plane();
    _selected = false; // is the box selected or not. It must be selected for moving or editing.
    _handleMaterial;
    _handleBgMaterial;
    _faceHandleMaterial;
    _faceHandleMaterialBehind;
    _cornerHandleMaterial;
    _cornerHandleMaterialBehind;
    travelRay;
    translatingHandleIndex = -1;
    _tmpRay = new Ray();
    forwardHandles = [-1, -1, -1];
    backwardHandles = [-1, -1, -1];
    maxHandleIndex = 0;
    _onSelectionChange = () => { };
    _clipBoxVisualState = "controlsVisible" /* ClipBoxVisualState.CONTROLS_VISIBLE */;
    _tmpVector3 = new Vector3();
    get selected() {
        return this._selected;
    }
    getBox() {
        return this.box;
    }
    getWorldBoundingBox() {
        return this.box.clone().applyMatrix4(this.matrixWorld);
    }
    constructor(_api, _scissor, _scissorBg, _square, container, camera, renderingManager, handleScene, visible = true) {
        super();
        this._api = _api;
        this._scissor = _scissor;
        this._scissorBg = _scissorBg;
        this._square = _square;
        this.renderingManager = renderingManager;
        this.handleScene = handleScene;
        this.travelRay = new Ray();
        this.handle = this.createHandle(camera, container);
        for (let i = 0; i < 6; i++) {
            const faceHandle = this.createFaceHandle(camera, container);
            this.faceHandles.push(faceHandle);
        }
        for (let i = 0; i < 8; i++) {
            const cornerHandle = this.createCornerHandle(camera, container);
            this.cornerHandles.push(cornerHandle);
        }
        this._color = _api.settingsDispatcher.settings.clipPlaneColor;
        this.box = new Box3();
        this.createCornerPositions();
        this.createBoxMesh();
        this.createBoxLines();
        this._api.eventDispatcher.subscribe("navigationstart" /* Web3DEventName.NavigationStart */, () => {
            if (!this.selected)
                return;
        });
        this._api.eventDispatcher.subscribe("navigationend" /* Web3DEventName.NavigationEnd */, () => {
            if (!this.selected)
                return;
            this.updateHandleColor();
        });
    }
    subscribeSelectionChange(callback) {
        this._onSelectionChange = callback;
    }
    updateVisualState(visualState) {
        this._clipBoxVisualState = visualState;
        this._updateVisualState(this._clipBoxVisualState);
    }
    addVisualBox() {
        if (!this.boxMesh.parent) {
            this.add(this.boxMesh);
            this.updateWorldMatrix(true, true);
        }
    }
    removeVisualBox() {
        if (this.boxMesh.parent) {
            this.remove(this.boxMesh);
        }
    }
    addMainHandle() {
        if (!this.handle.parent) {
            this.handleScene.add(this.handle);
        }
    }
    removeMainHandle() {
        if (this.handle.parent) {
            this.handleScene.remove(this.handle);
        }
    }
    addDragHandles() {
        for (const faceHandle of this.faceHandles) {
            if (!faceHandle.parent) {
                this.handleScene.add(faceHandle);
            }
        }
        for (const cornerHandle of this.cornerHandles) {
            if (!cornerHandle.parent) {
                this.handleScene.add(cornerHandle);
            }
        }
    }
    removeDragHandles() {
        for (const faceHandle of this.faceHandles) {
            if (faceHandle.parent) {
                this.handleScene.remove(faceHandle);
            }
        }
        for (const cornerHandle of this.cornerHandles) {
            if (cornerHandle.parent) {
                this.handleScene.remove(cornerHandle);
            }
        }
    }
    getPickableHandles() {
        if (!this.faceHandles[0].parent)
            return [];
        return this.cornerHandles.concat(this.faceHandles);
    }
    update(position, quaternion = new Quaternion(), size) {
        this.updateBoxSize(size);
        this.updateBoxMesh();
        this.updateBoxLines();
        this.position.copy(position);
        this.quaternion.copy(quaternion);
        this.updateWorldMatrix(true, true);
        this.setInitialHandlePositions();
        this.updateHandleColor();
    }
    updateDragHandlePositions() {
        const size = this._tmpVector3;
        this.box.getSize(size);
        this.handle.position.copy(this.position);
        // place face handle 0 0.5 * size.x to the left of the box in the direction of the left face.
        this.faceHandles[0].position.copy(this.position).addScaledVector(this.faceDirections[0], 0.5 * size.x);
        // place face handle 1 0.5 * size.this.x to the right of the box in the direction of the right face.
        this.faceHandles[1].position.copy(this.position).addScaledVector(this.faceDirections[1], 0.5 * size.x);
        // place face handle 2 0.5 * size.this.y below the box in the direction of the bottom face.
        this.faceHandles[2].position.copy(this.position).addScaledVector(this.faceDirections[2], 0.5 * size.y);
        // place face handle 3 0.5 * size.this.y above the box in the direction of the top face.
        this.faceHandles[3].position.copy(this.position).addScaledVector(this.faceDirections[3], 0.5 * size.y);
        // place face handle 4 0.5 * size.this.z behind the box in the direction of the back face.
        this.faceHandles[4].position.copy(this.position).addScaledVector(this.faceDirections[4], 0.5 * size.z);
        // place face handle 5 0.5 * size.this.z in front of the box in the direction of the front face.
        this.faceHandles[5].position.copy(this.position).addScaledVector(this.faceDirections[5], 0.5 * size.z);
        // place corner handles
        this.cornerHandles[0].position.copy(this.position)
            .addScaledVector(this.faceDirections[0], 0.5 * size.x)
            .addScaledVector(this.faceDirections[2], 0.5 * size.y)
            .addScaledVector(this.faceDirections[4], 0.5 * size.z);
        this.cornerHandles[1].position.copy(this.position)
            .addScaledVector(this.faceDirections[1], 0.5 * size.x)
            .addScaledVector(this.faceDirections[2], 0.5 * size.y)
            .addScaledVector(this.faceDirections[4], 0.5 * size.z);
        this.cornerHandles[2].position.copy(this.position)
            .addScaledVector(this.faceDirections[1], 0.5 * size.x)
            .addScaledVector(this.faceDirections[3], 0.5 * size.y)
            .addScaledVector(this.faceDirections[4], 0.5 * size.z);
        this.cornerHandles[3].position.copy(this.position)
            .addScaledVector(this.faceDirections[0], 0.5 * size.x)
            .addScaledVector(this.faceDirections[3], 0.5 * size.y)
            .addScaledVector(this.faceDirections[4], 0.5 * size.z);
        this.cornerHandles[4].position.copy(this.position)
            .addScaledVector(this.faceDirections[0], 0.5 * size.x)
            .addScaledVector(this.faceDirections[2], 0.5 * size.y)
            .addScaledVector(this.faceDirections[5], 0.5 * size.z);
        this.cornerHandles[5].position.copy(this.position)
            .addScaledVector(this.faceDirections[1], 0.5 * size.x)
            .addScaledVector(this.faceDirections[2], 0.5 * size.y)
            .addScaledVector(this.faceDirections[5], 0.5 * size.z);
        this.cornerHandles[6].position.copy(this.position)
            .addScaledVector(this.faceDirections[1], 0.5 * size.x)
            .addScaledVector(this.faceDirections[3], 0.5 * size.y)
            .addScaledVector(this.faceDirections[5], 0.5 * size.z);
        this.cornerHandles[7].position.copy(this.position)
            .addScaledVector(this.faceDirections[0], 0.5 * size.x)
            .addScaledVector(this.faceDirections[3], 0.5 * size.y)
            .addScaledVector(this.faceDirections[5], 0.5 * size.z);
        // update drag planes
        this.plusZDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[5], this.faceHandles[5].position);
        this.minusZDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[4], this.faceHandles[4].position);
        this.minusXDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[0], this.faceHandles[0].position);
        this.plusXDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[1], this.faceHandles[1].position);
        this.minusYDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[2], this.faceHandles[2].position);
        this.plusYDragPlane.setFromNormalAndCoplanarPoint(this.faceDirections[3], this.faceHandles[3].position);
    }
    updateFromCenterAndBox(center, box) {
        this.box.copy(box);
        this.updateBoxMesh();
        this.updateBoxLines();
        this.position.copy(center);
        this.updateWorldMatrix(true, true);
    }
    select() {
        this._selected = true;
        this._onSelectionChange(this._selected);
    }
    deselect() {
        this._selected = false;
        this._onSelectionChange(this._selected);
    }
    showLinesAsSelected() {
        for (let i = 0; i < 12; i++) {
            this.boxLines[i].material.color = this._api.settingsDispatcher.settings.selectionColor;
            this.boxLines[i].material.depthFunc = AlwaysDepth;
            this.boxLines[i].material.depthTest = false;
            this.boxLines[i].material.depthWrite = false;
            this.boxLines[i].material.needsUpdate = true;
        }
    }
    showLinesAsDeselected() {
        for (let i = 0; i < 12; i++) {
            this.boxLines[i].material.color = this._color;
            this.boxLines[i].material.depthFunc = LessEqualDepth;
            this.boxLines[i].material.depthTest = true;
            this.boxLines[i].material.depthWrite = true;
            this.boxLines[i].material.needsUpdate = true;
        }
    }
    translateHandle(ray) {
        let intersectionPoint = new Vector3();
        if (this.translatingHandleIndex > -1 && this.translatingHandleIndex < 6) {
            this._tmpRay.copy(this.travelRay);
            intersectionPoint = closestPointBetweenRays(this._tmpRay, ray);
            // this could be used to prevent dragging outside world bounding box
            // if (!this.isIntersectionPointInWorldBoundingBox(intersectionPoint))
            //     return;
            this.moveFaceHandle(intersectionPoint);
        }
        else if (this.translatingHandleIndex >= 6 && this.translatingHandleIndex <= 9) {
            // intersect ray with bottom drag plane
            ray.intersectPlane(this.minusZDragPlane, intersectionPoint);
            // this could be used to prevent dragging outside world bounding box
            // if (!this.isIntersectionPointInWorldBoundingBox(intersectionPoint))
            //     return;
            this.moveCornerHandle(intersectionPoint);
        }
        else if (this.translatingHandleIndex >= 10 && this.translatingHandleIndex <= 13) {
            // intersect ray with top drag plane
            ray.intersectPlane(this.plusZDragPlane, intersectionPoint);
            // this could be used to prevent dragging outside world bounding box
            // if (!this.isIntersectionPointInWorldBoundingBox(intersectionPoint))
            //     return;
            this.moveCornerHandle(intersectionPoint);
        }
    }
    setTranslatingHandle(handleId) {
        this.translatingHandleIndex = this.getHandleIndexFromId(handleId);
        this.setTravelRayFromHandleIndex();
    }
    getHandleFromIndex(handleIndex) {
        if (handleIndex > -1 && handleIndex < this.faceHandles.length) {
            return this.faceHandles[handleIndex];
        }
    }
    getHandleIndexFromId(handleId) {
        let index = -1;
        for (let i = 0; i < this.faceHandles.length; ++i) {
            const faceHandle = this.faceHandles[i];
            if (faceHandle.id === handleId) {
                index = i;
                break;
            }
        }
        for (let i = this.faceHandles.length; i < this.faceHandles.length + this.cornerHandles.length; i++) {
            const cornerHandle = this.cornerHandles[i - this.faceHandles.length];
            if (cornerHandle.id === handleId) {
                index = i;
                break;
            }
        }
        return index;
    }
    setMaxBoundingBox(box) {
        this.maxBoundingBox.copy(box);
    }
    setInitialHandlePositions() {
        if (this.faceDirections.length === 0) {
            for (let i = 0; i < 6; i++)
                this.faceDirections.push(new Vector3());
        }
        // set face directions from quaternion
        this.faceDirections[0].set(-1, 0, 0).applyQuaternion(this.quaternion); // left face
        this.faceDirections[1].set(1, 0, 0).applyQuaternion(this.quaternion); // right face
        this.faceDirections[2].set(0, -1, 0).applyQuaternion(this.quaternion); // bottom face
        this.faceDirections[3].set(0, 1, 0).applyQuaternion(this.quaternion); // top face
        this.faceDirections[4].set(0, 0, -1).applyQuaternion(this.quaternion); // back face
        this.faceDirections[5].set(0, 0, 1).applyQuaternion(this.quaternion); // front face
        this.updateDragHandlePositions();
    }
    isIntersectionPointInWorldBoundingBox(intersectionPoint) {
        return this.maxBoundingBox.containsPoint(intersectionPoint);
    }
    moveFaceHandle(worldPosition) {
        const handle = this.getHandleFromIndex(this.translatingHandleIndex);
        if (!handle)
            return;
        handle.position.copy(worldPosition);
        handle.updateMatrixWorld(true);
        this.updateBoxFromFaceHandle(this.translatingHandleIndex);
    }
    moveCornerHandle(worldPosition) {
        const intersectionPoint = this._tmpVector3;
        // Helper to update a face handle using a drag plane
        const updateFaceHandle = (dragPlane, dragNormal, dragPoint, faceHandleIdx, targetHandleIdx) => {
            dragPlane.setFromNormalAndCoplanarPoint(dragNormal, worldPosition);
            dragPlane.projectPoint(dragPoint, intersectionPoint);
            this.faceHandles[faceHandleIdx].position.copy(intersectionPoint);
            this.updateBoxFromFaceHandle(targetHandleIdx);
        };
        switch (this.translatingHandleIndex) {
            case 6:
                this.cornerHandles[0].position.copy(worldPosition);
                updateFaceHandle(this.minusXDragPlane, this.faceDirections[0], this.faceHandles[1].position, 0, 0);
                updateFaceHandle(this.minusYDragPlane, this.faceDirections[2], this.faceHandles[3].position, 2, 2);
                break;
            case 7:
                this.cornerHandles[1].position.copy(worldPosition);
                updateFaceHandle(this.plusXDragPlane, this.faceDirections[1], this.faceHandles[0].position, 1, 1);
                updateFaceHandle(this.minusYDragPlane, this.faceDirections[2], this.faceHandles[3].position, 2, 2);
                break;
            case 8:
                this.cornerHandles[2].position.copy(worldPosition);
                updateFaceHandle(this.plusXDragPlane, this.faceDirections[1], this.faceHandles[0].position, 1, 1);
                updateFaceHandle(this.plusYDragPlane, this.faceDirections[3], this.faceHandles[2].position, 3, 3);
                break;
            case 9:
                this.cornerHandles[3].position.copy(worldPosition);
                updateFaceHandle(this.minusXDragPlane, this.faceDirections[0], this.faceHandles[1].position, 0, 0);
                updateFaceHandle(this.plusYDragPlane, this.faceDirections[3], this.faceHandles[2].position, 3, 3);
                break;
            case 10:
                this.cornerHandles[4].position.copy(worldPosition);
                updateFaceHandle(this.minusXDragPlane, this.faceDirections[0], this.faceHandles[1].position, 0, 0);
                updateFaceHandle(this.minusYDragPlane, this.faceDirections[2], this.faceHandles[3].position, 2, 2);
                break;
            case 11:
                this.cornerHandles[5].position.copy(worldPosition);
                updateFaceHandle(this.plusXDragPlane, this.faceDirections[1], this.faceHandles[0].position, 1, 1);
                updateFaceHandle(this.minusYDragPlane, this.faceDirections[2], this.faceHandles[3].position, 2, 2);
                break;
            case 12:
                this.cornerHandles[6].position.copy(worldPosition);
                updateFaceHandle(this.plusXDragPlane, this.faceDirections[1], this.faceHandles[0].position, 1, 1);
                updateFaceHandle(this.plusYDragPlane, this.faceDirections[3], this.faceHandles[2].position, 3, 3);
                break;
            case 13:
                this.cornerHandles[7].position.copy(worldPosition);
                updateFaceHandle(this.minusXDragPlane, this.faceDirections[0], this.faceHandles[1].position, 0, 0);
                updateFaceHandle(this.plusYDragPlane, this.faceDirections[3], this.faceHandles[2].position, 3, 3);
                break;
            default:
                console.warn("ClipBox: Invalid handle index for moving corner handle.");
        }
    }
    updateBoxFromFaceHandle(index) {
        // Mapping: [handleA, handleB, faceDirection, axisProp]
        const faceMap = [
            [0, 1, 1, 'x'], // left face
            [0, 1, 1, 'x'], // right face
            [2, 3, 3, 'y'], // bottom face
            [2, 3, 3, 'y'], // top face
            [4, 5, 5, 'z'], // back face
            [4, 5, 5, 'z'], // front face
        ];
        if (index < 0 || index > 5) {
            console.warn("ClipBox: Invalid handle index for updating box from face handle.");
            return;
        }
        const [a, b, dir, axisProp] = faceMap[index];
        const tmp = this._tmpVector3;
        tmp.copy(this.faceHandles[b].position).sub(this.faceHandles[a].position);
        const difference = tmp.length();
        this.position.copy(this.faceHandles[a].position)
            .add(this.faceDirections[dir].clone().multiplyScalar(0.5 * difference));
        // Set min and max using property access
        this.box.min[axisProp] = -0.5 * difference;
        this.box.max[axisProp] = 0.5 * difference;
        this.updateDragHandlePositions();
        this.updateBoxMesh();
        this.updateBoxLines();
    }
    createHandle(camera, container) {
        const geometry = new MeshPointsGeometry();
        geometry.setPositions(new Float32Array([0, 0, 0]));
        geometry.computeBoundingSphere();
        const pointSize = 44;
        if (!this._handleMaterial)
            this._handleMaterial = createMeshPointIconMaterial(this._api, this._scissor, pointSize, new Color('#474655'));
        if (!this._handleBgMaterial)
            this._handleBgMaterial = createMeshPointIconMaterial(this._api, this._scissorBg, pointSize);
        geometry.addGroup(0, 1, 0);
        geometry.addGroup(0, 1, 1);
        geometry.boundingSphere.radius = pointSize;
        return new MeshPoints(geometry, [this._handleBgMaterial, this._handleMaterial], camera, container);
    }
    createFaceHandle(camera, container) {
        const geometry = new MeshPointsGeometry();
        geometry.setPositions(new Float32Array([0, 0, 0]));
        geometry.computeBoundingSphere();
        const pointSize = 22;
        if (!this._faceHandleMaterial) {
            this._faceHandleMaterial = createMeshPointIconMaterial(this._api, this._scissorBg, pointSize, this._api.settingsDispatcher.settings.selectionColor);
            this._faceHandleMaterialBehind = createMeshPointIconMaterial(this._api, this._scissorBg, pointSize, new Color(1.0, 0.9, 0.6));
        }
        geometry.addGroup(0, 1, 0);
        geometry.boundingSphere.radius = pointSize;
        return new MeshPoints(geometry, this._faceHandleMaterial, camera, container);
    }
    createCornerHandle(camera, container) {
        const geometry = new MeshPointsGeometry();
        geometry.setPositions(new Float32Array([0, 0, 0]));
        geometry.computeBoundingSphere();
        const pointSize = 16;
        if (!this._cornerHandleMaterial) {
            this._cornerHandleMaterial = createMeshPointIconMaterial(this._api, this._square, pointSize, this._api.settingsDispatcher.settings.selectionColor);
            this._cornerHandleMaterialBehind = createMeshPointIconMaterial(this._api, this._square, pointSize, new Color(1.0, 0.9, 0.7));
        }
        geometry.addGroup(0, 1, 0);
        geometry.boundingSphere.radius = pointSize;
        return new MeshPoints(geometry, this._cornerHandleMaterial, camera, container);
    }
    createCornerPositions() {
        for (let i = 0; i < 8; i++) {
            this.localCornerPositions.push(new Vector3());
        }
    }
    createBoxMesh() {
        this._boxGeometry = new BoxGeometry();
        for (let i = 0; i < 24; i++)
            this._api.settingsDispatcher.settings.selectionColor.toArray(this._boxGeometryColors, i * 3);
        this._boxGeometry.setAttribute("color", new Float32BufferAttribute(this._boxGeometryColors, 3));
        this._boxMeshMaterial = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.1, depthTest: true, depthWrite: true, side: DoubleSide });
        this.boxMesh = new Mesh(this._boxGeometry, this._boxMeshMaterial);
    }
    updateBoxSize(size) {
        this.box.min.x = -0.5 * size.x;
        this.box.min.y = -0.5 * size.y;
        this.box.min.z = -0.5 * size.z;
        this.box.max.x = 0.5 * size.x;
        this.box.max.y = 0.5 * size.y;
        this.box.max.z = 0.5 * size.z;
    }
    updateBoxMesh() {
        const size = this._tmpVector3;
        this.box.getSize(size);
        this.setBoxGeometrySize(size);
    }
    _updateVisualState(visualState) {
        switch (visualState) {
            case "controlsVisible" /* ClipBoxVisualState.CONTROLS_VISIBLE */:
                this.addMainHandle();
                this.addBoxLines();
                this.showLinesAsDeselected();
                this.removeVisualBox();
                this.removeDragHandles();
                break;
            case "controlsHidden" /* ClipBoxVisualState.CONTROLS_INVISIBLE */:
                this.removeMainHandle();
                this.removeDragHandles();
                this.removeVisualBox();
                this.removeBoxLines();
                break;
            case "selectedForMove" /* ClipBoxVisualState.SELECTED_FOR_MOVE */:
                this.removeMainHandle();
                this.removeDragHandles();
                this.updateHandleColor();
                this.addVisualBox();
                this.addBoxLines();
                this.showLinesAsSelected();
                break;
            case "selectedForResize" /* ClipBoxVisualState.SELECTED_FOR_RESIZE */:
                this.removeMainHandle();
                this.updateHandleColor();
                this.addDragHandles();
                this.addVisualBox();
                this.addBoxLines();
                this.showLinesAsSelected();
                break;
        }
    }
    updateHandleColor = (() => {
        const newForwardHandles = [-1, -1, -1];
        const newBackwardHandles = [-1, -1, -1];
        // Maps for corner handle material assignment
        const cornerMap = [
            [1, 2, 5, 6], // case 0:
            [0, 3, 4, 7], // case 1
            [2, 3, 6, 7], // case 2
            [0, 1, 4, 5], // case 3
            [4, 5, 6, 7], // case 4
            [0, 1, 2, 3], // case 5
        ];
        return () => {
            let maxDistance = 0;
            let maxDistanceIndex = 0;
            for (let i = 0; i < 3; i++) {
                const d1 = this.faceHandles[2 * i].position.distanceTo(this._api.camera.position);
                const d2 = this.faceHandles[2 * i + 1].position.distanceTo(this._api.camera.position);
                if (d1 > maxDistance) {
                    maxDistance = d1;
                    maxDistanceIndex = 2 * i;
                }
                if (d2 > maxDistance) {
                    maxDistance = d2;
                    maxDistanceIndex = 2 * i + 1;
                }
                if (d1 < d2) {
                    newForwardHandles[i] = 2 * i;
                    newBackwardHandles[i] = 2 * i + 1;
                }
                else {
                    newForwardHandles[i] = 2 * i + 1;
                    newBackwardHandles[i] = 2 * i;
                }
            }
            const faceHandleChange = !this.forwardHandles.every((h, i) => h === newForwardHandles[i]);
            if (faceHandleChange) {
                for (let i = 0; i < 3; i++) {
                    this.forwardHandles[i] = newForwardHandles[i];
                    this.backwardHandles[i] = newBackwardHandles[i];
                    this.faceHandles[this.forwardHandles[i]].material = this._faceHandleMaterial;
                    this.faceHandles[this.backwardHandles[i]].material = this._faceHandleMaterialBehind;
                }
                this._faceHandleMaterial.needsUpdate = true;
                this._faceHandleMaterialBehind.needsUpdate = true;
            }
            if (this.maxHandleIndex !== maxDistanceIndex) {
                this.maxHandleIndex = maxDistanceIndex;
                // Set all to behind first
                for (let i = 0; i < 8; i++) {
                    this.cornerHandles[i].material = this._cornerHandleMaterialBehind;
                }
                // Set the mapped ones to front
                for (const idx of cornerMap[maxDistanceIndex] || []) {
                    this.cornerHandles[idx].material = this._cornerHandleMaterial;
                }
                this._cornerHandleMaterial.needsUpdate = true;
                this._cornerHandleMaterialBehind.needsUpdate = true;
            }
        };
    })();
    setBoxGeometrySize(size) {
        const positions = this.boxMesh.geometry.attributes.position.array;
        const x = size.x / 2;
        const y = size.y / 2;
        const z = size.z / 2;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] = this._positionSigns[i] * x;
            positions[i + 1] = this._positionSigns[i + 1] * y;
            positions[i + 2] = this._positionSigns[i + 2] * z;
        }
        this.boxMesh.geometry.attributes.position.needsUpdate = true;
        this.boxMesh.geometry.computeBoundingBox();
        this.boxMesh.geometry.computeBoundingSphere();
    }
    createBoxLines() {
        for (let i = 0; i < 12; i++) {
            this.boxLines.push(new MeshLine(new MeshLineGeometry(), new Web3DLineMaterial({ color: this._color, linewidth: 2, depthTest: true, depthWrite: true, depthFunc: LessEqualDepth }, this._api.renderingManager.uniforms)));
            this.boxLines[i].userData.index = i + 6;
        }
    }
    addBoxLines() {
        for (let i = 0; i < 12; i++)
            this.add(this.boxLines[i]);
    }
    removeBoxLines() {
        for (let i = 0; i < 12; i++)
            this.remove(this.boxLines[i]);
    }
    updateBoxLines() {
        // update corner positions
        this.localCornerPositions[0].set(this.box.min.x, this.box.min.y, this.box.min.z);
        this.localCornerPositions[1].set(this.box.max.x, this.box.min.y, this.box.min.z);
        this.localCornerPositions[2].set(this.box.max.x, this.box.max.y, this.box.min.z);
        this.localCornerPositions[3].set(this.box.min.x, this.box.max.y, this.box.min.z);
        this.localCornerPositions[4].set(this.box.min.x, this.box.min.y, this.box.max.z);
        this.localCornerPositions[5].set(this.box.max.x, this.box.min.y, this.box.max.z);
        this.localCornerPositions[6].set(this.box.max.x, this.box.max.y, this.box.max.z);
        this.localCornerPositions[7].set(this.box.min.x, this.box.max.y, this.box.max.z);
        // bottom outline
        this.boxLines[0].update([
            this.localCornerPositions[0],
            this.localCornerPositions[1]
        ]);
        this.boxLines[1].update([
            this.localCornerPositions[1],
            this.localCornerPositions[2]
        ]);
        this.boxLines[2].update([
            this.localCornerPositions[2],
            this.localCornerPositions[3]
        ]);
        this.boxLines[3].update([
            this.localCornerPositions[3],
            this.localCornerPositions[0]
        ]);
        // side lines
        this.boxLines[4].update([
            this.localCornerPositions[0],
            this.localCornerPositions[4]
        ]);
        this.boxLines[5].update([
            this.localCornerPositions[1],
            this.localCornerPositions[5]
        ]);
        this.boxLines[6].update([
            this.localCornerPositions[2],
            this.localCornerPositions[6]
        ]);
        this.boxLines[7].update([
            this.localCornerPositions[3],
            this.localCornerPositions[7]
        ]);
        // top outline
        this.boxLines[8].update([
            this.localCornerPositions[4],
            this.localCornerPositions[5]
        ]);
        this.boxLines[9].update([
            this.localCornerPositions[5],
            this.localCornerPositions[6]
        ]);
        this.boxLines[10].update([
            this.localCornerPositions[6],
            this.localCornerPositions[7]
        ]);
        this.boxLines[11].update([
            this.localCornerPositions[7],
            this.localCornerPositions[4]
        ]);
        for (const boxLine of this.boxLines) {
            boxLine.geometry.computeBoundingBox();
        }
    }
    setTravelRayFromHandleIndex() {
        if (this.translatingHandleIndex > -1 && this.translatingHandleIndex < 6) {
            const faceHandle = this.faceHandles[this.translatingHandleIndex];
            this.travelRay.origin.copy(this.position);
            this.travelRay.direction.copy((faceHandle.position.clone()).sub(this.position).normalize());
        }
    }
}
//# sourceMappingURL=ClipBox.js.map