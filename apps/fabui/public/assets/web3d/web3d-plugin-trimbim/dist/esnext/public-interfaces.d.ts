export { HierarchyType, PropertyType, GeometryType as TrimbimGeometryType, IdentifierType, Sidedness, LineStyle, AlignmentType, OwnerHistoryState, OwnerHistoryChangeAction } from "./TrimBim_generated/index.js";
import { GeometryType as TrimbimGeometryType } from "./TrimBim_generated/index.js";
import { PropertyType, IdentifierType, Sidedness, LineStyle, OwnerHistoryState, OwnerHistoryChangeAction } from "./TrimBim_generated/index.js";
import { UUID } from "./UUID.js";
import { Color, Matrix4 } from "three";
import { Vector3 } from "three";
import { LoadOptions } from "@technology/web3d/dist/esnext/common.js";
export interface TrimbimSettings {
    workerUrl?: string;
    clipPlaneColor?: Color;
    lodSetting?: LODSetting;
    stateHistorySize?: number;
    surfaceSmoothing?: boolean;
    /**
     * @deprecated use Settings.maxGpuMemoryCache instead
     */
    gpuMemoryUsage?: number;
    /**
     * @deprecated use Settings.maxMemoryCache instead
     */
    geometryCacheSize?: number;
}
export interface TrimbimLoadOptions extends LoadOptions {
    pauseGeometryUpdate?: boolean;
    /**
     * @experimental feature, do not use in production
     */
    editing?: boolean;
    /**
     * @experimental feature, do not use in production
     */
    testFailure?: TestFailure;
}
export declare const enum LODSetting {
    High = 0.5,
    Optimal = 1,
    Low = 2
}
export declare const enum TestFailure {
    FailOnLoad = 0,
    FailParsing = 1
}
export interface Entity {
    id: number;
    identifierType: IdentifierType;
    identifier: string | UUID | number[];
    class: string;
    transform: Matrix4;
}
export declare const enum TrimbimPickPriority {
    NORMAL = 0,
    HIGH = 1,
    NO_PICK = 2
}
export interface IMetaMaterial {
    color?: Color;
    opacity?: number;
    transparent?: boolean;
    side?: Sidedness;
    lineStyle?: LineStyle;
    lineWidth?: number;
    textureId?: number;
    metalness?: number;
    roughness?: number;
}
export interface Property {
    name: string;
    value: string | number | bigint;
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
    creationDate: bigint;
    lastModificationDate: bigint;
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
export declare const enum AggregationOperator {
    SUM = 0,
    SHARED = 1
}
export interface PropertyAggregation {
    propertySetName: string;
    propertyName: string;
    operator: AggregationOperator;
    value?: string | number | bigint;
    type?: PropertyType;
}
export interface DwgXref {
    filename: string;
    transform: Matrix4;
}
export interface EntityGeometry {
    transform: Matrix4;
    indices?: Uint16Array | Uint8Array | Uint32Array;
    positions?: Float32Array | Float64Array;
    normals?: Int16Array;
}
export type EntityShape = {
    instanceId: number;
    type: TrimbimGeometryType;
}[];
export interface MapConversion {
    eastings: number;
    northings: number;
    orthogonalHeight: number;
    projectionDescription: string;
    projectionGeodeticDatum: string;
    projectionName: string;
    projectionProjectionType: string;
    projectionScaleToMetric: number;
    projectionUnitName: string;
    projectionVerticalDatum: string;
    projectionZone: string;
    scaleToMapProjection: number;
    sourceOrigin: Vector3;
    xAxisAbscissa: number;
    xAxisOrdinate: number;
}
