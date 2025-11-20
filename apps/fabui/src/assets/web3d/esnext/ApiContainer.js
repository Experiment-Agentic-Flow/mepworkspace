export class ApiContainer {
    // @ts-ignore "get" is not part of the string index declared above
    get(type) {
        for (const name in this) {
            if (Object.prototype.hasOwnProperty.call(this, name) && this[name] instanceof type)
                return this[name];
        }
        return undefined;
    }
}
//# sourceMappingURL=ApiContainer.js.map