// TODO: Move this and related files to folder bootstrap?
import { Input, Output, EventEmitter, HostListener, Directive } from '@angular/core';
import { KeyboardEventKey } from '../../common/keyboard';
import { BsBaseItem } from './bs-base-item';

@Directive()
export class BaseDropdown {
  // Required
  // Callers must set it
  @Input() icon: string;

  // Optional
  @Input() id: string;
  @Input() isSvgIcon = false;
  @Input() disabled = false;
  @Input() itemTextAlign: string;
  @Input() itemFontSize = '14px';
  @Input() itemFontIcon = false;
  @Input() alignMenuRight = true;
  // Width of dropdown; use 100% to match width of the box
  @Input() menuWidth: string;
  @Input() menuHeight: string;
  @Input() maxMenuHeight: string = '201px';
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
    return this.items ? this.items.filter((i) => i.visible) : [];
  }

  itemClicked(item: BsBaseItem, event) {}

  onKeyUp(event: KeyboardEvent, item: BsBaseItem) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.itemClicked(item, event);

      const dropdownListElements = document.getElementsByClassName('dropdown-list show');
      const dropdownElements = document.getElementsByClassName('dropdown show');
      if (
        dropdownListElements &&
        dropdownListElements.length > 0 &&
        dropdownElements &&
        dropdownElements.item &&
        dropdownElements.item.length > 0
      ) {
        const dropdownElement = dropdownElements.item(0) as HTMLElement;
        const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

        if (dropdownElement && dropdownListElement) {
          dropdownListElement.classList.remove('show');
          dropdownElement.classList.remove('show');
        }
      }
    }
  }

  onInputKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      const dropdown = document.getElementById(this.id + 'List');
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
