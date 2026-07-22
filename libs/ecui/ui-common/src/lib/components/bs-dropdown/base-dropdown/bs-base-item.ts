import { FieldUtils } from '@hcworkspace/ecui/utils-common';

// Base class for Bootstrap 4 menu item
export class BsBaseItem {
  text: string;
  key: string;
  disabled = false;
  visible = true;
  icon: string;
  isSvgIcon: boolean = false;
  childList: BsBaseItem[];

  constructor(text: string, key?: string) {
    this.text = text;
    if (key != undefined) {
      this.key = key;
    }
  }

  static sourceToItems(
    itemsSource: any[],
    itemCreator: (text: string) => BsBaseItem,
    textPath?: string,
    keyPath?: string
  ): BsBaseItem[] {
    const items = new Array<BsBaseItem>();

    // Or provide type info
    if (itemsSource.length > 0) {
      const first = itemsSource[0];
      const type = typeof first;

      if (type === 'string' || type === 'number' || first instanceof Date) {
        itemsSource.forEach((item) => items.push(BsBaseItem.createItem(itemCreator, item, item)));
        return items;
      }

      if (!textPath || !keyPath) {
        throw 'textPath and keyPath are required';
      }

      if (!FieldUtils.hasOwnPropertyOrGetter(first, textPath) || !FieldUtils.hasOwnPropertyOrGetter(first, keyPath)) {
        throw `Properties or getters were not found for ${textPath} and ${keyPath}`;
      }

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach((item) => items.push(BsBaseItem.createItem(itemCreator, item[textPath], item[keyPath])));
      }
    }

    return items;
  }

  private static createItem(creator: (text: string) => BsBaseItem, text: string, key: string): BsBaseItem {
    // let is just shorter than const:)
    const bbi = creator(text);
    bbi.key = key;

    return bbi;
  }
}
