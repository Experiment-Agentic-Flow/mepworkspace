/*export class TwineCommon {
  // Copied to totalspageitem.ts
  static hideDropdownOnScroll() {
    const dropdownListElements = document.getElementsByClassName('dropdown-list show');
    const dropdownElements = document.getElementsByClassName('dropdown show');
    if (dropdownListElements && dropdownListElements.length > 0) {
      const dropdownElement = dropdownElements.item(0) as HTMLElement;
      const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

      if (dropdownElement && dropdownListElement) {
        dropdownListElement.classList.remove('show');
        dropdownElement.classList.remove('show');

        const buttonElements = dropdownElement.getElementsByTagName('button');

        if (buttonElements && buttonElements.length > 0) {
          buttonElements.item(0).blur();
        }
      }
    }
  }

  // Copied to error-messages.component.ts
  // from https://javascript.plainenglish.io/deep-clone-an-object-and-preserve-its-type-with-typescript-d488c35e5574
  public static deepCopy<T>(source: T): T {
    return Array.isArray(source)
    ? source.map(item => this.deepCopy(item))
    : source instanceof Date
    ? new Date(source.getTime())
    : source && typeof source === 'object'
    ? Object.getOwnPropertyNames(source).reduce((o, prop) => {
       Object.defineProperty(o, prop, Object.getOwnPropertyDescriptor(source, prop));
       o[prop] = this.deepCopy(source[prop]);
       return o;
       }, Object.create(Object.getPrototypeOf(source)))
    : source as T;
  }
}
*/