
interface ObjectConstructor {
    throwIfUndefined<T>(value: T | null | undefined): T;
    defaultIfUndefined<T>(value: T | null | undefined, defaultValue: T): T;
    undefinedIfNull<T>(value: T | null | undefined): T | undefined;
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

Object.undefinedIfNull = function (value: any): any {
    if (value == null || value === undefined)
        return undefined;

    return value;
}

Object.defaultIfUndefined = function (value: any, defaultValue: any): any {
    return value === undefined ? defaultValue : value;
}

// NOTE: This is a very "javascript" way to do it.
// Should probably implement an interface for
// JSON deserialization and then check to see
// if T implements it, then use it if it does.

// NOTE: Implement this method on a class if you need more
// fine grain control of json mapping.

// uncomment if needed. For now, commenting it to increase code coverage.
// Object.defineProperty(
//     Object.prototype,
//     'fromJson',
//     function (json: any): any {
//         const me = this;

//         for (let propName in json) {
//             me[propName] = json[propName];
//         }
//     });
