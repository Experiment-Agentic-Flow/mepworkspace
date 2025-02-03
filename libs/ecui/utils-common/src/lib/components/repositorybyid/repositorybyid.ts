// import "../common/extensions/ArrayExtensions";
// import "../common/extensions/StringExtensions";
// import "../common/extensions/ObjectExtensions";

//import { Observable } from "rxjs";

// This is just a simple repository for objects, to be looked up by a key value.
// The key field can be specified, but there are subclasses for id and code.
// The add and remove can have a function attached, passed in through the constructor,
// which lets you do things connect the element to other records on add and disconnect on remove
// An array of the elements is also available via getAll(), which builds a cached array the first time it is called
// The main purpose of this repository is for fast lookup of items by id, which is critical for
// performance of many parts of data loading and grid behavior and at the same time maintaining a cached arry of items 
// if the user performs any array-like operations.
// This class implement iterators to support array behavior, as well as some common methods used on arrays
// like find(), filter(), forEach()

export class RepositoryByKey<T> {
  private _elements: object; // maybe use a map?
  private _elementsArray: T[]; // we create this when called for and cache it until someone adds/removes an item
  private _connectOnAdd: undefined | ((element: T) => void);
  private _disconnectOnRemove: undefined | ((element: T) => void);
  //private _sortOnGetAll: (element1: T, element2: T) => number;
  // tslint:disable: triple-equals

  constructor(
    public fieldNameOfKey: string,
    connectOnAdd?: (element: T) => void,
    disconnectOnRemove?: (element: T) => void
  ) {
    this._elements = {};
    this._connectOnAdd = connectOnAdd;
    this._disconnectOnRemove = disconnectOnRemove;
  }

  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols
  [Symbol.iterator]() {
    let index = 0;

    return {
      next: () => {
        if (index < this.length) {
          return { value: this.getAll()[index++], done: false };
        } else {
          return { done: true };
        }
      },
    };
  }


  private keyValueToKey(keyValue: string): string {
    return 'key_' + keyValue; // this can be anything, really
  }

  public add(element: T): boolean {
    if (!this.fieldNameOfKey) 
      return false;

    const keyValue = element[this.fieldNameOfKey];
    if (keyValue == undefined) 
      return false;

    return this.addByKey(element, keyValue.toString());
  }

  public addByKey(element: T, keyValue: string): boolean {
    if (keyValue == undefined) 
      return false;

    const key = this.keyValueToKey(keyValue);
    const updating = !!this._elements[key];
    this._elements[key] = element;

    if (!updating) {
      if (this._connectOnAdd) 
        this._connectOnAdd(element);

      if (this._elementsArray) 
        this._elementsArray.push(element);
    } else {
      if (this._elementsArray) {
        if (this.fieldNameOfKey) {
          const index = this._elementsArray.findIndex(e => e[this.fieldNameOfKey] == keyValue);
          if (index >= 0) 
            this._elementsArray[index] = element;
          else 
            this._elementsArray = undefined;
        } else {
          this._elementsArray = undefined;
        }
      }
    }
    return true;
  }

  public getByKey(keyValue: string): T | undefined {
    const key = this.keyValueToKey(keyValue);
    return this._elements[key];
  }

  public getAll(): T[] {
    if (this._elementsArray) 
      return this._elementsArray;

    const elements: T[] = [];
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) 
          elements.push(element);
      }
    }

    this._elementsArray = elements;
    return elements;
  }

  public removeByKey(keyValue: string): boolean {
    let foundAndRemoved = false;
    if (this._elements != undefined) {
      const key = this.keyValueToKey(keyValue);
      const element = this._elements[key];
      if (element) {
        if (this._disconnectOnRemove) 
          this._disconnectOnRemove(element);

        delete this._elements[key];
        foundAndRemoved = true;

        if (this._elementsArray) {
          if (!this.fieldNameOfKey) {
            // if the keys are not actually a field in the records, we can only delete the array - will be created on demand if needed
            delete this._elementsArray;
            this._elementsArray = undefined;
          } else {
            const index = this._elementsArray.findIndex(find => find[this.fieldNameOfKey] == keyValue);
            if (index >= 0) 
              this._elementsArray.splice(index, 1);
          }
        }
      }
    }

    return foundAndRemoved;
  }

  public clear(): void {
    this.resetElementsArray();
    this._elements = {};
  }

  public resetElementsArray(): void {
    if (this._elementsArray) 
      delete this._elementsArray;
  }

  public firstOrDefault(test: (element: T) => boolean): T | undefined {
    /* Commented out since _elements is always defined
    if (this._elements == undefined) 
      return undefined;*/

    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element && test(element)) 
            return element;
      }
    }

    return undefined;
  }

  public find(test: (element: T) => boolean): T | undefined {
    return this.firstOrDefault(test);
  }

  // Enumerate all the items, applying the enumerator function.
  public forEach(enumerator: (element: T) => void): void {
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) 
          enumerator(element);
      }
    }
  }

  public filter(test: (element: T) => boolean): T[] {
    return this.getAll().filter(test);
  }
  
  public any(test: (element: T) => boolean): boolean {
    return this.getAll().any(test);
  }

  public map<U>(test: (element: T) => U): U[] {
    return this.getAll().map(test);
  }

  get length(): number {
    if (this._elementsArray) 
      return this._elementsArray.length;

    let count = 0;
    this.forEach(() => ++count);
    return count;
  }

  public load(elems: T[]) {//} | Observable<T[]>) {
      if (Array.isArray(elems))
          elems.forEach(elem => this.add(elem));
      // else if (elems instanceof Observable) {
      //     elems.subscribe(elemsResolved => {
      //         if (elemsResolved)
      //             elemsResolved.forEach(elem => this.add(elem));
      //     });
      // }
  }
}

export class RepositoryById<T extends { id: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super('id', connectOnAdd, disconnectOnRemove);
  }

  public getById(id: string): T | undefined {
    const found = super.getByKey(id);
    return found;
  }

  public removeById(id: string): boolean {
    const foundAndRemoved = super.removeByKey(id);
    return foundAndRemoved;
  }
}

export class RepositoryByCode<T extends { code: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super('code', connectOnAdd, disconnectOnRemove);
  }

  public getByCode(code: string): T | undefined {
    const found = super.getByKey(code);
    return found;
  }

  public removeByCode(code: string): boolean {
    const foundAndRemoved = super.removeByKey(code);
    return foundAndRemoved;
  }
}

export class RepositoryByName<T extends { name: string }> extends RepositoryByKey<T> {
  constructor(connectOnAdd?: (element: T) => void, disconnectOnRemove?: (element: T) => void) {
    super("name", connectOnAdd, disconnectOnRemove);
  }

  public getByName(name: string): T | undefined {
    const found = super.getByKey(name);
    return found;
  }

  public removeByName(name: string): boolean {
    const foundAndRemoved = super.removeByKey(name);
    return foundAndRemoved;
  }
}

// This is just a like RepositoryByKey, but with compound key which can contain any number of parts (as an array)
export class RepositoryByKeys<T extends object> {
  private _elements: object; // maybe use a map?
  private _elementsArray: T[]; // we create this when called for and cache it until someone adds/removes an item
  private _connectOnAdd: undefined | ((element: T) => void);
  private _disconnectOnRemove: undefined | ((element: T) => void);
  //private _sortOnGetAll: (element1: T, element2: T) => number;
  // tslint:disable: triple-equals

  constructor(
    public fieldNamesOfKeys: string[],
    connectOnAdd?: (element: T) => void,
    disconnectOnRemove?: (element: T) => void
  ) {
    this._elements = {};
    this._connectOnAdd = connectOnAdd;
    this._disconnectOnRemove = disconnectOnRemove;
  }

  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols
  [Symbol.iterator]() {
    let index = 0;

    return {
      next: () => {
        if (index < this.length) {
          return { value: this.getAll()[index++], done: false };
        } else {
          return { done: true };
        }
      },
    };
  }

  private keyValueToKey(keyValue: string): string {
    return 'key_' + keyValue; // this can be anything, really
  }

  static makeCompoundKeyValue(values: (string | number | boolean)[]) {
    let keyValue = "";
    values.forEach((value, index) => {
      if (index)
        keyValue += "\t";
        
       keyValue += value ? value.toString() : "";
    });
    
    return keyValue;
  }

  private makeCompoundKeyValue(element: T, fieldNamesOfKeys: string[]) {
    let keyValue = "";
    let isUndefined = false;
    fieldNamesOfKeys.forEach((fieldNameOfKey, index) => {
      const keyValueN = element[fieldNameOfKey];

      if (index)
        keyValue += "\t";
        
      if (keyValueN == undefined) 
        isUndefined = true;
      else
        keyValue += keyValueN.toString();
    });
    
    return isUndefined ? undefined : keyValue;
  }

  public add(element: T): boolean {
    if (this.fieldNamesOfKeys.length > 0) {
      let keyValue = this.makeCompoundKeyValue(element, this.fieldNamesOfKeys);
      
      if (keyValue == undefined) 
        return false;
      
      return this.addByKey(element, keyValue);
    }
  }

  public addByKeys(element: T, keyValues: string[]): boolean {
    if (this.fieldNamesOfKeys.length > 0) {
      let keyValue = RepositoryByKeys.makeCompoundKeyValue(keyValues);
      
      if (keyValue == undefined) 
        return false;
      
      return this.addByKey(element, keyValue);
    }
  }

  private addByKey(element: T, keyValue: string): boolean {
    if (keyValue == undefined) 
      return false;

    const key = this.keyValueToKey(keyValue);
    const updating = !!this._elements[key];
    this._elements[key] = element;

    if (!updating) {
      if (this._connectOnAdd) 
        this._connectOnAdd(element);

      if (this._elementsArray) 
        this._elementsArray.push(element);
    } else {
      if (this._elementsArray) {
        const index = this._elementsArray.findIndex(e => this.makeCompoundKeyValue(e, this.fieldNamesOfKeys) == keyValue);
        if (index >= 0) 
          this._elementsArray[index] = element;
        else 
          this._elementsArray = undefined;
        } else {
          this._elementsArray = undefined;
      }
    }
    return true;
  }

  public getByKeys(keyValues: (string | number | boolean)[]): T | undefined {
    const keyValue = RepositoryByKeys.makeCompoundKeyValue(keyValues);
    const key = this.keyValueToKey(keyValue);
    return this._elements[key];
  }

  public getAll(): T[] {
    if (this._elementsArray) 
      return this._elementsArray;

    const elements: T[] = [];
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) 
          elements.push(element);
      }
    }

    this._elementsArray = elements;
    return elements;
  }

  public removeByKeys(keyValues: (string | number | boolean)[]): boolean {
    const keyValue = RepositoryByKeys.makeCompoundKeyValue(keyValues);

    return this.removeByKey(keyValue);
  }

  private removeByKey(keyValue: string): boolean {
    let foundAndRemoved = false;
    if (this._elements != undefined) {
      const key = this.keyValueToKey(keyValue);
      const element = this._elements[key];
      if (element) {
        if (this._disconnectOnRemove) 
          this._disconnectOnRemove(element);

        delete this._elements[key];
        foundAndRemoved = true;

        if (this._elementsArray) {
          if (this.fieldNamesOfKeys) {
            const index = this._elementsArray.findIndex(find => this.makeCompoundKeyValue(find, this.fieldNamesOfKeys) === keyValue);
            if (index >= 0) 
              this._elementsArray.splice(index, 1);
          } else {
            // if the keys are not actually a field in the records, we can only delete the array - will be created on demand if needed
            delete this._elementsArray;
            this._elementsArray = undefined;
          }
        }
      }
    }

    return foundAndRemoved;
  }

  public clear(): void {
    this.resetElementsArray();
    this._elements = {};
  }

  public resetElementsArray(): void {
    if (this._elementsArray) 
      delete this._elementsArray;
  }

  public firstOrDefault(test: (element: T) => boolean): T | undefined {
    /* Commented out since _elements is always defined
    if (this._elements == undefined) 
      return undefined;*/

    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element && test(element)) 
            return element;
      }
    }

    return undefined;
  }

  public find(test: (element: T) => boolean): T | undefined {
    return this.firstOrDefault(test);
  }

  // Enumerate all the items, applying the enumerator function.
  public forEach(enumerator: (element: T) => void): void {
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) 
          enumerator(element);
      }
    }
  }

  public filter(test: (element: T) => boolean): T[] {
    return this.getAll().filter(test);
  }
  
  public any(test: (element: T) => boolean): boolean {
    return this.getAll().any(test);
  }

  public map<U>(test: (element: T) => U): U[] {
    return this.getAll().map(test);
  }

  get length(): number {
    if (this._elementsArray) 
      return this._elementsArray.length;

    let count = 0;
    this.forEach(() => ++count);
    return count;
  }

  public load(elems: T[]) {//} | Observable<T[]>) {
      if (Array.isArray(elems))
          elems.forEach(elem => this.add(elem));
      // else if (elems instanceof Observable) {
      //     elems.subscribe(elemsResolved => {
      //         if (elemsResolved)
      //             elemsResolved.forEach(elem => this.add(elem));
      //     });
      // }
  }
}
