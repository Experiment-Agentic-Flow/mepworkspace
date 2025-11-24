import { EntityHierarchyState } from "./EntityHierarchyState.js";
import { TrimbimSettings } from "../public-interfaces.js";
export declare class EntityHierarchyStateWithHistory extends EntityHierarchyState {
    private history;
    private currentHistoryIndex;
    private trimbimSettings;
    setSettings(trimbimSettings: TrimbimSettings): void;
    private dropRedos;
    saveStateSnapshot(): void;
    saveCustomMaterialSnapshot(): void;
    private saveSnapshot;
    private applyState;
    undo(): void;
    redo(): void;
}
