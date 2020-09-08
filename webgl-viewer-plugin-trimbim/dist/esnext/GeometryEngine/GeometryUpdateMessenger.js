export class GeometryUpdateMessenger {
    constructor(modelId) {
        this.modelId = modelId;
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
            type: 0 /* UPDATE_GEOMETRY */,
            modelId: this.modelId,
            actions: this.actions
        };
        this.actions = [];
        const transfer = [];
        for (const action of message.actions) {
            if (action.actionType === 1 /* ADD */) {
                if (action.positions)
                    transfer.push(action.positions.buffer);
                if (action.indices)
                    transfer.push(action.indices.buffer);
                if (action.normals)
                    transfer.push(action.normals.buffer);
                if (action.uvs)
                    transfer.push(action.uvs.buffer);
                if (action.pointSizes)
                    transfer.push(action.pointSizes.buffer);
            }
        }
        postMessage(message, transfer);
    }
    dispose() {
        clearInterval(this.intervalId);
    }
}
//# sourceMappingURL=GeometryUpdateMessenger.js.map