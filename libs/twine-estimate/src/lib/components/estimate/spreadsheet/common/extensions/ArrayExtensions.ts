
interface Array<T> {
    any(predicate: (value: T) => boolean): boolean;
    clear(): void;
    mustFind(predicate: (value: T, index: number, array: T[]) => boolean): T;

    /**
     * Uses the provided fuction to find an item, remove it from the array and return the item.
     * @param predicate {(value: any, index: number, array: any[]) => boolean} - The function to find the item with.
     * @returns The item if it is found; Otherwise, undefined.
     */
    // Commented out for coverage
    // Uncomment if needed, but please add UT
    //findAndRemove(predicate: (value: T, index: number, array: T[]) => boolean): T;

    firstOrDefault(predicate: (value: T, index: number, array: T[]) => boolean): T;

    last(): T;
    // Commented out for coverage
    //replace(a: T, b: T): boolean;
    remove(value: T): boolean;
    // NOTE: Had to rename from removeAt to removeAtIndex because of collision with Wijmo ObservableArray.removeAt.
    removeAtIndex(index: number): boolean;
    max(compare?: (a:T, b:T) => number): T;
    // Commented out for coverage
    //min(compare?: (a: T, b: T) => number): T;
}

Array.prototype.any = function (predicate: (item: any) => boolean): boolean {
    const me = this as Array<any>;
    return me.find((v) => predicate(v)) != undefined;
}

Array.prototype.clear = function (): void {
    const me = this as Array<any>;
    me.length = 0;
}

/*Array.prototype.findAndRemove = function (predicate: (value: any, index: number, array: any[]) => boolean): any {
    const me = this as Array<any>;
    for (let i = 0; i < me.length; i++) {
        if (predicate(me[i], i, me)) {
            // Found, so remove and return.
            return me.splice(i, 1)[0];
        }
    }

    // Not found.
    return undefined;
}*/

Array.prototype.mustFind = function (predicate: (value: any, index: number, array: any[]) => boolean): any {
    const me = this as Array<any>;
    const result = me.find(predicate);
    if (result === undefined)
        throw new Error("Sequence contains no matching element");

    return result;
}

Array.prototype.firstOrDefault = function (predicate: (value: any, index: number, array: any[]) => boolean): any {
    const me = this as Array<any>;
    for (let i = 0; i < me.length; i++) {
        const item = me[i];
        if (predicate(item, i, me)) {
            return item;
        }
    }
    return null;
}

Array.prototype.last = function (): any {
    const me = this as Array<any>;
    if (me.length)
        return me[me.length - 1];

    return undefined;
}

/*Array.prototype.replace = function (a: any, b: any): boolean {
    const me = this as Array<any>;
    const index = me.indexOf(a);
    if (index < 0)
        return false;

    me.splice(index, 1, b);
    return true;
}*/

Array.prototype.remove = function (value: any): boolean {
    const me = this as Array<any>;
    const index = me.indexOf(value);
    if (index < 0)
        return false;

    me.splice(index, 1);
    return true;
}

Array.prototype.removeAtIndex = function (index: number): boolean {
    const me = this as Array<any>;;
    if (index < 0 || me.length <= index)
        return false;

    me.splice(index, 1);
    return true;
}

Array.prototype.max = function (compare): any {

    const me = this as Array<any>;

    if (me.length === 0)
        return null;

    if (compare == null) {
        compare = (a, b) => {
            if (a > b)
                return 1;

            return 0;
        }
    }

    let max: any;
    // Capture the compare method, so we know it is not undefined.
    const comparer = compare;
    me.forEach(i => {
        if (max === undefined || comparer(i, max) > 0) {
            max = i;
        }
    });

    return max;
}

/*Array.prototype.min = function (compare): any {
    const me = this as Array<any>;
    if (compare == null)
        compare = (a, b) => {
            if (a < b)
                return -1;

            return 0;
        }
    let min: any;
    // Capture the compare method, so we know it is not undefined.
    const comparer = compare;
    me.forEach(i => {
        if (min === undefined || comparer(i, min) < 0) {
            min = i;
        }
    });

    return min;
}*/
