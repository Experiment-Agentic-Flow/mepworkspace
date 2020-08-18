import { Api } from "@technology/webgl-viewer/dist/esnext/Viewer/Api";
import { TrimbimModel } from "./Model/TrimbimModel";
import { Entity, EntityInfo } from "./GeometryEngine/ThreadWorkerMessages";
import * as interfaces from "@technology/webgl-viewer/dist/esnext/interfaces";
import { WebglViewerPlugin } from "@technology/webgl-viewer/dist/esnext/Viewer/WebglViewerPlugin";
import { HierarchyOptions, HierarchyType, Material, PropertyDefinition, Query, TrimbimPickPriority, TrimbimPlugin as ITrimbimPlugin, TrimbimSettings } from "./interfaces";
import { flatbuffers } from "flatbuffers";
export declare class TrimbimPlugin extends WebglViewerPlugin implements ITrimbimPlugin {
    settings?: TrimbimSettings;
    private _trimbimModels;
    private _api;
    private _modelBuilder;
    private _messenger;
    private _clipPlaneTool;
    get name(): string;
    constructor(settings?: TrimbimSettings);
    set api(api: Api);
    private _setupWorkers;
    private _processMessage;
    private isTrbFile;
    private isTrbBuffer;
    private isTrbUrl;
    private isTrimbim;
    private isTrb;
    private updateCamera;
    /**
     * @deprecated use getModel().transform() instead
     * Used to set the position, rotation and scale of a model.
     * @param  {string} modelId
     * @param  {Matrix4} matrix
     */
    transform(modelId: string, matrix: interfaces.Matrix4): void;
    private loadTrimbimFile;
    private loadTrimbimUrl;
    private loadTrimbimBuffer;
    private unload;
    /**
     * @deprecated use getModel().resetMaterial() instead
     */
    resetMaterial(modelId?: string, entityIds?: number[]): Promise<void>;
    /**
     * @deprecated use getModel().resetVisibility() instead
     */
    resetVisibility(modelId?: string): Promise<void>;
    /**
     * @deprecated use getModel().setVisibility() instead
     */
    setVisibility({ modelId, entityIds, visible }: {
        modelId?: string;
        entityIds?: number[];
        visible: boolean;
    }): Promise<any>;
    /**
     * @deprecated use getModel().getVisibleEntityIds() instead
     */
    getVisibleEntityIds(modelId: string, visible: boolean): Promise<number[]>;
    /**
     * @deprecated use getModel().setMaterial() instead
     */
    setMaterial({ modelId, entityIds, material }: {
        modelId?: string;
        entityIds?: number[];
        material: Material;
    }): Promise<any>;
    /**
     * @deprecated use getModel().resetPickPriority() instead
     */
    resetPickPriority(modelId?: string): Promise<void>;
    /**
     * @deprecated use getModel().setPickPriority() instead
     */
    setPickPriority({ modelId, entityIds, pickPriority }: {
        modelId?: string;
        entityIds?: number[];
        pickPriority: TrimbimPickPriority;
    }): Promise<any>;
    /**
     * @deprecated use getModel().guidsToEntityIds() instead
     */
    getEntityIds(modelId: string, guids: string[]): Promise<number[]>;
    /**
     * @deprecated use getModel().getEntityInfo() instead
     */
    getEntityInfo(modelId: string, entityId: number, hierarchyType?: HierarchyType): Promise<EntityInfo>;
    /**
     * @deprecated use getModel().getHierarchy() instead
     */
    getHierarchy(modelId: string, type: HierarchyType, options?: HierarchyOptions): Promise<EntityInfo[]>;
    /**
     * @deprecated use getModel().getPropertySetNames() instead
     */
    getPropertySetNames(modelId: string): Promise<string[]>;
    /**
     * @deprecated use getModel().getPropertyDefinitions() instead
     */
    getPropertyDefinitions(modelId: string, propertySetName: string): Promise<PropertyDefinition[]>;
    /**
     * @deprecated use getModel().getPropertyValues() instead
     */
    getPropertyValues(modelId: string, propertyName: string): Promise<Array<string | number | flatbuffers.Long>>;
    /**
     * @deprecated use getModel().getEntityIdsByQuery() instead
     */
    getEntityIdsByQuery(modelId: string, conditions: any): Promise<number[]>;
    /**
     * @deprecated use getModel().getEntities() instead
     */
    getEntities(modelId: string, entityIds: number[]): Promise<Entity[]>;
    /**
     * @deprecated use WebglViewer.selection and TrimbimPlugin.getModel().getEntities()
     */
    getSelectedEntities(): Promise<{
        modelId: string;
        entities: Entity[];
    }[]>;
    /**
     * @deprecated use getModel().query() instead
     */
    query(query: Query): Promise<Query>;
    getModelIds(): string[];
    getModel(modelId: string): TrimbimModel;
    /**
     * @deprecated use getModel() instead
     */
    private _getModel;
    private createModelBufferFromUrl;
    private createModel;
}
