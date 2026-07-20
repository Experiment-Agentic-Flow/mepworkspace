import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { BsBaseItem } from './bs-base-item';

export class HierarchicalItem extends BsBaseItem {
  hierarchySeparatorChar: string;
  childList: BsBaseItem[];
  icon: string;

  static sourceToHierachichalItems(
    itemsSource: any[],
    itemCreator: (text: string) => HierarchicalItem,
    textPath: string,
    keyPath: string,
    hierarchySeparatorChar: string = '@',
    parentId?: string,
    hierarchy?: any,
    hierarchyTextPath?: string,
    hierarchyKeyPath?: string
  ): HierarchicalItem[] {
    const items = new Array<HierarchicalItem>();

    // Or provide type info
    if (itemsSource.length > 0) {
      const first = itemsSource[0];

      if (!textPath || !keyPath) {
        throw 'textPath and keyPath are required';
      }

      if (!FieldUtils.hasOwnPropertyOrGetter(first, textPath) || !FieldUtils.hasOwnPropertyOrGetter(first, keyPath)) {
        throw `Properties or getters were not found for ${textPath} and ${keyPath}`;
      }

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach((item) =>
          items.push(
            HierarchicalItem.createHierarchichalItem(
              itemCreator,
              item[textPath],
              item[keyPath],
              hierarchySeparatorChar,
              parentId,
              item[hierarchy],
              hierarchyTextPath,
              hierarchyKeyPath,
              item.iconName,
              item.disabled ?? false
            )
          )
        );
      }
    }

    return items;
  }

  private static createHierarchichalItem(
    creator: (text: string, disabled: boolean) => HierarchicalItem,
    text: string,
    key: string,
    hierarchySeparatorChar: string,
    parentId: string,
    hierarchy: any,
    hierarchyTextPath: string,
    hierarchyKeyPath: string,
    icon: string,
    disabled: boolean = false
  ): HierarchicalItem {
    // let is just shorter than const:)
    const bbi = creator(text, disabled);
    ((bbi.hierarchySeparatorChar = hierarchySeparatorChar),
      (bbi.key = parentId ? `${parentId}${hierarchySeparatorChar}${key}` : key));
    bbi.icon = icon;
    bbi.disabled = disabled;
    bbi.childList = hierarchy
      ? HierarchicalItem.sourceToHierachichalItems(
          hierarchy,
          (text: string) => new HierarchicalItem(text),
          hierarchyTextPath,
          hierarchyKeyPath,
          hierarchySeparatorChar,
          bbi.key
        )
      : undefined;

    return bbi;
  }
}
