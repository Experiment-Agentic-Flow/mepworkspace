import { GeometryDefinition, GeometryInstance, GridArc, GridLineContainer, GridLineSegment } from "../TrimBim_generated/index.js";
import { TrimbimGeometryType } from "../public-interfaces.js";
import { GeometryBuilder, } from "./GeometryBuilders/GeometryBuilder.js";
import { BRepGeometryBuilder, BRepWithNormalsGeometryBuilder, BRepWithUVGeometryBuilder } from "./GeometryBuilders/BRepGeometryBuilder.js";
import { Mesh8GeometryBuilder, Mesh8TexturedGeometryBuilder, MeshGeometryBuilder, MeshTexturedGeometryBuilder } from "./GeometryBuilders/MeshGeometryBuilder.js";
import { GraphicsGeometryBuilder } from "./GeometryBuilders/GraphicsGeometryBuilder.js";
import { SweptDiskSolidGeometryBuilder } from "./GeometryBuilders/SweptDiskSolidGeometryBuilder.js";
import { GridGeometryBuilder } from "./GeometryBuilders/GridGeometryBuilder.js";
import { BillboardTextGeometryBuilder, TexturedBillboardGeometryBuilder } from "./GeometryBuilders/BillboardGeometryBuilder.js";
import { GeometryUpdateMessenger } from "./GeometryUpdateMessenger.js";
import { Box3, MathUtils, Matrix4, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils.js";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
import { ModelState } from "./ModelState.js";
import { AlignmentGeometryBuilder } from "./GeometryBuilders/AlignmentGeometryBuilder.js";
import { getPerspectiveViewWorldSize, iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { LineGeometryBuilder } from "./GeometryBuilders/LineGeometryBuilder.js";
import { FrustumHelper } from "@technology/web3d/dist/esnext/Helpers/FrustumHelper.js";
import { CenterPickHelper } from "./CenterPickHelper.js";
import { SurfaceSmoothingGeometryBuilder } from "./GeometryBuilders/SurfaceSmoothingGeometryBuilder.js";
/**
 * This class managers trimbim geometry building and picking
 * All GeometryBuilder implementations are initialized here
 */
export class GeometryManager {
    modelId;
    messenger;
    boundingBoxManager;
    entityState;
    layerManager;
    queryManager;
    textureManager;
    materialIdMap;
    geometryBuilders = new Map();
    geometry;
    entities;
    geometryMessenger;
    camera;
    trimbimSettings;
    visibilityPlanes;
    previousCameraDirection = new Vector3();
    previousCameraPosition = new Vector3();
    instancesProcessedForCurrentCamera = 0;
    instanceIndex = 0;
    updateFinished = false;
    instanceState;
    instance = new GeometryInstance();
    definition = new GeometryDefinition();
    instancesLength;
    instanceIdsSortedBySize;
    checksum = new Checksum();
    centerPicker;
    get geometryStateFull() {
        return { starts: new Uint32Array([0]), counts: new Uint32Array([0xffffffff]) };
    }
    constructor(modelId, messenger, model, boundingBoxManager, entityState, layerManager, queryManager, textureManager, materialIdMap) {
        this.modelId = modelId;
        this.messenger = messenger;
        this.boundingBoxManager = boundingBoxManager;
        this.entityState = entityState;
        this.layerManager = layerManager;
        this.queryManager = queryManager;
        this.textureManager = textureManager;
        this.materialIdMap = materialIdMap;
        this.geometryMessenger = new GeometryUpdateMessenger(modelId, messenger);
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.instancesLength = this.geometry.instancesLength();
        this.instanceState = new ModelState(this.instancesLength);
        this.instanceIdsSortedBySize = new Int32Array(this.instancesLength);
        this.centerPicker = new CenterPickHelper(this.queryManager);
        this.registerGeometryBuilders();
        this.sortInstancesBySize();
    }
    registerGeometryBuilders() {
        this.registerGeometryBuilder(new BRepGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BRepWithNormalsGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BRepWithUVGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new MeshGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new Mesh8GeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new MeshTexturedGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new Mesh8TexturedGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new GraphicsGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new SweptDiskSolidGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new GridGeometryBuilder(this.modelId, this.geometry, this.textureManager));
        this.registerGeometryBuilder(new TexturedBillboardGeometryBuilder(this.modelId, this.geometry));
        this.registerGeometryBuilder(new BillboardTextGeometryBuilder(this.modelId, this.geometry, this.textureManager));
        this.registerGeometryBuilder(new AlignmentGeometryBuilder(this.modelId, this.geometry));
    }
    async createGeometryPrototypes() {
        for (const gb of this.geometryBuilders.values())
            await gb.createGeometryPrototypes();
    }
    registerGeometryBuilder(handler) {
        this.geometryBuilders.set(handler.geometryType, handler);
    }
    sortInstancesBySize() {
        for (let i = 0; i < this.instancesLength; i++)
            this.instanceIdsSortedBySize[i] = i;
        this.instanceIdsSortedBySize.sort((a, b) => this.boundingBoxManager.getSize(b) - this.boundingBoxManager.getSize(a));
    }
    updateLoop(timestamp) {
        try {
            if (this.instancesProcessedForCurrentCamera < this.instancesLength && this.camera) {
                // process X or more instances during Y ms
                for (let i = 0; i < this.instancesLength && (performance.now() - timestamp < 10 || i < 50); i++) {
                    // update larger instances first (index is restarted on camera update)
                    this.updateInstanceGeometry(this.instanceIdsSortedBySize[this.instanceIndex]);
                    this.instanceIndex++;
                    if (this.instanceIndex >= this.instancesLength)
                        this.instanceIndex = 0;
                    this.instancesProcessedForCurrentCamera++;
                }
            }
            if (this.instancesProcessedForCurrentCamera >= this.instancesLength && !this.updateFinished) {
                this.geometryMessenger.send({ actionType: 3 /* ActionType.UPDATE_FINISHED */, modelId: this.modelId });
                this.updateFinished = true;
            }
        }
        catch (e) {
            this.reportError(e);
        }
    }
    updateInstanceState(instanceId, lodLevel, force = false) {
        const entityId = this.getEntityId(instanceId);
        const visible = this.entityState.isVisibleByHierarchy(entityId) && this.entityState.isSelfVisible(entityId);
        const shownVisibilityState = this.instanceState.isVisible(instanceId);
        const selected = this.entityState.isSelectedByHierarchy(entityId);
        const shownSelectionState = this.instanceState.isSelected(instanceId);
        const hovered = this.entityState.isHoveredByHierarchy(entityId);
        const shownHoverState = this.instanceState.isHovered(instanceId);
        const customMaterialId = this.entityState.getCustomMaterialIdByHierarchy(entityId);
        const shownCustomMaterialId = this.instanceState.getCustomMaterialId(instanceId);
        if (visible !== shownVisibilityState ||
            selected !== shownSelectionState ||
            hovered !== shownHoverState ||
            customMaterialId !== shownCustomMaterialId ||
            force)
            this.setInstanceState(instanceId, visible, selected, hovered, customMaterialId, lodLevel);
    }
    isVisible(instanceId) {
        return this.isVisibleByCamera(instanceId) &&
            this.isVisibleByState(instanceId);
    }
    isVisibleByCamera(instanceId) {
        const transformedBox = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        return this.isVisibleByClipPlanes(transformedBox) &&
            this.isVisibleByCameraDistance(instanceId, transformedBox);
    }
    isVisibleByClipPlanes(transformedBox) {
        return FrustumHelper.planesIntersectBox(this.visibilityPlanes, transformedBox);
    }
    isVisibleByCameraDistance(instanceId, transformedBox) {
        const diagonal = this.boundingBoxManager.getSize(instanceId);
        // billboards
        if (diagonal === 0)
            return true;
        const distance = transformedBox.distanceToPoint(this.camera.position);
        const pixelSize = this.getApproxPixelSize(diagonal, distance);
        if (diagonal > 2)
            return pixelSize > 5;
        return pixelSize > 20;
    }
    isVisibleByState(instanceId) {
        this.geometry.instances(instanceId, this.instance);
        return this.entityState.isVisibleByHierarchy(this.instance.entityId()) && this.entityState.isSelfVisible(this.instance.entityId()) &&
            this.layerManager.isVisible(this.instance.layerId());
    }
    getApproxPixelSize = (() => {
        let perspectiveViewWorldSize;
        let prevCameraFov;
        return (size, distance) => {
            let viewWorldSize;
            if (this.camera.orthoSize) {
                viewWorldSize = this.camera.orthoSize;
            }
            else {
                if (this.camera.fieldOfView !== prevCameraFov) {
                    perspectiveViewWorldSize = getPerspectiveViewWorldSize(this.camera.fieldOfView, 1);
                    prevCameraFov = this.camera.fieldOfView;
                }
                viewWorldSize = perspectiveViewWorldSize * distance;
            }
            const screenSize = size / viewWorldSize;
            return screenSize * this.camera.resolution;
        };
    })();
    setCamera(camera) {
        this.camera = camera;
        this.forceUpdate();
        this.restartInstanceIndex();
        if (this.camera.clipPlanes) {
            this.visibilityPlanes = [...this.camera.frustum.planes];
            this.visibilityPlanes.push(...this.camera.clipPlanes);
        }
        else {
            this.visibilityPlanes = this.camera.frustum.planes;
        }
    }
    setSettings(trimbimSettings) {
        this.trimbimSettings = trimbimSettings;
        GeometryBuilder.maxCacheSize = trimbimSettings.geometryCacheSize;
        for (const gb of this.geometryBuilders.values()) {
            if (gb instanceof SurfaceSmoothingGeometryBuilder)
                gb.trimbimSettings = trimbimSettings;
        }
    }
    restartInstanceIndex() {
        // restart instance index to process large instances first
        // in case if camera is changed significantly
        const direction = this.camera.frustum.planes[4].normal;
        if (direction.angleTo(this.previousCameraDirection) > 10 * MathUtils.DEG2RAD) {
            this.instanceIndex = 0;
            this.previousCameraDirection.copy(direction);
        }
        if (this.camera.position.distanceToSquared(this.previousCameraPosition) > 20 * 20) {
            this.instanceIndex = 0;
            this.previousCameraPosition.copy(this.camera.position);
        }
    }
    forceUpdate() {
        this.updateFinished = false;
        this.instancesProcessedForCurrentCamera = 0;
        this.geometryMessenger.removePendingUpdateFinishedAction();
    }
    forceStateUpdate(entityIds) {
        if (entityIds && this.camera) {
            for (const entityId of entityIds) {
                const instanceIds = this.boundingBoxManager.getEntityInstanceIds(entityId);
                if (instanceIds) {
                    for (const instanceId of instanceIds)
                        this.updateInstanceGeometry(instanceId);
                }
            }
        }
        this.forceUpdate();
    }
    /**
     * Creates an InstanceGeometry object for the given instance, and populates it with meta data.
     * Does not build the geometry.
     */
    getEmptyInstanceGeometry = (() => {
        const transform = new Matrix4();
        const boundingBox = new Box3();
        const instanceGeometry = {};
        return (instanceId, trbInstance, trbDefinition) => {
            TrimbimUtils.getTransform(trbInstance, this.entities, this.geometry, transform);
            TrimbimUtils.getBoundingBox(trbDefinition, boundingBox);
            instanceGeometry.instanceId = instanceId;
            instanceGeometry.materialId = this.materialIdMap[trbInstance.surfaceMaterialId()];
            instanceGeometry.transform = transform;
            instanceGeometry.boundingBox = boundingBox;
            delete instanceGeometry.geometries;
            return instanceGeometry;
        };
    })();
    setEntityTransform(entityId, firstInstanceGlobalTransform) {
        // TODO: make this method to take entity global transform as a parameter, instead of instance transform
        // find first instance
        for (let i = 0; i < this.instancesLength; i++) {
            this.geometry.instances(i, this.instance);
            if (this.instance.entityId() === entityId)
                break;
        }
        const instancePlacement = this.geometry.localPlacements(this.instance.localPlacementId());
        const instanceTransform = TrimbimUtils.placementToMatrix4(instancePlacement, new Matrix4());
        firstInstanceGlobalTransform.multiply(instanceTransform.invert());
        TrimbimUtils.setTransform(entityId, this.entities, firstInstanceGlobalTransform);
        // update cached bounding boxes
        for (let i = 0; i < this.instancesLength; i++) {
            if (this.instance.entityId() === entityId) {
                this.boundingBoxManager.calculateTransformedBoundingBox(i);
            }
        }
    }
    getGeometryId(instanceId, geometryIndex, lodLevel) {
        return this.checksum.clear().add(instanceId).add(geometryIndex).add(lodLevel).get();
    }
    updateInstanceGeometry(instanceId) {
        if (this.isVisible(instanceId)) {
            if (this.instanceState.isVisible(instanceId))
                this.updateInstanceState(instanceId, 0);
            else
                this.showInstanceGeometry(instanceId, 0);
        }
        else if (this.instanceState.isVisible(instanceId)) {
            this.hideInstanceGeometry(instanceId, 0);
        }
    }
    /**
     * Shows the given instance, building it if necessary and requests the main thread to add it to
     * the scene, with its corresponding state.
     */
    showInstanceGeometry(instanceId, lodLevel) {
        const ig = this.getInstanceGeometry(instanceId, lodLevel);
        if (ig.geometries) {
            const entityId = this.getEntityId(instanceId);
            const isVisible = this.entityState.isVisibleByHierarchy(entityId) && this.entityState.isSelfVisible(entityId);
            const isSelected = this.entityState.isSelectedByHierarchy(entityId);
            const isHovered = this.entityState.isHoveredByHierarchy(entityId);
            const customMaterialId = this.entityState.getCustomMaterialIdByHierarchy(entityId);
            const state = this.createBatchState(instanceId, isVisible, isSelected, isHovered, customMaterialId);
            iterate(ig.geometries, (g, i) => {
                this.addGeometry(this.getGeometryId(instanceId, i, lodLevel), g, undefined, ig.materialId, ig.transform, ig.boundingBox, state, lodLevel, entityId, true);
            });
        }
    }
    getGeometries(geometryBuilder, geometryIndex, buildIfEmpty, lodLevel) {
        if (geometryBuilder.lineLODType === 2 /* LineLODType.BuilderGenerated */ && lodLevel === 1 /* LODLevel.Line */)
            return geometryBuilder.getLineLODGeometry(geometryIndex, buildIfEmpty);
        else {
            return geometryBuilder.getGeometries(geometryIndex, buildIfEmpty);
        }
    }
    getInstanceGeometry(instanceId, lodLevel) {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        const instanceGeometry = this.getEmptyInstanceGeometry(instanceId, this.instance, this.definition);
        const geometryBuilder = this.geometryBuilders.get(this.definition.type());
        if (geometryBuilder) {
            try {
                instanceGeometry.geometries = this.getGeometries(geometryBuilder, this.definition.index(), true, lodLevel);
            }
            catch (e) {
                this.reportError(e);
            }
        }
        return instanceGeometry;
    }
    setInstanceState(instanceId, visible, selected, hovered, customMaterialId, lodLevel) {
        const state = this.createBatchState(instanceId, visible, selected, hovered, customMaterialId);
        const definitionId = this.geometry.instances(instanceId, this.instance).definitionId();
        this.geometry.definitions(definitionId, this.definition);
        const geometries = this.getGeometries(this.geometryBuilders.get(this.definition.type()), this.definition.index(), false, lodLevel);
        iterate(geometries, (geometry, i) => {
            this.sendGeometryState(this.getGeometryId(instanceId, i, lodLevel), geometry.objectType, this.materialIdMap[this.instance.surfaceMaterialId()], geometry.textureId, state, lodLevel);
        });
    }
    createBatchState(instanceId, isVisible, isSelected, isHovered, customMaterialId) {
        this.instanceState.setVisible(instanceId, isVisible);
        this.instanceState.setSelected(instanceId, isSelected);
        this.instanceState.setHovered(instanceId, isHovered);
        this.instanceState.setCustomMaterialId(instanceId, customMaterialId);
        return {
            visible: isVisible && customMaterialId === 0 ? this.geometryStateFull : undefined,
            selected: isSelected ? this.geometryStateFull : undefined,
            hovered: isHovered ? this.geometryStateFull : undefined,
            customMaterialRanges: customMaterialId !== 0 ? this.geometryStateFull : undefined,
            customMaterialIds: customMaterialId !== 0 ? new Uint16Array([customMaterialId]) : undefined,
        };
    }
    getEntityId(instanceId) {
        return this.geometry.instances(instanceId, this.instance).entityId();
    }
    sendGeometryState(batchId, objectType, materialId, textureId, state, lodLevel) {
        this.geometryMessenger.send({
            actionType: 2 /* ActionType.SET_BATCH_STATE */,
            modelId: this.modelId,
            batchId: batchId,
            objectType: objectType,
            materialId: materialId,
            textureId: textureId,
            state: state,
            lodLevel: lodLevel
        });
    }
    addGeometry(batchId, geometry, instanceIds, materialId, transform, boundingBox, state, lodLevel, entityId, cloneBuffers = false) {
        const positions = cloneBuffers && geometry.positions ? new Float32Array(geometry.positions) : geometry.positions; // only 32 bit arrays supported by WebGL
        const normals = cloneBuffers && geometry.normals ? new Int16Array(geometry.normals) : geometry.normals;
        const indices = cloneBuffers && geometry.indices ? geometry.indices.slice() : geometry.indices; // using slice to be same type array
        const uvs = cloneBuffers && geometry.uvs ? new Float32Array(geometry.uvs) : geometry.uvs;
        const pointUvs = cloneBuffers && geometry.pointUvs ? new Float32Array(geometry.pointUvs) : geometry.pointUvs;
        const pointSizes = cloneBuffers && geometry.pointSizes ? new Float32Array(geometry.pointSizes) : geometry.pointSizes;
        const ids = cloneBuffers && instanceIds ? new Float32Array(instanceIds) : instanceIds;
        this.geometryMessenger.send({
            actionType: 0 /* ActionType.ADD_BATCH */,
            modelId: this.modelId,
            objectType: geometry.objectType,
            batchId: batchId,
            userData: { id: batchId, entityId: entityId },
            state: state,
            indices: indices,
            positions: positions,
            normals: normals,
            uvs: uvs,
            pointUvs: pointUvs,
            pointSizes: pointSizes,
            ids: ids,
            materialId: materialId,
            textureId: geometry.textureId,
            transform: transform.clone(),
            boundingBox: boundingBox.clone(),
            lodLevel: lodLevel
        });
    }
    hideInstanceGeometry(instanceId, lodLevel) {
        this.instanceState.setVisible(instanceId, false);
        const definitionId = this.geometry.instances(instanceId, this.instance).definitionId();
        this.geometry.definitions(definitionId, this.definition);
        const geometries = this.getGeometries(this.geometryBuilders.get(this.definition.type()), this.definition.index(), false, lodLevel);
        iterate(geometries, (g, i) => {
            this.removeGeometry(this.getGeometryId(instanceId, i, lodLevel));
        });
    }
    removeGeometry(batchId) {
        this.geometryMessenger.send({
            actionType: 1 /* ActionType.REMOVE_BATCH */,
            modelId: this.modelId,
            batchId: batchId,
            userData: { id: batchId },
        });
    }
    getIsMesh(geometryType) {
        return this.geometryBuilders.has(geometryType) && (this.geometryBuilders.get(geometryType).snapGeometryType === 0 /* GeometryType.MESH */ || geometryType === TrimbimGeometryType.SweptDiskSolid);
    }
    pick = (() => {
        const points = [];
        return (definition, entityId, snapType, ray, frustum, clipPlanes) => {
            points.length = 0;
            const type = definition.type();
            const geometryIndex = definition.index();
            const gb = this.geometryBuilders.get(type);
            if (gb === undefined)
                return [];
            try {
                const hitpoints = snapType === 2 /* SnapType.POINT */ ? gb.pickPoint(geometryIndex, ray, frustum) :
                    snapType === 1 /* SnapType.LINE */ ? gb.pickLine(geometryIndex, ray, frustum) :
                        snapType === 0 /* SnapType.FACE */ ? gb.pickFace(geometryIndex, ray, frustum) :
                            snapType === undefined ? gb.pick(geometryIndex, ray, frustum) : undefined;
                if (hitpoints && hitpoints.length)
                    points.push(...hitpoints);
                this.pickCenter(gb, definition, entityId, snapType, ray, frustum, points);
                this.pickSection(gb, geometryIndex, snapType, ray, frustum, clipPlanes, points);
                for (const p of points)
                    p.snapGeometryType = gb.snapGeometryType;
                return points;
            }
            catch (e) {
                this.reportError(e);
            }
        };
    })();
    pickSection(gb, geometryIndex, snapType, ray, frustum, clipPlanes, points) {
        const sgb = gb;
        if (clipPlanes.length && sgb.pickClipPlaneSectionLine) {
            if (snapType === 1 /* SnapType.LINE */)
                points.push(...sgb.pickClipPlaneSectionLine(geometryIndex, ray, frustum, clipPlanes));
            if (snapType === 2 /* SnapType.POINT */)
                points.push(...sgb.pickClipPlaneSectionPoint(geometryIndex, frustum, clipPlanes));
        }
    }
    pickCenter(gb, definition, entityId, snapType, ray, frustum, points) {
        if (snapType === 4 /* SnapType.CENTER_POINT */) {
            this.centerPicker.pickCenterPoint(gb, definition.index(), ray, frustum, points);
        }
        else if (snapType === 3 /* SnapType.CENTER_LINE */) {
            this.centerPicker.pickCentralLine(gb, definition, ray, frustum, entityId, points);
        }
    }
    reportError(e) {
        console.error(e);
        this.messenger.request({
            type: 1 /* MessageType.ERROR */,
            modelId: this.modelId,
            errorMessage: e.toString(),
            stackTrace: e.stack
        });
    }
    pickFollowLine(instanceId, ray, pointIterator) {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        let hit = { point: undefined, instanceId, entityId: 0, pickPriority: 0 /* TrimbimPickPriority.NORMAL */, cameraDistanceSq: 0 };
        const gb = this.geometryBuilders.get(this.definition.type());
        if (gb instanceof LineGeometryBuilder) {
            let minRayDistSq = Infinity;
            gb.pickLineWithCallback(this.definition.index(), ray, (pointOnRay, pointOnSegment, start, end, rayDistanceSq) => {
                if ((pointIterator.originPointId === undefined || pointIterator.originPointId === null) ||
                    (((pointIterator.currentPointId - pointIterator.originPointId) < 5)
                        && ((pointIterator.currentPointId - pointIterator.originPointId) >= -5))) {
                    if (rayDistanceSq <= minRayDistSq) {
                        minRayDistSq = rayDistanceSq;
                        hit.point = pointOnSegment.clone();
                        hit.snapLineStart = start.clone();
                        hit.snapLineEnd = end.clone();
                        hit.instanceId = pointIterator.currentPointId;
                    }
                }
                pointIterator.currentPointId++;
            });
            return hit;
        }
    }
    collide(definition, capsule, intersection) {
        const type = definition.type();
        const geometryIndex = definition.index();
        const gb = this.geometryBuilders.get(type);
        if (gb === undefined)
            return false;
        else
            return gb.intersectCapsule(geometryIndex, capsule, intersection);
    }
    getEntityIdsWithGeometry() {
        const entityIds = new Set();
        for (let instanceId = 0; instanceId < this.instancesLength; instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            entityIds.add(this.instance.entityId());
        }
        return Array.from(entityIds);
    }
    getGridTags(instanceId) {
        this.geometry.instances(instanceId, this.instance);
        this.geometry.definitions(this.instance.definitionId(), this.definition);
        if (this.definition.type() !== TrimbimGeometryType.GridLineContainer)
            return [];
        const tags = [];
        const grid = new GridLineContainer();
        const segment = new GridLineSegment();
        const gridArc = new GridArc();
        this.geometry.gridLineContainers(this.definition.index(), grid);
        const gridLineSegmentsLength = grid.gridLineSegmentsLength();
        const gridLinesLength = gridLineSegmentsLength + grid.gridArcsLength();
        for (let i = 0; i < gridLinesLength; i++) {
            if (i < gridLineSegmentsLength) {
                grid.gridLineSegments(i, segment);
                tags.push(segment.axisTag());
            }
            else {
                grid.gridArcs(i - gridLineSegmentsLength, gridArc);
                tags.push(gridArc.axisTag());
            }
        }
        return tags;
    }
    dispose() {
        this.geometryMessenger.dispose();
        for (const gb of this.geometryBuilders.values())
            gb.dispose();
    }
}
//# sourceMappingURL=GeometryManager.js.map