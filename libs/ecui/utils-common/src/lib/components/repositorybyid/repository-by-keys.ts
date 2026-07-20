// This is just a like RepositoryByKey, but with compound key which can contain any number of parts (as an array)
export class RepositoryByKeys<T extends object> {
  private _elements: object; // maybe use a map?
  private _elementsArray: T[]; // we create this when called for and cache it until someone adds/removes an item
  private _connectOnAdd: undefined | ((element: T) => void);
  private _disconnectOnRemove: undefined | ((element: T) => void);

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
    let keyValue = '';
    values.forEach((value, index) => {
      if (index) {
        keyValue += '\t';
      }

      keyValue += value ? value.toString() : '';
    });

    return keyValue;
  }

  private makeCompoundKeyValue(element: T, fieldNamesOfKeys: string[]) {
    let keyValue = '';
    let isUndefined = false;
    fieldNamesOfKeys.forEach((fieldNameOfKey, index) => {
      const keyValueN = element[fieldNameOfKey];

      if (index) {
        keyValue += '\t';
      }

      if (keyValueN == undefined) {
        isUndefined = true;
      } else {
        keyValue += keyValueN.toString();
      }
    });

    return isUndefined ? undefined : keyValue;
  }

  public add(element: T): boolean {
    if (this.fieldNamesOfKeys.length > 0) {
      let keyValue = this.makeCompoundKeyValue(element, this.fieldNamesOfKeys);

      if (keyValue == undefined) {
        return false;
      }

      return this.addByKey(element, keyValue);
    }
  }

  public addByKeys(element: T, keyValues: string[]): boolean {
    if (this.fieldNamesOfKeys.length > 0) {
      let keyValue = RepositoryByKeys.makeCompoundKeyValue(keyValues);

      if (keyValue == undefined) {
        return false;
      }

      return this.addByKey(element, keyValue);
    }
  }

  private addByKey(element: T, keyValue: string): boolean {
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
        const index = this._elementsArray.findIndex(
          (e) => this.makeCompoundKeyValue(e, this.fieldNamesOfKeys) == keyValue
        );
        if (index >= 0) {
          this._elementsArray[index] = element;
        } else {
          this._elementsArray = undefined;
        }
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
        if (this._disconnectOnRemove) {
          this._disconnectOnRemove(element);
        }

        delete this._elements[key];
        foundAndRemoved = true;

        if (this._elementsArray) {
          if (this.fieldNamesOfKeys) {
            const index = this._elementsArray.findIndex(
              (find) => this.makeCompoundKeyValue(find, this.fieldNamesOfKeys) === keyValue
            );
            if (index >= 0) {
              this._elementsArray.splice(index, 1);
            }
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
    //} | Observable<T[]>) {
    if (Array.isArray(elems)) {
      elems.forEach((elem) => this.add(elem));
    }
  }
}
