import { Identifier, Material, TextStyle, Texture } from "./GeneratorTypes";
import { IndexedVertex, GridLineSegment, HorizontalCurve, VerticalCurve, HorizontalLineSegment, VerticalLineSegment, HorizontalCircularArcSegment, HorizontalClothoidalArcSegment, HorizontalTransitionArcSegment, VerticalCircularArcSegment, VerticalParabolicArcSegment } from "./GeometryTypes";
import { loadBinaryFile } from "./generator-utils";
import { UUID } from "../../UUID";
import { Vector3 } from "three";
export { loadBinaryFile, Material, Texture, IndexedVertex, GridLineSegment, HorizontalCurve, VerticalCurve, HorizontalLineSegment, VerticalLineSegment, HorizontalCircularArcSegment, HorizontalClothoidalArcSegment, HorizontalTransitionArcSegment, VerticalCircularArcSegment, VerticalParabolicArcSegment };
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
    addInstance(definitionId: number, materialId: number, position: Vector3, givenId?: string | UUID): Identifier;
    /**
     * Adds a geometry definition to the generator.
     * NB: Any methods that add geometry definitions need to do so using this method.
     * @param def The GeometryDefinition to be added.
     */
    private addDefinition;
    addTriangleMeshDefinition(positions: Vector3[], normals: Vector3[], vertices: IndexedVertex[], indices: number[]): number;
    addTriangleDefinition(v1: Vector3, v2: Vector3, v3: Vector3): number;
    addBillboardDefinition(width?: number, height?: number, worldUnits?: boolean): number;
    addBillboardTextDefinition(text: string, textStyleId: number): number;
    addGridLineContainerDefinition(lineSegments: GridLineSegment[]): number;
    addAlignmentCurveDefinition(horizontalCurve: HorizontalCurve, verticalCurve: VerticalCurve, name: string): number;
    generate(): ArrayBuffer;
    private generateModelGeometries;
    private generateGeometries;
    private generateTexturedBillboards;
    private generateGuid;
}
