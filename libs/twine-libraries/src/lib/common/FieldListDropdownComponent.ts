import {
  Component,
  Input,
  Output,
  ContentChild,
  TemplateRef,
  SimpleChanges,
  EventEmitter,
  ChangeDetectorRef,
  ViewChild,
  ElementRef
} from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { DisplayCategory } from '@hcworkspace/twine-estimate';
import { FieldInfoSelectionMode, FieldInfoHeaderMode, FieldInfo } from './field-list/field-list.model';
import { TextInputLogic } from './textinput/TextInputLogic';
import { TextInputComponent } from './textinput/TextInputComponent';

// Declarative combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
// See comment in filter-combobox-component.html for limitation. Would be great if we can solve it!
@Component({
  selector: 'field-list-dropdown',
  templateUrl: './FieldListDropdownComponent.html',
  styleUrls: ['./BaseDropdown.css', './FieldListDropdownComponent.scss']
})
export class FieldListDropdownComponent {
  @Input('disabledMembers') set setDisabledMembers(value: string[]) {
    this.disabledMembers = value;
  }

  @Input() displayCategories: DisplayCategory[];
  // Need true for valid itemTemplate
  @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;
  @ViewChild('fieldListButton', { static: false }) fieldListButton: TextInputComponent;

  // Optional
  @Input() placeholder: string;
  // Custom class for the box
  @Input() comboClass = 'combo-outer';
  // Use it to specify color, esp. ng::deep when needed
  @Input() leftIcon: string;
  @Input() leftIconClass = 'combo-icon';
  @Input() iconColor = 'black';
  @Input() iconSize = '32px';
  @Input() fontSize = '16px';
  @Input() cssBorderBottom: string;
  @Input() isChangeBackgroungColor: string = '';
  @Input() inheritBackground: boolean = false;
  @Input() disabled: boolean = false;
  @Input() isCssNoBorder: boolean = false;
  @Input() icon: string;
  @Input() fontIcon: boolean = false;
  @Input() width: string;
  @Input() height = '2.5em';
  @Input() menuWidth: string;
  @Input() menuHeight: string;
  @Input() itemFontIcon = false;
  @Input() id: string;
  @Input() alignMenuRight = true;

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() OnFocusOutEvent = new EventEmitter();
  @Output() OnValidateSelectedValue = new EventEmitter<any>();
  @Output() onItem = new EventEmitter<any>();

  dropDownErrorCode: boolean = false;
  dropDownErrorArgs: string;
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedItem: string;
  // Copied from combo-box
  focused = true;
  hoverErrorIcon = false;
  disabledMembers: string[];
  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength: number = SEARCH_TEXT_MIN_LENGTH;
  isBubbleErrorToolTip: boolean = false;
  isDropdownVisible: boolean = false;

  public get hasError() {
    return this.dropDownErrorCode;
  }

  // May follow simple-text-input's
  get borderBottom() {
    if (this.hasError) return '2px solid #E72B2D';
    else if (this.focused) return '2px solid #009AD9';
    else if (!this.isCssNoBorder) return '1px solid #EAEAEF';

    return 'none';
  }

  get backgroundColor() {
    if (this.inheritBackground) {
      return 'inherit';
    } else if (this.disabled) {
      return '#F9F9FB';
    }

    return 'white';
  }

  get color() {
    if (this.disabled) return '#9D9DA6';

    return '#363545';
  }

  constructor() {}

  ngOnInit() {
    this.searchTextLogic.setInitialValue('');
  }
  onSelectedFieldItem(item: FieldInfo) {
    this.selectedItem = item.displayName;
    this.onItem.next(item);
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter) {
      if (this.focused) {
      let dropdown = document.getElementById(this.id + 'List');
      if (dropdown && !dropdown.classList.contains('show')) {
        dropdown.classList.add('show');
      } else if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
      }
      let element = document.getElementById('searchTextInput') as HTMLElement;
      element.focus();
    }
    } else if (event.keyCode === Key.Up || event.keyCode === Key.Down) {
      if (this.focused) {
        let dropdownElements = document.getElementsByClassName('field-row');
        let dropdownElement = dropdownElements.item(0) as HTMLElement;

        if (dropdownElement) {
          dropdownElement.focus();
        }
        this.focused = false;
      }
      return;
    } else if (event.keyCode === Key.Tab) {
      this.focused = true;
      if (this.focused) {
        let element = document.getElementById(this.id);

        if (element) {
          element.focus();
        }
      }
    } else if (event.keyCode >= 48 || event.keyCode <= 90) {
      let dropdown = document.getElementById(this.id + 'List');
      if (dropdown && !dropdown.classList.contains('show')) dropdown.classList.add('show');
    }
  }

  onFocusOut(event) {
    if (
      !event ||
      !(event as FocusEvent).relatedTarget ||
      !document.getElementById(this.id).contains((event as FocusEvent).relatedTarget as HTMLElement)
    ) {
      let dropdown = document.getElementById(this.id + 'List');
      if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
        this.focused = false;
      }
    }
  }

  onSelectedFieldIds(selectedIds: string) {
    //will get the selected option string
    this.selectedItem = selectedIds;
  }

  onFocus() {
    this.focused = true;
  }
}
const SEARCH_TEXT_MIN_LENGTH = 1;
