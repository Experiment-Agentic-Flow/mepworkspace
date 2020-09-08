import { Trimble } from "../TrimBim_generated";
import { HitPoint } from "./HitPoint";
import { Geometry, GeometryBuilder, ObjectGeometryContainer } from "./GeometryBuilders/GeometryBuilder";
import { ObjectType } from "../Model/ModelBuilderTypes";
import { TrimbimGeometryType, TrimbimSettings } from "../interfaces";
import { Frustum, Ray } from "./ThreeMath";
import { LodManager } from "./LodManager";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { InstanceManager } from "./InstanceManager";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";
export declare class GeometryManager {
    model: Fbs.Model;
    private _lodManager;
    settings: TrimbimSettings;
    private geometryBuilders;
    private geometry;
    constructor(modelId: string, model: Fbs.Model, instanceManager: InstanceManager, _lodManager: LodManager);
    registerGeometryBuilder(handler: GeometryBuilder): void;
    private createEmptyContainer;
    getObject(instanceId: number, generate: boolean): ObjectGeometryContainer;
    getObjectType(geometryType: TrimbimGeometryType): ObjectType;
    pick(definition: Fbs.GeometryDefinition, snapType: SnapType, ray: Ray, frustum: Frustum): HitPoint[];
    createEmptyGeometry(): Geometry;
}
