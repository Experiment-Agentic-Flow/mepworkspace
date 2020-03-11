// TODO: Move this and related files to folder bootstrap?
import { Input, Output, EventEmitter, HostListener } from '@angular/core';
import { Key } from 'wijmo/wijmo';

// Base class for Bootstrap 4 menu item
export class BsBaseItem {
  text: string;
  key: string;
  disabled = false;
  visible = true;
  icon: string;

  constructor(text: string) {
    this.text = text;
  }

  static sourceToItems(
    itemsSource: any[],
    itemCreator: (text: string) => BsBaseItem,
    textPath?: string,
    keyPath?: string
  ): BsBaseItem[] {
    let items = new Array<BsBaseItem>();

    // Or provide type info
    if (itemsSource.length > 0) {
      const first = itemsSource[0];
      let type = typeof first;
      //console.log(`sourceToItems: type=${type}, textPath=${this.textPath}`);

      if (type == 'string' || type == 'number' || first instanceof Date) {
        itemsSource.forEach(item => items.push(BsBaseItem.createItem(itemCreator, item, item)));
        return items;
      }

      if (!textPath || !keyPath) throw 'textPath and keyPath are required';
      if (!first.hasOwnProperty(textPath) || !first.hasOwnProperty(keyPath))
        throw `Properties ${textPath} and ${keyPath} not found`;

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach(item => items.push(BsBaseItem.createItem(itemCreator, item[textPath], item[keyPath])));
      }
    }

    return items;
  }

  private static createItem(creator: (text: string) => BsBaseItem, text: string, key: string): BsBaseItem {
    // let is just shorter than const:)
    let bbi = creator(text);
    bbi.key = key;
    //console.log(`createItem: ${text}`);
    return bbi;
  }
}

export class DropdownItem extends BsBaseItem {
  // DropdownItem supports these in lieu of key
  // Can't use link for routerLink since string has function of same name
  url: string;
  // Action
  action: () => void;
}

export class HierarchicalItem extends BsBaseItem {
  childList: BsBaseItem[];

  static sourceToHierachichalItems(
    itemsSource: any[],
    itemCreator: (text: string) => HierarchicalItem,
    textPath?: string,
    keyPath?: string,
    parentId?: string,
    hierarchy?: any,
    hierarchyTextPath?: string,
    hierarchyKeyPath?: string
  ): HierarchicalItem[] {
    let items = new Array<HierarchicalItem>();

    // Or provide type info
    if (itemsSource.length > 0) {
      const first = itemsSource[0];
      let type = typeof first;
      //console.log(`sourceToItems: type=${type}, textPath=${this.textPath}`);

      // if (type == 'string' || type == 'number' || first instanceof Date) {
      //   itemsSource.forEach(item => items.push(HierarchicalItem.createHierarchichalItem(itemCreator, item, item, hierarchy, hierarchyTextPath, hierarchyKeyPath)));
      //   return items;
      // }

      if (!textPath || !keyPath) throw 'textPath and keyPath are required';
      if (!first.hasOwnProperty(textPath) || !first.hasOwnProperty(keyPath))
        throw `Properties ${textPath} and ${keyPath} not found`;

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach(item => items.push(HierarchicalItem.createHierarchichalItem(itemCreator, item[textPath], item[keyPath], parentId, item[hierarchy], hierarchyTextPath, hierarchyKeyPath)));
      }
    }

    return items;
  }

  private static createHierarchichalItem(creator: (text: string) => HierarchicalItem, text: string, key: string, parentId: string, hierarchy: any, hierarchyTextPath: string, hierarchyKeyPath: string): HierarchicalItem {
    // let is just shorter than const:)
    let bbi = creator(text);
    bbi.key = parentId ? `${parentId}@${key}` : key;
    bbi.childList = hierarchy ? HierarchicalItem.sourceToHierachichalItems(hierarchy, (text: string) => new HierarchicalItem(text), hierarchyTextPath, hierarchyKeyPath, bbi.key) : undefined;
    //console.log(`createItem: ${text}`);
    return bbi;
  }
}

export class BaseDropdown {
  // Required
  // Callers must set it
  @Input() icon: string;

  // Optional
  @Input() id: string;
  @Input() fontIcon = false;
  @Input() disabled: boolean;
  @Input() itemTextAlign: string;
  @Input() itemFontSize = '14px';
  @Input() itemFontIcon = false;
  @Input() alignMenuRight = true;
  // Width of dropdown; use 100% to match width of the box
  @Input() menuWidth: string;
  @Input() menuHeight: string;
  // Size
  @Input() width: string;
  @Input() height = '2.5em';

  // Items of default type
  @Input() items: any[];
  @Input() costCenters: BsBaseItem[];
  // Alternative to items, set this for built-in types or objects with text/key properties
  // Elements must be same (base) type
  @Input() itemsSource: any[];
  // Their text/key property names
  @Input() textPath: string = 'name';
  @Input() keyPath: string = 'id';

  @Input() hierarchyTextPath: string = 'name';
  @Input() hierarchyKeyPath: string = 'id';

  // TODO: Rename itemClicked?
  @Output() onItem = new EventEmitter<string>();

  @Input() dropDownErrorCode: string;
  @Input() dropDownErrorArgs: object | string[];
  @Input() isBubbleErrorToolTip: true;

  // Use it to specify color, esp. ng::deep when needed
  // Otherwise, use iconColor/Size like bs-combo does
  get iconClass() {
    return this._iconClass;
  }
  @Input() set iconClass(value: string) {
    this._iconClass = value;
  }

  get visibleItems() {
    return this.items ? this.items.filter(i => i.visible) : [];
  }

  itemClicked(item: BsBaseItem, event) { }

  onKeyUp(event: KeyboardEvent, item: BsBaseItem) {
    if (event.keyCode === Key.Space) {
      this.itemClicked(item, event);

      let dropdownListElements = document.getElementsByClassName('dropdown-list show');
      let dropdownElements = document.getElementsByClassName('dropdown show');
      if (dropdownListElements && dropdownListElements.length > 0) {
        let dropdownElement = dropdownElements.item(0) as HTMLElement;
        let dropdownListElement = dropdownListElements.item(0) as HTMLElement;

        if (dropdownElement && dropdownListElement) {
          dropdownListElement.classList.remove('show');
          dropdownElement.classList.remove('show');
        }
      }
      // TODO: This is for pressing Esc again on button after closing menu, to focus out
      // Close dropdown
      //$('.show').removeClass('show');
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  protected useTemplate = false;
  protected _iconClass = 'add-icon';
}
