import { Object3D } from "three";
import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { GenericModel } from "@technology/web3d/dist/esnext/GenericModel.js";
import { DisplayGroup, TypedRanges } from "@technology/web3d/dist/esnext/Rendering/DisplayGroup.js";
export declare class ThreejsModel extends GenericModel {
    constructor(api: Api);
    add: (...object: Object3D[]) => void;
    _highlight(id: number, groups?: DisplayGroup[] | TypedRanges): void;
    remove(...object: Object3D[]): void;
    clear(): void;
}
