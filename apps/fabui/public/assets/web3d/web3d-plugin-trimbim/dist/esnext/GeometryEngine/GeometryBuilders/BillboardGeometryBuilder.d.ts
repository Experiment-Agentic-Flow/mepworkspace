import { GeometryBuilder, GeometryData, GeometryDataPrototype } from "./GeometryBuilder.js";
import { HitPoint } from "../worker-interfaces.js";
import { ObjectType } from "../../Model/ModelBuilderTypes.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { Frustum, Ray } from "three";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { TextureManager } from "../TextureManager.js";
import { BillboardText, ModelGeometry, TextStyle, TexturedBillboard } from "../../TrimBim_generated/index.js";
declare abstract class BillboardGeometryBuilder extends GeometryBuilder {
    abstract readonly geometryType: TrimbimGeometryType;
    createGeometryPrototype(mesh: any, objectType: ObjectType): GeometryDataPrototype;
    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pickLine(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
export declare class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedBillboard;
    readonly snapGeometryType = GeometryType.POINT;
    private texturedBillboard;
    createGeometryPrototypes(): void;
    build(point: TexturedBillboard, bufferGeometry: GeometryData): void;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
}
export declare class BillboardTextGeometryBuilder extends BillboardGeometryBuilder {
    private textureManager;
    readonly geometryType = TrimbimGeometryType.BillboardText;
    readonly snapGeometryType = GeometryType.POINT;
    private textureDescs;
    private billboardText;
    private textStyle;
    constructor(modelId: string, geometry: ModelGeometry, textureManager: TextureManager);
    createGeometryPrototypes(): Promise<void>;
    protected build(billboardText: BillboardText, geometry: GeometryData): GeometryData;
    protected buildText(billboardText: BillboardText, textStyle: TextStyle, textIndex: number, geometry: GeometryData): void;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData;
}
export {};
