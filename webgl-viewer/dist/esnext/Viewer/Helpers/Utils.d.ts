import { Model } from "../Model";
import * as interfaces from "../../interfaces";
import { ColorRGB, ColorRGBA255 } from "../../interfaces";
import { Box3, BufferAttribute, BufferGeometry, Camera, Color, Geometry, Ray, TypedArray, Vector2, Vector3 } from "three";
import { IIntersection } from "../Picker/IIntersection";
export declare function getBoxCorners(box: Box3): Vector3[];
export declare function intersectBox(ray: Ray, box: Box3, target: Vector3, backface?: boolean): Vector3;
export declare function DirectionToSpherical(direction: Vector3, up: Vector3): Vector2;
export declare function calculateSphericalYAngle(up: Vector3): number;
export declare function calculateUpVector(direction: Vector3, currentUp: Vector3, newUp: Vector3): Vector3;
export declare function SphericalToDirection(sphericalCoordinates: Vector2, vec: Vector3): Vector3;
export declare function closestPointBetweenRays(line0: Ray, line1: Ray): Vector3;
export declare function getTouchPoint(event: TouchEvent): {
    x: number;
    y: number;
};
export declare function makeIterator<T, O>(array: T[], processItem: (item: T) => O): Iterator<O>;
export declare function getRayIntersection(x: number, y: number, camera: Camera): IIntersection;
export declare function rayToWorldPosition(ray: Ray, camera: Camera, point: Vector3): Vector3;
export declare function copyToVector3(from: interfaces.Vector3, to: Vector3): Vector3;
export declare function colorToThreeJS(color: interfaces.Color): Color;
export declare function colorToRGB(color: interfaces.Color): ColorRGB;
export declare function threeJSToColorRGB(color: Color): ColorRGB;
export declare function color255ToThreeJS(color: ColorRGBA255): Color;
export declare function transformModel(model: Model, matrix: interfaces.Matrix4): void;
export declare function getBoundingBoxUnion(geometries: Array<Geometry | BufferGeometry>): Box3;
export declare const MILLIMETERS_IN_FOOT = 304.8;
export declare const MILLIMETERS_IN_INCH = 25.4;
export declare const INCHES_IN_FOOT = 12;
export declare const lengthUnits: Record<interfaces.LengthUnit, {
    inMillimeters: number;
    symbol: string;
}>;
export declare function formatLength(millimeters: number, unit: interfaces.LengthUnit, decimals?: number): string;
export declare const distanceFormatter: (lengthUnit: interfaces.LengthUnit, decimals: number) => (distance: number) => string;
export declare const positionFormatter: (position: Vector3, lengthFormatter: interfaces.CustomLengthFormatter) => string;
export declare function fillFloatArray(positions: Float32Array, vectors: Vector3[]): void;
export declare function createGeometryAttribute(geometry: BufferGeometry, attributeName: string, length: number, itemSize: number, arrayType: new (size: number) => TypedArray): BufferAttribute;
export interface ITrimBIMValidationInfo {
    version?: string;
    versionNumber?: number;
}
export declare function getFileBuffer(file: File): Promise<ArrayBuffer>;
export declare function toImage(blob: Blob): Promise<ImageBitmap | HTMLImageElement>;
export declare class Vector3Const {
    static zero: Readonly<Vector3>;
    static one: Readonly<Vector3>;
    static up: Readonly<Vector3>;
    static down: Readonly<Vector3>;
    static forward: Readonly<Vector3>;
    static back: Readonly<Vector3>;
    static right: Readonly<Vector3>;
    static left: Readonly<Vector3>;
}
