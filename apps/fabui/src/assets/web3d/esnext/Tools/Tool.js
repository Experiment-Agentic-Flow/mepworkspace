export class Tool {
    set inputsEnabled(enabled) {
        this.enabled = enabled;
    }
    get inputsEnabled() {
        return this.enabled;
    }
    onCancelled;
    cancel() {
        if (this.onCancelled)
            this.onCancelled();
    }
    restart() {
        this.enabled = false;
        this.enabled = true;
    }
}
//# sourceMappingURL=Tool.js.map