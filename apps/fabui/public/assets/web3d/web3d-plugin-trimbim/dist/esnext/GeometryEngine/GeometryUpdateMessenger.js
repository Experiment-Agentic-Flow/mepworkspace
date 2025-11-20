export class GeometryUpdateMessenger {
    modelId;
    messenger;
    actions = [];
    intervalId;
    constructor(modelId, messenger) {
        this.modelId = modelId;
        this.messenger = messenger;
        this.intervalId = setInterval(() => this.update(), 50);
    }
    send(action) {
        this.actions.push(action);
        if (this.actions.length > 20)
            this.update();
    }
    update() {
        if (this.actions.length === 0)
            return;
        const message = {
            type: 2 /* MessageType.UPDATE_GEOMETRY */,
            modelId: this.modelId,
            actions: this.actions
        };
        this.actions = [];
        this.messenger.request(message, GeometryUpdateMessenger.getTransferables(message));
    }
    static getTransferables(message) {
        const transfer = [];
        for (const action of message.actions) {
            if (action.actionType === 0 /* ActionType.ADD_BATCH */) {
                const a = action;
                if (a.positions)
                    transfer.push(a.positions.buffer);
                if (a.indices)
                    transfer.push(a.indices.buffer);
                if (a.normals)
                    transfer.push(a.normals.buffer);
                if (a.uvs)
                    transfer.push(a.uvs.buffer);
                if (a.pointUvs)
                    transfer.push(a.pointUvs.buffer);
                if (a.pointSizes)
                    transfer.push(a.pointSizes.buffer);
                if (a.ids)
                    transfer.push(a.ids.buffer);
            }
            if (action.actionType === 0 /* ActionType.ADD_BATCH */ || action.actionType === 2 /* ActionType.SET_BATCH_STATE */) {
                const a = action;
                if (a.state.visible) {
                    transfer.push(a.state.visible.starts.buffer);
                    transfer.push(a.state.visible.counts.buffer);
                }
                if (a.state.hovered) {
                    transfer.push(a.state.hovered.starts.buffer);
                    transfer.push(a.state.hovered.counts.buffer);
                }
                if (a.state.selected) {
                    transfer.push(a.state.selected.starts.buffer);
                    transfer.push(a.state.selected.counts.buffer);
                }
                if (a.state.customMaterialRanges) {
                    transfer.push(a.state.customMaterialRanges.starts.buffer);
                    transfer.push(a.state.customMaterialRanges.counts.buffer);
                    transfer.push(a.state.customMaterialIds.buffer);
                }
            }
        }
        return transfer;
    }
    removePendingUpdateFinishedAction() {
        this.actions = this.actions.filter(a => a.actionType !== 3 /* ActionType.UPDATE_FINISHED */);
    }
    dispose() {
        clearInterval(this.intervalId);
    }
}
//# sourceMappingURL=GeometryUpdateMessenger.js.map