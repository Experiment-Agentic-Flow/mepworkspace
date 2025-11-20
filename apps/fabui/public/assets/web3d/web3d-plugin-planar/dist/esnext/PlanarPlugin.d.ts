import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { PlanarSettings } from "./PlanarSettings.js";
import { PlanarModel } from "./PlanarModel.js";
export declare class PlanarPlugin extends Web3DPlugin {
    #private;
    get renderOrder(): number;
    set renderOrder(renderOrder: number);
    get name(): string;
    set api(api: Api);
    load(settings: PlanarSettings): Promise<PlanarModel>;
}
