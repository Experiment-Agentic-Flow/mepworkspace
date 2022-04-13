export class ApiContainer {
    get(type) {
        for (const name in this) {
            if (this.hasOwnProperty(name) && this[name] instanceof type)
                return this[name];
        }
        return undefined;
    }
}
//# sourceMappingURL=ApiContainer.js.map