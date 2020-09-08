export class Registry {
    constructor() {
        this.LUT = new Map();
    }
    register(identifier, load, unload) {
        this.LUT.set(identifier, { load, unload });
    }
}
//# sourceMappingURL=Registry.js.map