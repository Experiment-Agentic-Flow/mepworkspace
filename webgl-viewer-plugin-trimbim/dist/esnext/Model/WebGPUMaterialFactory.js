import { MaterialFactory } from "./MaterialFactory";
import { LineDashedMaterial, MeshBasicMaterial, PointsMaterial } from "three";
import { LineStyle } from "../TrimBim_generated";
export class WebGPUMaterialFactory extends MaterialFactory {
    createMeshMaterial(parameters) {
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        delete p.isDoubleGeometryPart;
        delete p.physical;
        delete p.instancing;
        if (!p.map)
            p.map = null;
        return new MeshBasicMaterial(p);
    }
    createLineMaterial(parameters, lodLevel) {
        const metaMaterial = parameters.metaMaterial;
        const p = Object.assign({
            color: metaMaterial.color
        }, this._toMaterialParameters(metaMaterial));
        if (metaMaterial.lineStyle !== LineStyle.Normal && metaMaterial.lineStyle !== undefined) {
            // All other line styles are treated as dashed (TODO: Add support for all other line styles)
            p.dashSize = 1;
            p.gapSize = 0.5;
            p.scale = 1;
        }
        return new LineDashedMaterial(p);
    }
    createPointMaterial(parameters) {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true
        }, this._toMaterialParameters(metaMaterial));
        // override by generated texture
        if (transparent !== undefined)
            p.transparent = transparent;
        const pointMaterial = new PointsMaterial(p);
        pointMaterial.sizeAttenuation = isAttenuated;
        return pointMaterial;
    }
    toMaterialArray(material) {
        // WebGPU renderer does not support material arrays
        return material;
    }
}
//# sourceMappingURL=WebGPUMaterialFactory.js.map