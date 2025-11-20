import { HierarchyType } from "../public-interfaces.js";
import { Web3DViewer } from "@technology/web3d/dist/esnext/Web3DViewer.js";
import { ISelectionTool } from "@technology/web3d/dist/esnext/common.js";
export declare class HierarchySelection {
    private viewer;
    private selectionTools;
    hierarchyType: HierarchyType;
    private _enabled;
    get enabled(): boolean;
    set enabled(value: boolean);
    constructor(viewer: Web3DViewer, selectionTools: ISelectionTool[]);
    private onSelectionChange;
    private selectHierarchy;
}
