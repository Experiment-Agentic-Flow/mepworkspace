import { HierarchyType } from "../common";
import { WebglViewer } from "@technology/webgl-viewer/dist/esnext/WebglViewer";
import { ISelectionTool } from "@technology/webgl-viewer/dist/esnext/common";
export declare class HierarchySelection {
    private viewer;
    private selectionTools;
    hierarchyType: HierarchyType;
    private _enabled;
    get enabled(): boolean;
    set enabled(value: boolean);
    constructor(viewer: WebglViewer, selectionTools: ISelectionTool[]);
    private onSelectionChange;
    private selectHierarchy;
}
