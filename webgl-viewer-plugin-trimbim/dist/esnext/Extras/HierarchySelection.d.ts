import { Selection } from "@technology/webgl-viewer/dist/esnext/Viewer/Selection";
import { Selection as ISelection, SelectionTool } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { HierarchyType, TrimbimPlugin } from "../interfaces";
export declare class HierarchySelection extends Selection {
    private selection;
    private trimbimPlugin;
    private selectionTools;
    hierarchyType: HierarchyType;
    private _enabled;
    get enabled(): boolean;
    set enabled(value: boolean);
    constructor(selection: ISelection, trimbimPlugin: TrimbimPlugin, selectionTools: SelectionTool[]);
    private convertToHierarchy;
    private onSelectionChange;
    private selectHierarchy;
}
