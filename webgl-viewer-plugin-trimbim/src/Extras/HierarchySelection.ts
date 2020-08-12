import { Selection } from "@technology/webgl-viewer/dist/esnext/Viewer/Selection";
import { Selection as ISelection, SelectionMode, SelectionTool } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { HierarchyType, TrimbimPlugin, TrimbimModel } from "../interfaces";

export class HierarchySelection extends Selection {
    hierarchyType = HierarchyType.ElementAssembly;
    private _enabled: boolean;

    get enabled(): boolean {
        return this._enabled;
    }

    set enabled(value: boolean) {
        this.selectionTools.forEach(t => t.onChange = value ? this.onSelectionChange : undefined);
        this.clear();
        if (value) this.convertToHierarchy();
        this._enabled = value;
    }

    constructor(private selection: ISelection, private trimbimPlugin: TrimbimPlugin, private selectionTools: SelectionTool[]) {
        super();
    }

    private async convertToHierarchy(): Promise<void> {
        for (const [modelId, ids] of this.selection) {
            const model = this.trimbimPlugin.getModel(modelId);
            if (model) await this.selectHierarchy(modelId, model, ids, SelectionMode.Add);
        }
    }

    private onSelectionChange = (modelId: string, ids: number[], mode: SelectionMode): Promise<number[]> => {
        if (modelId === undefined && ids === undefined) {
            this.clear();
            return;
        }

        const model = this.trimbimPlugin.getModel(modelId);
        if (model) return this.selectHierarchy(modelId, model, ids, mode);
        return Promise.resolve(ids);
    };

    private async selectHierarchy(modelId: string, model: TrimbimModel, entityIds: number[], mode: SelectionMode): Promise<number[]> {
        const tree = await model.getHierarchyTree(entityIds, this.hierarchyType);

        if (mode === SelectionMode.Subtract)
            this.subtract(modelId, tree.parentIds);
        else if (mode === SelectionMode.Add)
            this.add(modelId, tree.parentIds);
        else
            this.setOnly(modelId, tree.parentIds);

        return tree.childrenIds;
    }
}
