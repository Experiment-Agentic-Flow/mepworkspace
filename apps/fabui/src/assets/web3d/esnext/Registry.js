export class Registry {
    LUT;
    constructor() {
        this.LUT = new Map();
    }
    register(identifier, load) {
        this.LUT.set(identifier, load);
    }
}
//# sourceMappingURL=Registry.js.map