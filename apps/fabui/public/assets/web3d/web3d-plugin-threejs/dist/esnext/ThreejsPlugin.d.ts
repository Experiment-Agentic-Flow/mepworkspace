import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { ThreejsModel } from "./ThreejsModel.js";
import { ShaderMaterialParameters } from "three";
import { Web3DMeshMaterial, Web3DMeshMaterialParameters } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshMaterial.js";
import { Web3DPointsMaterial, Web3DPointsMaterialParameters } from "@technology/web3d/dist/esnext/Rendering/Web3DPointsMaterial.js";
import { DepthPeelingMaterial } from "@technology/web3d/dist/esnext/Rendering/DepthPeelingMaterial.js";
import { Web3DLineMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DLineMaterial.js";
import { LineMaterialParameters } from "three/examples/jsm/lines/LineMaterial.js";
import { Web3DMeshPointsMaterial } from "@technology/web3d/dist/esnext/Rendering/Web3DMeshPointsMaterial.js";
import { MeshPoints } from "@technology/web3d/dist/esnext/CustomObjects/MeshPoints.js";
import { MeshPointsGeometry } from "@technology/web3d/dist/esnext/CustomObjects/MeshPointsGeometry.js";
export declare class ThreejsPlugin extends Web3DPlugin {
    private _api;
    get name(): string;
    set api(api: Api);
    createModel(): ThreejsModel;
    createMeshMaterial(parameters: Web3DMeshMaterialParameters): Web3DMeshMaterial;
    createLineMaterial(parameters: LineMaterialParameters): Web3DLineMaterial;
    createMeshPointsMaterial(parameters: Web3DPointsMaterialParameters): Web3DMeshPointsMaterial;
    createMeshPoints(geometry: MeshPointsGeometry, material: Web3DMeshPointsMaterial | Web3DMeshPointsMaterial[]): MeshPoints;
    /**
     * @deprecated Use createMeshPointsMaterial instead
     */
    createPointsMaterial(parameters: Web3DPointsMaterialParameters): Web3DPointsMaterial;
    createDepthPeelingMaterial(parameters: ShaderMaterialParameters): DepthPeelingMaterial;
    addAnimationFrameListener(listener: (timestamp: number) => void): void;
    removeAnimationFrameListener(listener: (timestamp: number) => void): void;
    redraw(): void;
}
