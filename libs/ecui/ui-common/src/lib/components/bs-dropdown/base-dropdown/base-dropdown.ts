// TODO: Move this and related files to folder bootstrap?
import { Input, Output, EventEmitter, HostListener, Directive } from '@angular/core';
import { KeyboardEventKey } from '../../common/keyboard';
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
    if (key != undefined)
      this.key = key;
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
      //console.log(`sourceToItems: type=${type}, textPath=${this.textPath}`);

      if (type === 'string' || type === 'number' || first instanceof Date) {
        itemsSource.forEach(item => items.push(BsBaseItem.createItem(itemCreator, item, item)));
        return items;
      }

      // tslint:disable-next-line: no-string-throw
      if (!textPath || !keyPath) {
        throw 'textPath and keyPath are required';
      }

      if (!FieldUtils.hasOwnPropertyOrGetter(first, textPath) || ! FieldUtils.hasOwnPropertyOrGetter(first, keyPath)) {
        // tslint:disable-next-line: no-string-throw
        throw `Properties or getters were not found for ${textPath} and ${keyPath}`;
      }

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach(item => items.push(BsBaseItem.createItem(itemCreator, item[textPath], item[keyPath])));
      }
    }

    return items;
  }

  private static createItem(creator: (text: string) => BsBaseItem, text: string, key: string): BsBaseItem {
    // let is just shorter than const:)
    const bbi = creator(text);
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
  hierarchySeparatorChar: string;
  childList: BsBaseItem[];
  icon: string;

  static sourceToHierachichalItems(
    itemsSource: any[],
    itemCreator: (text: string) => HierarchicalItem,
    textPath: string,
    keyPath: string,
    hierarchySeparatorChar: string = "@",
    parentId?: string,
    hierarchy?: any,
    hierarchyTextPath?: string,
    hierarchyKeyPath?: string
  ): HierarchicalItem[] {
    const items = new Array<HierarchicalItem>();

    // Or provide type info
    if (itemsSource.length > 0) {
      const first = itemsSource[0];

      // tslint:disable-next-line: no-string-throw
      if (!textPath || !keyPath) {
        throw 'textPath and keyPath are required';
      }
      
      if (!FieldUtils.hasOwnPropertyOrGetter(first, textPath) || ! FieldUtils.hasOwnPropertyOrGetter(first, keyPath)) {
        // tslint:disable-next-line: no-string-throw
        throw `Properties or getters were not found for ${textPath} and ${keyPath}`;
      }

      if (textPath && keyPath) {
        // Object must have textPath and keyPath
        itemsSource.forEach(item =>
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
    bbi.hierarchySeparatorChar = hierarchySeparatorChar,
    bbi.key = parentId ? `${parentId}${hierarchySeparatorChar}${key}` : key;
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
    //console.log(`createItem: ${text}`);
    return bbi;
  }
}

@Directive({
  standalone: false
})
// tslint:disable-next-line: directive-class-suffix
export class BaseDropdown {
  // Required
  // Callers must set it
  @Input() icon: string;

  // Optional
  @Input() id: string;
  @Input() isSvgIcon = false;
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
  @Input() items: BsBaseItem[];
  //@Input() costCenters: BsBaseItem[];
  // Alternative to items, set this for built-in types or objects with text/key properties
  // Elements must be same (base) type
  @Input() itemsSource: any[];
  // Their text/key property names
  @Input() textPath = 'name';
  @Input() keyPath = 'id';

  @Input() hierarchyTextPath = 'name';
  @Input() hierarchyKeyPath = 'id';

  // TODO: Rename itemClicked?
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onItem = new EventEmitter<string>();

  @Input() dropDownErrorCode: string;
  @Input() dropDownErrorArgs: object | string[];
  @Input() isBubbleErrorToolTip: true;

  protected useTemplate = false;
  protected _iconClass = 'add-icon';
  // Use it to specify color, esp. ng::deep when needed
  // Otherwise, use iconColor/Size like bs-combo does
  get iconClass() {
    return this._iconClass;
  }
  @Input() set iconClass(value: string) {
    this._iconClass = value;
  }

  get visibleItems(): BsBaseItem[] {
    return this.items ? this.items.filter(i => i.visible) : [];
  }

  itemClicked(item: BsBaseItem, event) {}

  onKeyUp(event: KeyboardEvent, item: BsBaseItem) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.itemClicked(item, event);

      const dropdownListElements = document.getElementsByClassName('dropdown-list show');
      const dropdownElements = document.getElementsByClassName('dropdown show');
      if (dropdownListElements && dropdownListElements.length > 0 && dropdownElements && dropdownElements.item && dropdownElements.item.length > 0) {
        const dropdownElement = dropdownElements.item(0) as HTMLElement;
        const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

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

  onInputKeyDown(event: KeyboardEvent) {
    if(event.key === KeyboardEventKey.Escape) {
        const dropdown = document.getElementById(this.id + "List");
        if (dropdown && !dropdown.classList.contains('show')) {
            event.stopPropagation();
        }
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
