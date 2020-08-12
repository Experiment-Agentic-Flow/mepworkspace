import { Api } from "../Api";
import { PointIconModel } from "./PointIconModel";
import { PointIcon, PointIcons } from "../../interfaces";
export declare class PointIconManager implements PointIcons {
    protected _api: Api;
    private _data;
    protected _model: PointIconModel;
    constructor(_api: Api);
    [Symbol.iterator]: () => Iterator<PointIcon, any, undefined>;
    private createRenderPass;
    add(pointIcon: PointIcon | PointIcon[]): Promise<void>;
    remove(pointIcon: PointIcon | PointIcon[]): Promise<void>;
    clear(): void;
}
