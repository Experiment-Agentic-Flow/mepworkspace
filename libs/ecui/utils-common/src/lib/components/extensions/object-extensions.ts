
interface ObjectConstructor {
    throwIfUndefined<T>(value: T | null | undefined): T;
    defaultIfUndefined<T>(value: T | null | undefined, defaultValue: T): T;
}

interface Object {
    /**
     * Populates an object with JSON data.
     *
     * Classes can override this method to provide more
     * fine grain control over the property mapping.
     * @param {any} json - The data.
     */
    fromJson(json: any): void
}

Object.throwIfUndefined = function (value: any): any {
    if (value == null)
        throw new Error("Value was null or undefined.");

    return value;
}

Object.defaultIfUndefined = function (value: any, defaultValue: any): any {
    return value === undefined ? defaultValue : value;
}
