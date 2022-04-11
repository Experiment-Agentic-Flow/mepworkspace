import { CustomLengthFormatter, LengthUnit } from "../common";
import { Box3, BufferAttribute, BufferGeometry, Camera, Color, Material, Mesh, Object3D, PointsMaterial, Ray, Texture, Vector2, Vector3 } from "three";
import { IIntersection } from "../Picker/IIntersection";
import { Api } from "../Api";
import { TypedArray } from "./common-utils";
export declare function getBoxCorners(box: Box3): Vector3[];
export declare function DirectionToSpherical(direction: Vector3, up: Vector3): Vector2;
export declare function calculateSphericalYAngle(up: Vector3): number;
export declare function SphericalToDirection(sphericalCoordinates: Vector2, vec: Vector3): Vector3;
export declare function closestPointBetweenRays(line0: Ray, line1: Ray): Vector3;
export declare function getTouchPoint(event: TouchEvent): {
    x: number;
    y: number;
};
export declare function getRayIntersection(x: number, y: number, camera: Camera): IIntersection;
export declare function rayToWorldPosition(ray: Ray, camera: Camera, point: Vector3): Vector3;
export declare function copyToVector3(from: Vector3, to: Vector3): Vector3;
export declare const MILLIMETERS_IN_FOOT = 304.8;
export declare const MILLIMETERS_IN_INCH = 25.4;
export declare const lengthUnits: Record<LengthUnit, {
    inMillimeters: number;
    symbol: string;
}>;
export declare function formatLength(millimeters: number, unit: LengthUnit, decimals?: number): string;
export declare const distanceFormatter: (lengthUnit: LengthUnit, decimals: number) => (distance: number) => string;
export declare const positionFormatter: (position: Vector3, lengthFormatter: CustomLengthFormatter) => string;
export declare function createGeometryAttribute(geometry: BufferGeometry, attributeName: string, length: number, itemSize: number, arrayType: new (size: number) => TypedArray): BufferAttribute;
export interface ITrimBIMValidationInfo {
    version?: string;
    versionNumber?: number;
}
export declare function getFileBuffer(file: File): Promise<ArrayBuffer>;
export declare function toImage(blob: Blob): Promise<ImageBitmap | HTMLImageElement>;
export declare function createScreenStaticSizeMesh(geometry: BufferGeometry, material: Material, api: Api, adjustScale?: (scale: number) => number): Mesh;
export declare function makeScreenStaticSize(object: Object3D, api: Api, adjustScale?: (scale: number) => number): void;
export declare function createArrowGeometry(size: number): BufferGeometry;
export declare function loadPointIconTexture(url: string): Texture;
export declare function createPointIconMaterial(texture: Texture, size: number, color?: Color): PointsMaterial;
