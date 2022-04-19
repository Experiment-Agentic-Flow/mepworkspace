import {MaterialFactory, MaterialGenerationParameters, SupportedMaterial} from "./MaterialFactory";
import {
    LineDashedMaterial,
    LineDashedMaterialParameters,
    Material,
    MeshBasicMaterial,
    PointsMaterial
} from "three";
import {LODLevel} from "../GeometryEngine/LODingGeometryManager";
import {LineStyle} from "../TrimBim_generated";
import {
    WVPointsMaterialParameters
} from "@technology/webgl-viewer/dist/esnext/Rendering/WVPointsMaterial";

export class WebGPUMaterialFactory extends MaterialFactory {

    protected override createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        delete p.isDoubleGeometryPart;
        delete p.physical;
        delete p.instancing;
        if (!p.map) p.map = null;
        return new MeshBasicMaterial(p) as any as SupportedMaterial;
    }

    protected override createLineMaterial(parameters: MaterialGenerationParameters, lodLevel: LODLevel): SupportedMaterial {
        const metaMaterial = parameters.metaMaterial;
        const p = Object.assign({
            color: metaMaterial.color
        }, this._toMaterialParameters(metaMaterial)) as LineDashedMaterialParameters;

        if (metaMaterial.lineStyle !== LineStyle.Normal && metaMaterial.lineStyle !== undefined) {
            // All other line styles are treated as dashed (TODO: Add support for all other line styles)
            p.dashSize = 1;
            p.gapSize = 0.5;
            p.scale = 1;
        }
        return new LineDashedMaterial(p) as any as SupportedMaterial;
    }

    protected override createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true
        } as WVPointsMaterialParameters, this._toMaterialParameters(metaMaterial));

        // override by generated texture
        if (transparent !== undefined) p.transparent = transparent;

        const pointMaterial = new PointsMaterial(p);
        pointMaterial.sizeAttenuation = isAttenuated;

        return pointMaterial as any as SupportedMaterial;
    }

    override toMaterialArray(material: Material): Material | Material[] {
        // WebGPU renderer does not support material arrays
        return material;
    }
}