export {HierarchyType, PropertyType, GeometryType as TrimbimGeometryType, IdentifierType, Sidedness, LineStyle, AlignmentType, OwnerHistoryState, OwnerHistoryChangeAction} from "./TrimBim_generated/index";
import {HierarchyType, PropertyType, IdentifierType, Sidedness, LineStyle, AlignmentType, OwnerHistoryState, OwnerHistoryChangeAction} from "./TrimBim_generated";
export {Long} from "flatbuffers";
import {Long} from "flatbuffers";
import {UUID} from "./UUID";
import {Color, Matrix4, Plane} from "three";
import {Frustum, Vector3} from "three";
import {LoadOptions} from "@technology/webgl-viewer/dist/esnext/common";

export interface TrimbimSettings {
    workerUrl?: string;
    clipPlaneColor?: Color;
    lodSetting?: LODSetting;

    // Recommended GPU memory usage (auto detected by default)
    gpuMemoryUsage?: number;
    geometryCacheSize?: number; // LRU cache size in bytes
}

export interface TrimbimLoadOptions extends LoadOptions {
    pauseGeometryUpdate?: boolean;
    editing?: boolean;
}

export interface WorkerCamera {
    frustum: Frustum;
    position: Vector3;
    fieldOfView: number;
    resolution: number;
    xr: boolean;
    trimbimSettings: TrimbimSettings;
    clipPlanes: Plane[];
}

export const enum LODSetting {
    High = 0.5,
    Optimal = 1,
    Low = 2
}

export interface Entity {
    id: number;
    identifierType: IdentifierType;
    identifier: string | UUID | number[];
    class: string;
}

export const enum TrimbimPickPriority {
    // 0 is default in ModelEntityState
    NORMAL = 0,
    HIGH = 1,
    NO_PICK = 2,
}

export interface IMetaMaterial {
    color?: Color;
    opacity?: number;
    transparent?: boolean;
    side?: Sidedness;
    lineStyle?: LineStyle;
    textureId?: number;
    metalness?: number;
    roughness?: number;
}

export interface Property {
    name: string;
    value: string | number | Long;
    type: PropertyType;
}

export interface PropertyDefinition {
    name: string;
    type: PropertyType;
}

export interface PropertySet {
    name?: string;
    properties?: Property[];
}

export interface Product {
    name: string;
    description: string;
    objectType: string;
    state: OwnerHistoryState;
    changeAction: OwnerHistoryChangeAction;
    creationDate: Long;
    lastModificationDate: Long;
    applicationIdentifier: string;
    applicationFullName: string;
    applicationVersion: string;
    organizationId: string;
    organizationDescription: string;
    organizationName: string;
    organizationRoles: string;
    personId: string;
    personFamilyName: string;
    personGivenName: string;
    personRoles: string;
    personMiddleNames: string;
}

export const enum AggregationOperator {
    SUM,
    SHARED
}

export interface PropertyAggregation {
    propertySetName: string;
    propertyName: string;
    operator: AggregationOperator;
    value?: string | number | Long;
    type?: PropertyType;
}

export interface DwgXref {
    filename: string;
    transform: Matrix4;
}

export const enum ClipPlaneEventName {
    Added = "clipplaneadded",
    RotationEnabled = "clipplanerotationenabled",
    RotationDisabled = "clipplanerotationdisabled"
}
