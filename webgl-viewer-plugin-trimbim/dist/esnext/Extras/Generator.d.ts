import { Trimble } from "../TrimBim_generated";
import * as interfaces from "@technology/webgl-viewer/dist/esnext/interfaces";
import { UUID } from "../UUID";
import { TextStyle } from "../interfaces";
export declare class Generator {
    private b;
    private geometryDefinitions;
    private geometryDefinitionsMap;
    private instances;
    private instancesMap;
    private materials;
    private textures;
    private textStyles;
    private stringIdentifiers;
    private guidIdentifiers;
    constructor();
    get definitionCount(): number;
    addMaterial(material: Material): number;
    addTexture(texture: Texture): number;
    addTextStyle(textStyle: TextStyle): number;
    addInstance(definitionId: number, materialId: number, position: interfaces.Vector3, givenId?: string | UUID): Identifier;
    /**
     * Adds a geometry definition to the generator.
     * NB: Any methods that add geometry definitions need to do so using this method.
     * @param def The GeometryDefinition to be added.
     */
    private addDefinition;
    addTriangleMeshDefinition(positions: interfaces.Vector3[], normals: interfaces.Vector3[], vertices: IndexedVertex[], indices: number[]): number;
    addTriangleDefinition(v1: interfaces.Vector3, v2: interfaces.Vector3, v3: interfaces.Vector3): number;
    addBillboardDefinition(width?: number, height?: number, worldUnits?: boolean): number;
    addBillboardTextDefinition(text: string, textStyleId: number): number;
    generate(): ArrayBuffer;
    private generateModelGeometries;
    private generateTriangleMeshes;
    private generateTexturedBillboards;
    private generateBillboardTexts;
    private generateGuid;
    /**
     * Helper: Performs a backwards forEach on an array
     * @param arr The array
     * @param f The function to be applied
     */
    private static forEachRev;
    /**
     * Helper: Loads a binary file from the given url and reads its bytes.
     * @param src The path to read the file from
     */
    static loadBinaryFile(src: string): Promise<Uint8Array>;
}
/**
 * Entity id. NB: Currently only None and String are supported, given types number and string,
 * respectively.
 */
declare type Identifier = number | string | UUID;
export interface Material {
    textureId: number;
    color: interfaces.ColorRGBA255;
}
export interface Texture {
    bytes: Uint8Array;
    type: Trimble.Technology.TrimBim.Fbs.TextureType;
}
interface IndexedVertex {
    positionIndex: number;
    normalIndex: number;
}
export {};
