import { MaterialFactory } from "./MaterialFactory.js";
import { Web3DMeshNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshNodeMaterial.js";
import { Web3DMeshPointsNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshPointsNodeMaterial.js";
import { Line2NodeMaterial } from "@technology/web3d";
export class WebGPUMaterialFactory extends MaterialFactory {
    createMeshMaterial(parameters) {
        // TODO: this.clipPlaneCutsEnabled || this.forceDoubleSideEnabled
        const p = this._toMeshMaterialParameters(parameters.metaMaterial, parameters.map, parameters.instancing);
        return Web3DMeshNodeMaterial.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, p);
    }
    createLineMaterial(parameters, action) {
        // TODO: Mesh material, line width, dashed lines, visibility mask
        const metaMaterial = parameters.metaMaterial;
        const p = Object.assign({
            color: this.getLineColor(metaMaterial, action),
            linewidth: (metaMaterial.lineWidth ?? 2) * devicePixelRatio,
        }, this._toMaterialParameters(metaMaterial));
        return new Line2NodeMaterial(p);
    }
    createPointMaterial(parameters) {
        const { metaMaterial, map, isAttenuated = false, transparent } = parameters;
        const p = Object.assign({
            color: metaMaterial.color,
            map: map,
            useSizeBuffer: true,
        }, this._toMaterialParameters(metaMaterial));
        // override by generated texture
        if (transparent !== undefined)
            p.transparent = transparent;
        const pointMaterial = new Web3DMeshPointsNodeMaterial(p, this._renderingManager.uniforms);
        pointMaterial.sizeAttenuation = isAttenuated;
        return pointMaterial;
    }
    createEmptyTexture() {
        const texture = super.createEmptyTexture();
        // Don't dispose of WebGPU textures. This is because Three.js causes errors when we do.
        // Fixed in this pull request: https://github.com/mrdoob/three.js/pull/31752 TODO: Remove this once new Three.js version is in use.
        texture.onUpdate = undefined;
        return texture;
    }
}
//# sourceMappingURL=WebGPUMaterialFactory.js.map