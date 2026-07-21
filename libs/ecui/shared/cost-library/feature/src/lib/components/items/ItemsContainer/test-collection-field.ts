// This is just an idea for testing collections, e.g managing special unique key fields on a collection
export class TestCollectionField<T> {
  constructor(
    private collection: T[],
    private match: (element: T, match: string | number) => boolean
  ) {}

  public isUnique(item: T, value: string | number): boolean {
    for (const element of this.collection) {
      if (item !== element && this.match(element, value)) {
        return false;
      }
    }

    return true;
  }

  public allThatMatch(value: string | number): T[] {
    const elements: T[] = [];
    for (const element of this.collection) {
      if (this.match(element, value)) {
        elements.push(element);
      }
    }

    return elements;
  }
}
