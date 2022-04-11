export class GeometryUpdateMessenger {
    constructor(modelId, messenger) {
        this.modelId = modelId;
        this.messenger = messenger;
        this.actions = [];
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
            type: 2 /* UPDATE_GEOMETRY */,
            modelId: this.modelId,
            actions: this.actions
        };
        this.actions = [];
        this.messenger.request(message, GeometryUpdateMessenger.getTransferables(message));
    }
    static getTransferables(message) {
        const transfer = [];
        for (const action of message.actions) {
            if (action.actionType === 0 /* ADD_BATCH */) {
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
        }
        return transfer;
    }
    removePendingUpdateFinishedAction() {
        this.actions = this.actions.filter(a => a.actionType !== 3 /* UPDATE_FINISHED */);
    }
    dispose() {
        clearInterval(this.intervalId);
    }
}
//# sourceMappingURL=GeometryUpdateMessenger.js.map