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
    if (!this.fieldNameOfKey) {
      return false;
    }

    const keyValue = element[this.fieldNameOfKey];
    if (keyValue == undefined) {
      return false;
    }

    return this.addByKey(element, keyValue.toString());
  }

  public addByKey(element: T, keyValue: string): boolean {
    if (keyValue == undefined) {
      return false;
    }

    const key = this.keyValueToKey(keyValue);
    const updating = !!this._elements[key];
    this._elements[key] = element;

    if (!updating) {
      if (this._connectOnAdd) {
        this._connectOnAdd(element);
      }

      if (this._elementsArray) {
        this._elementsArray.push(element);
      }
    } else {
      if (this._elementsArray) {
        if (this.fieldNameOfKey) {
          const index = this._elementsArray.findIndex((e) => e[this.fieldNameOfKey] == keyValue);
          if (index >= 0) {
            this._elementsArray[index] = element;
          } else {
            this._elementsArray = undefined;
          }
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
    if (this._elementsArray) {
      return this._elementsArray;
    }

    const elements: T[] = [];
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) {
          elements.push(element);
        }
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
        if (this._disconnectOnRemove) {
          this._disconnectOnRemove(element);
        }

        delete this._elements[key];
        foundAndRemoved = true;

        if (this._elementsArray) {
          if (!this.fieldNameOfKey) {
            // if the keys are not actually a field in the records, we can only delete the array - will be created on demand if needed
            delete this._elementsArray;
            this._elementsArray = undefined;
          } else {
            const index = this._elementsArray.findIndex((find) => find[this.fieldNameOfKey] == keyValue);
            if (index >= 0) {
              this._elementsArray.splice(index, 1);
            }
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
    if (this._elementsArray) {
      delete this._elementsArray;
    }
  }

  public find(test: (element: T) => boolean): T | undefined {
    /* Commented out since _elements is always defined
    if (this._elements == undefined)
      return undefined;*/

    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element && test(element)) {
          return element;
        }
      }
    }

    return undefined;
  }

  // Enumerate all the items, applying the enumerator function.
  public forEach(enumerator: (element: T) => void): void {
    for (const prop in this._elements) {
      if (prop) {
        const element = this._elements[prop] as T;
        if (element) {
          enumerator(element);
        }
      }
    }
  }

  public last(): T {
    const all = this.getAll();
    return all.length ? all[all.length - 1] : undefined;
  }

  public filter(test: (element: T) => boolean): T[] {
    return this.getAll().filter(test);
  }

  public some(test: (element: T) => boolean): boolean {
    return this.getAll().some(test);
  }

  public map<U>(test: (element: T) => U): U[] {
    return this.getAll().map(test);
  }

  get length(): number {
    if (this._elementsArray) {
      return this._elementsArray.length;
    }

    let count = 0;
    this.forEach(() => ++count);
    return count;
  }

  public load(elems: T[]) {
    if (Array.isArray(elems)) {
      elems.forEach((elem) => this.add(elem));
    }
  }
}
