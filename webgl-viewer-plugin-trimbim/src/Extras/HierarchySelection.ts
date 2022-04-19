import { HierarchyType } from "../common";
import {TrimbimModel} from "../Model/TrimbimModel";
import {WebglViewer} from "@technology/webgl-viewer/dist/esnext/WebglViewer";
import {ISelectionTool} from "@technology/webgl-viewer/dist/esnext/common";

export class HierarchySelection {
    hierarchyType = HierarchyType.Group;
    private _enabled: boolean;

    get enabled(): boolean {
        return this._enabled;
    }

    set enabled(value: boolean) {
        this.selectionTools.forEach(t => t.onChange = value ? this.onSelectionChange : undefined);
        this._enabled = value;
    }

    constructor(private viewer: WebglViewer, private selectionTools: ISelectionTool[]) {
    }

    private onSelectionChange = (modelId: string, ids: number[], containedOnly: boolean): Promise<number[]> => {
        const model = this.viewer.getModel(modelId, TrimbimModel);
        if (model) return this.selectHierarchy(model, ids, containedOnly);
        return Promise.resolve(ids);
    };

    private async selectHierarchy(model: TrimbimModel, entityIds: number[], containedOnly: boolean): Promise<number[]> {
        let parentIds = await model.getHierarchyParents(entityIds, this.hierarchyType, true, containedOnly);
        if (parentIds.length) {
            // we should return only hierarchy roots
            const rootIds = await model.getHierarchyRoots(this.hierarchyType);
            parentIds = parentIds.filter(id => rootIds.includes(id));
        }
        const orphanIds = await model.getHierarchyOrphans(entityIds, this.hierarchyType);
        return parentIds.concat(orphanIds);
    }
}
