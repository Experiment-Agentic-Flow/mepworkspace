import { Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { ThreejsModel } from "./ThreejsModel.js";
import { Web3DMeshMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshMaterial.js";
import { Web3DPointsMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DPointsMaterial.js";
import { DepthPeelingMaterial } from "@technology/web3d/dist/esnext/Rendering/DepthPeelingMaterial.js";
import { Web3DLineMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DLineMaterial.js";
import { Web3DMeshPointsMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshPointsMaterial.js";
import { MeshPoints } from "@technology/web3d/dist/esnext/CustomObjects/MeshPoints.js";
import { Web3DMeshNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshNodeMaterial.js";
import { Web3DMeshPointsNodeMaterial } from "@technology/web3d/dist/esnext/Rendering/WebGPU/Web3DMeshPointsNodeMaterial.js";
export class ThreejsPlugin extends Web3DPlugin {
    _api;
    get name() {
        return "threejs";
    }
    set api(api) {
        this._api = api;
    }
    createModel() {
        const model = new ThreejsModel(this._api);
        this._api.models.add(model);
        return model;
    }
    createMeshMaterial(parameters) {
        return this._api.renderingManager.isWebgpu() ?
            Web3DMeshNodeMaterial.createSettingsAwareMaterial(this._api.settingsDispatcher, this._api.renderingManager, parameters) :
            Web3DMeshMaterial.createSettingsAwareMaterial(this._api.settingsDispatcher, this._api.renderingManager, parameters);
    }
    createLineMaterial(parameters) {
        if (this._api.renderingManager.isWebgpu())
            throw new Error("LineMaterial is not yet supported for WebGPU");
        parameters.clippingPlanes = this._api.renderingManager.clippingPlanes;
        return new Web3DLineMaterial(parameters, this._api.renderingManager.uniforms);
    }
    createMeshPointsMaterial(parameters) {
        parameters.clippingPlanes = this._api.renderingManager.clippingPlanes;
        return this._api.renderingManager.isWebgpu() ?
            new Web3DMeshPointsNodeMaterial(parameters, this._api.renderingManager.uniforms) :
            new Web3DMeshPointsMaterial(parameters, this._api.renderingManager.uniforms);
    }
    createMeshPoints(geometry, material) {
        return new MeshPoints(geometry, material, this._api.camera, this._api.container);
    }
    /**
     * @deprecated Use createMeshPointsMaterial instead
     */
    createPointsMaterial(parameters) {
        if (this._api.renderingManager.isWebgpu())
            throw new Error("PointsMaterial is not supported for WebGPU");
        parameters.clippingPlanes = this._api.renderingManager.clippingPlanes;
        return new Web3DPointsMaterial(parameters, this._api.renderingManager.uniforms);
    }
    createDepthPeelingMaterial(parameters) {
        if (this._api.renderingManager.isWebgpu())
            throw new Error("DepthPeelingMaterial is not yet supported for WebGPU");
        parameters.clippingPlanes = this._api.renderingManager.clippingPlanes;
        return new DepthPeelingMaterial(parameters, this._api.renderingManager.uniforms);
    }
    addAnimationFrameListener(listener) {
        this._api.renderingManager.addAnimationFrameListener(listener);
    }
    removeAnimationFrameListener(listener) {
        this._api.renderingManager.removeAnimationFrameListener(listener);
    }
    redraw() {
        this._api.renderingManager.redraw();
    }
}
//# sourceMappingURL=ThreejsPlugin.js.map