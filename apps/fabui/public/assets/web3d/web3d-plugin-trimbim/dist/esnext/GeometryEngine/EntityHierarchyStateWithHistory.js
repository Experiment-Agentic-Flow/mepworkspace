import { EntityHierarchyState } from "./EntityHierarchyState.js";
export class EntityHierarchyStateWithHistory extends EntityHierarchyState {
    history = [];
    currentHistoryIndex = 0;
    trimbimSettings;
    setSettings(trimbimSettings) {
        this.trimbimSettings = trimbimSettings;
    }
    dropRedos() {
        if (this.currentHistoryIndex < this.history.length)
            this.history = this.history.slice(0, this.currentHistoryIndex);
    }
    saveStateSnapshot() {
        this.saveSnapshot(this.state);
    }
    saveCustomMaterialSnapshot() {
        this.saveSnapshot(this.customMaterialIds);
    }
    saveSnapshot(state) {
        if (!this.trimbimSettings || !this.trimbimSettings.stateHistorySize)
            return;
        this.dropRedos();
        this.history.push(state.slice());
        if (this.history.length > this.trimbimSettings.stateHistorySize)
            this.history.shift();
        this.currentHistoryIndex = this.history.length;
    }
    applyState(state) {
        if (state instanceof Uint8Array)
            this.state = state;
        else
            this.customMaterialIds = state;
    }
    undo() {
        const state = this.history[this.currentHistoryIndex - 1];
        if (!state)
            return;
        this.currentHistoryIndex--;
        this.history[this.currentHistoryIndex] = state instanceof Uint8Array ? this.state : this.customMaterialIds;
        this.applyState(state);
    }
    redo() {
        const state = this.history[this.currentHistoryIndex];
        if (!state)
            return;
        this.history[this.currentHistoryIndex] = state instanceof Uint8Array ? this.state : this.customMaterialIds;
        this.currentHistoryIndex++;
        this.applyState(state);
    }
}
//# sourceMappingURL=EntityHierarchyStateWithHistory.js.map