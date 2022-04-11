import { MaterialFactory, MaterialGenerationParameters, SupportedMaterial } from "./MaterialFactory";
import { Material } from "three";
import { LODLevel } from "../GeometryEngine/LODingGeometryManager";
export declare class WebGPUMaterialFactory extends MaterialFactory {
    protected createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    protected createLineMaterial(parameters: MaterialGenerationParameters, lodLevel: LODLevel): SupportedMaterial;
    protected createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    toMaterialArray(material: Material): Material | Material[];
}
