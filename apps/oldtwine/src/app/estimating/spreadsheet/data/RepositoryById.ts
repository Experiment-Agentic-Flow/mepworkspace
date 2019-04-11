//import { EstRec } from './EstRec'

// This is just a simple repository for objects, to be looked up by id.
// The add and remove can have a function attached, passed in through the constructor,
// which lets you do things connect the element to other records on add and disconnect on remove

//export class RepositoryById<T extends EstRec> {
export class RepositoryById<T extends { id: number } /*EstRec*/> {

    private _elements: Object; // maybe use a map?
    private _elementsArray: T[]; // we create this when called for and cache it until someone adds/removes an item
    private _connectOnAdd: undefined | ((element: T) => void);
    private _diconnectOnRemove: undefined | ((element: T) => void);
    //private _sortOnGetAll: (element1: T, element2: T) => number;

    constructor(connectOnAdd: undefined | ((element: T) => void), diconnectOnRemove: undefined | ((element: T) => void)) {
        this._elements = {};
        this._connectOnAdd = connectOnAdd;
        this._diconnectOnRemove = diconnectOnRemove;
    }

    private idToKey(id: number): string {
        return "id_" + id;
    }

    public add(element: T) {
        let id = element.id;
        //let id = element ? element["id"] : 0;
        //if (typeof (id) != "number")
        //    id = 0;

        let key = this.idToKey(id);

        this._elements[key] = element;
        if (this._connectOnAdd)
            this._connectOnAdd(element);

        if (this._elementsArray)
            delete this._elementsArray;
    }

    public getById(id: number): T | undefined {
        let key = this.idToKey(id);
        let element: T | undefined;

        element = this._elements[key];

        return element;
    }

    public getAll(): T[] {
        if (this._elementsArray)
            return this._elementsArray;

        let elements: T[] = [];
        for (let prop in this._elements) {
            let element = this._elements[prop] as T;
            if (element)
                elements.push(element);
        }

        this._elementsArray = elements;

        return elements;
    }

    public removeById(id: number): boolean {
        let foundAndRemoved = false;
        if (this._elements != undefined) {
            let key = this.idToKey(id);
            let element = this._elements[key];
            if (element) {
                if (this._diconnectOnRemove)
                    this._diconnectOnRemove(element);

                delete this._elements[key];
                foundAndRemoved = true;

                if (this._elementsArray)
                    delete this._elementsArray;
            }
        }

        return foundAndRemoved;
    }

    public clear(): void {
        if (this._elementsArray)
            delete this._elementsArray;

        this._elements = {};
    }

    public firstOrDefault(test: (element: T) => boolean): T | undefined {
        if (this._elements == undefined)
            return undefined;

        for (let prop in this._elements) {
            let element = this._elements[prop] as T;
            if (element && test(element))
                return element;
        }

        return undefined;
    }

    // Enumerate all the items, applying the enumerator function.
    public forEach(enumerator: (element: T) => void): void {
        if (this._elements == undefined)
            return;

        for (let prop in this._elements) {
            let element = this._elements[prop] as T;
            if (element)
                enumerator(element)
        }
    }

    get length(): number {
        if (this._elementsArray)
            return this._elementsArray.length;

        let count = 0;

        this.forEach(element => ++count);

        return count;
    }
}
