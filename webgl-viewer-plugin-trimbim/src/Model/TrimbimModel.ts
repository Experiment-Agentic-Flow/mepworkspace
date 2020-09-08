import { HoverableModel, Model, SnappedPickableModel } from "@technology/webgl-viewer/dist/esnext/Viewer/Model";
import {
    AggregatePropertiesMessage,
    Entity,
    EntityInfo,
    Hierarchy,
    ICameraUpdateMessage,
    IFilterEntitiesMessage,
    IGetBoundingBoxesMessage,
    IGetByStateMessage,
    IGetEntitiesMessage,
    IGetEntityInfoMessage,
    IGetHierarchyMessage,
    IGetHierarchyTreeMessage,
    IGetMaterialsMessage,
    IGetPropertyDefinitionsMessage,
    IGetPropertySetNamesMessage,
    IGetPropertyValuesMessage,
    IGuidsToEntityIdsMessage,
    ILoadMessage,
    IModifyStateMessage,
    IQueryMessage,
    IQueryPageMessage,
    IPickMessage,
    IResetStateMessage,
    ISettingsMessage,
    ITrimbimMaterialsMessage,
    MessageType,
    StateType,
    UpdateGeometryMessage
} from "../GeometryEngine/ThreadWorkerMessages";
import {
    Matrix4 as IMatrix4,
} from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Api } from "@technology/webgl-viewer/dist/esnext/Viewer/Api";
import { SelectableModel } from "@technology/webgl-viewer/dist/esnext/Viewer/Model";
import {
    Box3,
    Frustum,
    LineSegments,
    Matrix4,
    Mesh,
    Points,
    Ray,
    Vector3,
    Plane
} from "three";
import { IIntersection, SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";
import { UUID } from "../UUID";
import { Caster } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/Caster";
import { ThreadWorkerMessenger } from "../GeometryEngine/ThreadWorkerMessenger";
import * as interfaces from "../interfaces";
import {
    HierarchyType,
    IdentifierType,
    PropertyAggregation,
    PropertyDefinition,
    PropertySet,
    Query,
    TrimbimPickPriority,
    TrimbimSettings
} from "../interfaces";

import { IMetaMaterial } from "./ModelBuilderTypes";
import { ModelBuilder } from "./ModelBuilder";
import { PointerInput } from "@technology/webgl-viewer/dist/esnext/Viewer/InputHandler";
import { flatbuffers } from "flatbuffers";
import { colorToThreeJS, transformModel } from "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Utils";
import { Utils } from "../GeometryEngine/Utils";
import { ClipPlaneTool } from "../Tools/ClipPlaneTool";
import { Hit } from "../GeometryEngine/HitPoint";

export class TrimbimModel extends Model implements SelectableModel, HoverableModel, SnappedPickableModel, interfaces.TrimbimModel {
    private readonly _inverseTransform: Matrix4;

    _batches: Map<string | number, Mesh | LineSegments | Points> = new Map();

    private _updatingGeometry: boolean = false;
    private _loaded: boolean;

    readonly isSelectable = true;

    private _customMaterialEntityIds: Set<number> = new Set();
    private _onSelectionChange: () => void;

    private transformedRay = new Ray();
    private transformedFrustum = new Frustum();

    constructor(
        name: string,
        private _api: Api,
        private _modelBuilder: ModelBuilder,
        private _clipPlaneTool: ClipPlaneTool,
        private _settings: TrimbimSettings,
        private _messenger: ThreadWorkerMessenger,
    ) {
        super(name);

        this._inverseTransform = new Matrix4();
        this.frustumCulled = false;

        this._onSelectionChange = () => {
            const selection = this._api.selection.get(this.name);
            if (!selection || selection.length === 0)
                this.clearSelection();
            else
                this._setSelection(selection);
        };
    }

    async load(buffer: ArrayBuffer): Promise<void> {
        await this._loadFromBuffer(this.name, buffer);
        await this._updateSettings(this._settings);
        this._loaded = true;
        this._updatingGeometry = true;
        this._api.selection.subscribe(this._onSelectionChange);
    }

    isBuilding(): boolean {
        console.log(!this._loaded, this._updatingGeometry, this._modelBuilder.isProcessingQueue());
        return !this._loaded || this._updatingGeometry || this._modelBuilder.isProcessingQueue();
    }

    private async _updateSettings(settings: TrimbimSettings): Promise<void> {
        await this._messenger.request({ type: MessageType.SETTINGS, modelId: this.name, settings } as ISettingsMessage);
    }

    transform(matrix: IMatrix4): void {
        transformModel(this, matrix);
        this._api.camera.next(this._api.camera.value);
    }

    async getBoundingBox(entityIds?: number[]): Promise<Box3> {
        if (!entityIds)
            return this.boundingBox.value;

        const request: IGetBoundingBoxesMessage = {
            type: MessageType.GET_BOUNDINGBOXES,
            modelId: this.name,
            entityIdGroups: [entityIds]
        };
        const box = (await this._messenger.request(request)).boundingBoxes[0];
        return new Box3().copy(box).applyMatrix4(this.matrixWorld);
    }

    async getUntransformedBoundingBoxes(entityIds: number[]): Promise<Box3[]> {
        const message: IGetBoundingBoxesMessage = {
            type: MessageType.GET_BOUNDINGBOXES,
            modelId: this.name,
            entityIdGroups: entityIds.map(id => [id])
        };
        const boxes = (await this._messenger.request(message)).boundingBoxes;
        return boxes.map(b => new Box3().copy(b));
    }

    updateCamera = (() => {
        const transformedPosition = new Vector3();

        return async (frustum: Frustum, position: Vector3): Promise<void> => {
            this._updatingGeometry = true;
            // nuke all unprocessed "update finished" actions, as we are triggering a new geometry update sequence
            this._modelBuilder.removePendingUpdateFinishedAction(this.name);
            this._inverseTransform.getInverse(this.matrixWorld);

            const message = {
                type: MessageType.CAMERA_UPDATE,
                modelId: this.name,
                frustum: Utils.transformFrustum(frustum, this._inverseTransform),
                position: transformedPosition.copy(position).applyMatrix4(this._inverseTransform)
            } as ICameraUpdateMessage;

            await this._messenger.request(message);
        };
    })();

    onGeometryUpdateFinished(): void {
        this._updatingGeometry = false;
    }

    private _setSelection(entityIds: number[]): void {
        const requestSelection: IModifyStateMessage = {
            type: MessageType.MODIFY_STATE,
            modelId: this.name,
            stateType: StateType.SELECTION,
            entityIds
        };
        this._messenger.request(requestSelection);
    }

    private getClipPlanes(): Plane[] {
        const planes: Plane[] = [];
        for (const cp of this._clipPlaneTool)
            planes.push(cp.plane);
        return planes;
    }

    private toIntersection(hit: Hit, childrenEntityIds: number[], caster: Caster): IIntersection {
        return {
            point: new Vector3().copy(hit.point).applyMatrix4(this.matrixWorld),
            normal: hit.normal ? new Vector3().copy(hit.normal).transformDirection(this.matrixWorld).normalize() : undefined,
            distance: hit.distance,
            id: hit.entityId,
            childrenIds: childrenEntityIds,
            object: this,
            model: this,
            caster: caster,
            pickPriority: hit.pickPriority,
            snapType: hit.snapType
        } as IIntersection
    }

    private createPickMessage(caster: Caster): IPickMessage {
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;

        this._inverseTransform.getInverse(this.matrixWorld);

        const message = { type: MessageType.PICK } as IPickMessage;
        message.modelId = this.name;
        message.clipPlanes = this.getClipPlanes().map(p => p.clone().applyMatrix4(this._inverseTransform));

        if (caster.ray) {
            this.transformedRay.copy(caster.ray).applyMatrix4(this._inverseTransform);
            (message as IPickMessage).ray = this.transformedRay;
        }
        Utils.transformFrustum(caster.frustum, this._inverseTransform, this.transformedFrustum);
        message.frustum = this.transformedFrustum;
        return message;
    }

    async pick(caster: Caster): Promise<IIntersection> {
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;

        const message = this.createPickMessage(caster);
        if (!message) return;

        const response = await this._messenger.request(message);
        if (response.hits && response.hits.length) {
            // only single hit is returned for non-snapped pick
            return this.toIntersection(response.hits[0], response.childrenEntityIds, caster);
        }
    }

    async pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]> {
        if (!caster.frustum.intersectsBox(this.boundingBox.value))
            return;

        const message = this.createPickMessage(caster);
        if (!message) return;

        message.snapTypes = snapTypes;
        const response = await this._messenger.request(message);
        if (response.hits) {
            return response.hits.map(h => this.toIntersection(h, response.childrenEntityIds, caster));
        }
    }

    async pickFrustum(caster: Caster): Promise<IIntersection> {
        delete caster.ray; // only frustum should be included
        const message = this.createPickMessage(caster);
        if (!message) return;

        const response = await this._messenger.request(message);
        return {
            id: response.childrenEntityIds && response.childrenEntityIds.length > 0 ? response.childrenEntityIds[0] : null,
            childrenIds: response.childrenEntityIds,
            object: this,
            model: this
        } as IIntersection;
    }

    setHovered(event: PointerInput): void {
        const requestSelection: IModifyStateMessage = {
            type: MessageType.MODIFY_STATE,
            modelId: this.name,
            stateType: StateType.HOVER,
            entityIds: event ? [event.intersection.id] : null
        };
        this._messenger.request(requestSelection);
    }

    async setVisibility(visible: boolean, entityIds?: number[]): Promise<void> {
        if (visible && !entityIds)
            return this.resetVisibility(); // same result, but faster

        const transferObject: IModifyStateMessage = {
            type: MessageType.MODIFY_STATE,
            modelId: this.name,
            stateType: StateType.VISIBILITY,
            entityIds: entityIds,
            visible: visible
        };
        await this._messenger.request(transferObject);
    }

    async getVisibleEntityIds(visible: boolean): Promise<number[]> {
        const msg: IGetByStateMessage = {
            type: MessageType.GET_BY_STATE,
            modelId: this.name,
            visible: visible
        };
        return (await this._messenger.request<IGetByStateMessage>(msg)).entityIds;
    }

    async resetVisibility(): Promise<void> {
        const msg: IResetStateMessage = {
            type: MessageType.RESET_STATE,
            modelId: this.name,
            stateType: StateType.VISIBILITY
        };
        await this._messenger.request(msg);
    }

    async setMaterial(material: interfaces.Material, entityIds?: number[]): Promise<void> {
        if (!entityIds)
            entityIds = (await this.query({find: {}})).output.find.entityIds;

        const metaMaterial = {
            color: material.color ? colorToThreeJS(material.color).getHex() : undefined,
            opacity: material.opacity
        } as IMetaMaterial;
        this.setMetaMaterial(metaMaterial, entityIds);
    }

    private async setMetaMaterial(material: IMetaMaterial, entityIds: number[]): Promise<void> {
        const transferObject: IModifyStateMessage = {
            type: MessageType.MODIFY_STATE,
            modelId: this.name,
            stateType: StateType.MATERIAL,
            entityIds: entityIds,
            material
        };
        await this._messenger.request(transferObject);
        entityIds.forEach(id => this._customMaterialEntityIds.add(id));
    }

    async resetMaterial(entityIds?: number[]): Promise<void> {
        const msg: IResetStateMessage = {
            type: MessageType.RESET_STATE,
            modelId: this.name,
            stateType: StateType.MATERIAL,
            entityIds: entityIds
        };
        await this._messenger.request(msg);
        if (entityIds) entityIds.forEach(id => this._customMaterialEntityIds.delete(id));
        else this._customMaterialEntityIds.clear();
    }

    getCustomMaterialEntityIds(): number[] {
        return Array.from(this._customMaterialEntityIds);
    }

    async getMaterials(entityIds: number[]): Promise<IMetaMaterial[]> {
        const msg: IGetMaterialsMessage = {
            type: MessageType.GET_MATERIALS,
            modelId: this.name,
            entityIds: entityIds
        };
        return (await this._messenger.request(msg)).materials;
    }

    async setPickPriority(pickPriority: TrimbimPickPriority, entityIds?: number[]): Promise<void> {
        const transferObject: IModifyStateMessage = {
            type: MessageType.MODIFY_STATE,
            modelId: this.name,
            stateType: StateType.PICK_PRIORITY,
            entityIds: entityIds,
            pickPriority: pickPriority
        };
        await this._messenger.request(transferObject);
    }

    async resetPickPriority(): Promise<void> {
        const msg: IResetStateMessage = {
            type: MessageType.RESET_STATE,
            modelId: this.name,
            stateType: StateType.PICK_PRIORITY
        };
        await this._messenger.request(msg);
    }

    async getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority): Promise<number[]> {
        const msg: IGetByStateMessage = {
            type: MessageType.GET_BY_STATE,
            modelId: this.name,
            pickPriority: pickPriority
        };
        return (await this._messenger.request<IGetByStateMessage>(msg)).entityIds;
    }

    getHierarchy(type: HierarchyType, options?: any): Promise<EntityInfo[]> {
        const request: IGetHierarchyMessage = {
            type: MessageType.ENTITY_GETHIERARCHY,
            modelId: this.name,
            hierarchyType: type,
            options: options
        };

        return this._messenger.request(request).then(message => {
            const catalog = (<IGetHierarchyMessage>message).hierarchy;
            if (
                catalog.products !== undefined ||
                catalog.entities !== undefined ||
                catalog.propertySets !== undefined
            ) {
                TrimbimModel._unpackHierarchy(
                    (<IGetHierarchyMessage>message).hierarchy.hierarchy,
                    catalog
                );
            }
            return (<IGetHierarchyMessage>message).hierarchy.hierarchy;
        });
    }

    getHierarchyTree(entityIds: number[], hierarchyType: HierarchyType): Promise<{parentIds: number[], childrenIds: number[]}> {
        const request: IGetHierarchyTreeMessage = {
            type: MessageType.ENTITY_GETHIERARCHYTREE,
            modelId: this.name,
            hierarchyType: hierarchyType,
            entityIds: entityIds
        };
        return this._messenger.request(request).then(message => {return {parentIds: message.parentIds, childrenIds: message.childrenIds}});
    }

    private static _unpackHierarchy(nodes: EntityInfo[], catalog: Hierarchy): void {
        for (const node of nodes) {
            if (catalog.products !== undefined) {
                (<any>node).product = catalog.products.get(node.productId);
            }
            if (catalog.entities !== undefined) {
                (<any>node).entity = catalog.entities.get(node.id);
            }
            if (catalog.propertySets !== undefined) {
                if (node.propertySetIds !== undefined) {
                    const sets = new Array<PropertySet>(node.propertySetIds.length);
                    for (let i = 0; i < node.propertySetIds.length; i++) {
                        const propertySetId = node.propertySetIds[i];
                        sets[i] = catalog.propertySets.get(propertySetId);
                    }

                    (<any>node).properties = sets;
                } else {
                    (<any>node).properties = undefined;
                }
            }

            TrimbimModel._unpackHierarchy(node.children, catalog);
        }
    }

    guidsToEntityIds(guids: string[]): Promise<number[]> {
        const request: IGuidsToEntityIdsMessage = {
            type: MessageType.GUIDS_TO_ENTITYIDS,
            modelId: this.name,
            guids: guids
        };

        return this._messenger.request(request).then(message => {
            return message.entityIds;
        });
    }

    getEntityInfo(
        entityId: number,
        hierarchyType?: HierarchyType
    ): Promise<EntityInfo> {
        const request: IGetEntityInfoMessage = {
            type: MessageType.ENTITY_GETINFO,
            modelId: this.name,
            id: entityId,
            hierarchyType: hierarchyType
        };

        return this._messenger.request(request).then(message => {
            const entity = (<IGetEntityInfoMessage>message).entity;
            if (entity.identifierType === IdentifierType.Guid) {
                entity.identifier = new UUID({ data: (entity.identifier as any).data });
            }
            return {
                id: entityId,
                entity: (<IGetEntityInfoMessage>message).entity,
                product: (<IGetEntityInfoMessage>message).product,
                properties: (<IGetEntityInfoMessage>message).properties
            };
        });
    }

    getPropertySetNames(): Promise<string[]> {
        const request: IGetPropertySetNamesMessage = {
            type: MessageType.PROPERTY_GETSETNAMES,
            modelId: this.name,
        };

        return this._messenger.request(request).then(message => {
            return <string[]>(<IGetPropertySetNamesMessage>message).names;
        });
    }

    getPropertyDefinitions(setName: string): Promise<PropertyDefinition[]> {
        const request: IGetPropertyDefinitionsMessage = {
            type: MessageType.PROPERTY_GETPROPERTYDEFINITIONS,
            modelId: this.name,
            setName
        };

        return this._messenger.request(request).then(message => {
            return <PropertyDefinition[]>(<IGetPropertyDefinitionsMessage>message).properties;
        });
    }

    getPropertyValues(propertyName: string): Promise<Array<string | number | flatbuffers.Long>> {
        const request: IGetPropertyValuesMessage = {
            type: MessageType.PROPERTY_GETPROPERTYVALUES,
            modelId: this.name,
            propertyName
        };

        return this._messenger.request(request).then(message => {
            return (<IGetPropertyValuesMessage>message).properties;
        });
    }

    async aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): Promise<PropertyAggregation[]> {
        const message = {
            type: MessageType.AGGREGATE_PROPERTIES,
            modelId: this.name,
            entityIds: entityIds,
            aggregations: aggregations
        } as AggregatePropertiesMessage;
        return (await this._messenger.request(message)).aggregations;
    }

    async query(query: Query): Promise<Query> {
        const request: IQueryMessage = {
            type: MessageType.QUERY,
            modelId: this.name,
            query: query
        };

        const res = await this._messenger.request(request);

        if (request.query.find && request.query.find.stream) {
            const callback = (params: { page: number; pageSize: number }) => {
                const req: IQueryPageMessage = {
                    type: MessageType.QUERYPAGE,
                    modelId: this.name,
                    streamId: res.query.output.find.streamId,
                    page: params.page,
                    pageSize: params.pageSize
                };

                return this._messenger.request(req).then(r => r.data);
            };

            const output = res.query.output;
            output.find.callback = callback;
            return { output };
        } else {
            const output = res.query.output;
            return { output };
        }
    }

    getEntityIdsByQuery(conditions: any): Promise<number[]> {
        const request: IFilterEntitiesMessage = {
            type: MessageType.ENTITY_FILTER,
            modelId: this.name,
            conditions
        };

        return this._messenger
            .request(request)
            .then(message => <number[]>(<IFilterEntitiesMessage>message).entities);
    }

    getEntities(entityIds: number[]): Promise<Entity[]> {
        const request: IGetEntitiesMessage = {
            type: MessageType.ENTITY_GETENTITIESFROMIDS,
            modelId: this.name,
            entityIds
        };

        return this._messenger.request(request).then(message => {
            const entities = (<IGetEntitiesMessage>message).entities;

            for (let i = 0, l = entities.length; i < l; i++) {
                const entity = entities[i];

                if (entity.identifierType === IdentifierType.Guid) {
                    entity.identifier = new UUID({ data: (entity.identifier as any).data });
                }
            }

            return entities;
        });
    }

    updateGeometry(message: UpdateGeometryMessage): void {
        this._modelBuilder.addToQueue(message.actions);
    }

    addMaterial(message: ITrimbimMaterialsMessage): void {
        this._modelBuilder.addMaterials(message);
    }

    private async _loadFromBuffer(name: string, buffer: ArrayBuffer): Promise<void> {
        const geometry = {
            type: MessageType.LOAD,
            modelId: name,
            buffer
        } as ILoadMessage;

        const response = await this._messenger.request(geometry, [geometry.buffer]);

        this.boundingBox.value.min.copy(response.boundingBox.min);
        this.boundingBox.value.max.copy(response.boundingBox.max);
        this.boundingBox.next(this.boundingBox.value);
    }

    clearSelection(): void {
        const msg: IResetStateMessage = {
            type: MessageType.RESET_STATE,
            modelId: this.name,
            stateType: StateType.SELECTION
        };
        this._messenger.request(msg);
    }

    async dispose(): Promise<void> {
        this._loaded = false;
        this._api.selection.unsubscribe(this._onSelectionChange);
        await this._messenger.request({type: MessageType.UNLOAD, modelId: this.name});

        for (const [batchId, batch] of this._batches)
            this._modelBuilder.removeBatch(this, batchId, batch);
        this._modelBuilder.disposeMaterials(this.name);
    }
}
