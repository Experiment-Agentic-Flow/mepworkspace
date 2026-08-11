// TODO: disabled style
import {
  Component,
  Input,
  Output,
  ContentChild,
  TemplateRef,
  SimpleChanges,
  EventEmitter,
  OnInit,
  OnChanges,
  AfterContentChecked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { BaseDropdown } from '../bs-dropdown/base-dropdown/base-dropdown';
import { BsBaseItem } from '../bs-dropdown/base-dropdown/bs-base-item';
import { HierarchicalItem } from '../bs-dropdown/base-dropdown/hierarchical-item';
import { KeyboardEventKey } from '../common/keyboard';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';

// Declarative combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
// See comment in filter-combobox-component.html for limitation. Would be great if we can solve it!
//
@Component({
  selector: 'bs-combo-box',
  templateUrl: './bs-combobox.component.html',
  styleUrls: ['./../bs-dropdown/base-dropdown/base-dropdown.css', './bs-combobox.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, NgTemplateOutlet, TextInputErrorComponent],
})
export class BsComboBoxComponent extends BaseDropdown implements OnInit, OnChanges, AfterContentChecked {
  // Need true for valid itemTemplate
  @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;

  // Optional
  @Input() placeholder: string;
  @Input() dataTestField: string;
  // Custom class for the box
  @Input() comboClass = 'combo-outer';
  // Use it to specify color, esp. ng::deep when needed
  @Input() leftIcon: string;
  @Input() leftIconClass = 'combo-icon';
  @Input() isSvgLeftIcon = false;
  @Input() iconColor = 'black';
  @Input() iconSize = '32px';
  @Input() fontSize = '16px';
  @Input() cssBorderBottom: string;
  @Input() isChangeBackgroungColor = '';
  @Input() inheritBackground = false;
  @Input() disabled = false;
  @Input() isCssNoBorder = false;
  @Input() isHierarchyAvailable = false;
  @Input() hierarchy: string;
  @Input() showNoDataFound = false;
  @Input() noDataFoundMessage: string;
  @Input() usedByFlexGrid = false;
  @Input() hierarchySeparatorChar: string = '@'; // @ works fine as a separator for GUIDS but could be a problem with other keys

  @Input() editable = false;
  @Input('text') set set_text(value: string) {
    this.editText = value;
  }

  editText = '';
  @Output() editTextChanged = new EventEmitter<string>();
  @Output() enterKeyPressed = new EventEmitter();
  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() OnValidateSelectedValue = new EventEmitter<any>();
  private skipBlur = false;
  public _selectedSourceItem: any; // Why this in addition to _selectedItem???
  public _selectedItem: any;
  public _selectedValue: string;
  public _childSelectedItem: any;
  private originalSelectedItem: any;

  get selectedItem() {
    return this._selectedItem;
  }
  @Input() set selectedItem(value: any) {
    this._selectedSourceItem = value;
    this.findSelected(this._selectedSourceItem);
  }

  get childSelectedItem() {
    return this._childSelectedItem;
  }
  get selectedText() {
    const selected =
      (this._selectedItem ? this._selectedItem.text : '') +
      (this._childSelectedItem ? ' (' + this._childSelectedItem.text + ')' : '');
    return selected;
  }

  get selectedValue() {
    return this._selectedValue;
  }
  @Input() set selectedValue(value: string) {
    this._selectedValue = value;
    this.findSelectedValue(this._selectedValue);
  }

  // Copied from combo-box
  focused = false;
  hoverErrorIcon = false;

  public get hasError() {
    return this.dropDownErrorCode;
  }

  // May follow simple-text-input's
  get borderBottom() {
    if (this.hasError) {
      return '2px solid #E72B2D';
    } else if (this.focused) {
      return '2px solid #009AD9';
    } else if (!this.isCssNoBorder) {
      return '1px solid #EAEAEF';
    }

    return 'none';
  }

  get backgroundColor() {
    if (this.inheritBackground) {
      return 'inherit';
    } else if (this.disabled) {
      return '#F3F3F7';
    }

    return 'white';
  }

  get color() {
    if (this.disabled) {
      return '#9D9DA6';
    }

    return '#363545';
  }

  constructor() {
    super();
  }

  ngOnInit() {
    this.iconClass = 'combo-icon';
    this.useTemplate = this.itemTemplate !== undefined;
    this.originalSelectedItem = this._selectedItem;
    //  this._selectedItem = undefined;
    //this.editText = "";
    //DW: TEST
    //this.hasError = !this.selectedItem
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    if (changes.itemsSource && changes.itemsSource.currentValue) {
      if (!this.isHierarchyAvailable) {
        this.items = BsBaseItem.sourceToItems(
          this.itemsSource,
          (text: string) => new BsBaseItem(text),
          this.textPath,
          this.keyPath
        );
      } else {
        //event.stopPropagation();
        this.items = HierarchicalItem.sourceToHierachichalItems(
          this.itemsSource,
          (text: string) => new HierarchicalItem(text),
          this.textPath,
          this.keyPath,
          this.hierarchySeparatorChar,
          undefined,
          this.hierarchy,
          this.hierarchyTextPath,
          this.hierarchyKeyPath
        );
      }
    }
    if (this._selectedSourceItem) {
      this.findSelected(this._selectedSourceItem);
    } else if (this._selectedValue) {
      this.findSelectedValue(this._selectedValue);
    }
  }

  ngAfterContentChecked() {
    //this.setBorderBottom();
    //this.changeDetectionRef.detectChanges();
  }

  buttonKeyDown(event: KeyboardEvent) {
    if (this.disabled) {
      return;
    }

    switch (event.key) {
      case KeyboardEventKey.Enter:
        event.stopPropagation();
        event.preventDefault();
        if (!this.editable) {
          this.skipBlur = true;
          this.toggleExpandCollapse();
        }
        break;
      case KeyboardEventKey.ArrowDown:
        // Fix MEPTW-2147
        // In the future, look at SimpleTextInputWithAutoSuggestOptionsComponent and see if we can simplify or combine combos
        if (!this.editable) {
          event.stopPropagation();
          event.preventDefault();
          const list = document.getElementById(this.id + 'List');
          if (list && !list.classList.contains('show')) {
            this.expand();
          }
        }
        break;
    }
  }

  inputKeyUp(event: KeyboardEvent) {
    if (this.disabled) {
      return;
    }

    let cancel = false;
    const input = event.target as HTMLInputElement;
    let focusfirst = false;

    switch (event.key) {
      case KeyboardEventKey.Tab:
      case KeyboardEventKey.Shift:
        return;

      case KeyboardEventKey.ArrowUp:
        // Fix MEPTW-2147
        if (!this.editable) {
          this.collapse();
        }
        return;

      case KeyboardEventKey.ArrowDown:
        if (!this.editable) {
          cancel = true;
          focusfirst = true;
        } else {
          const suggestion = document.getElementById(this.id + 'Suggestion' + '0');
          if (suggestion) {
            suggestion.focus();
          }
        }
        break;

      case KeyboardEventKey.ArrowLeft:
      case KeyboardEventKey.ArrowRight:
        break;

      case KeyboardEventKey.Backspace:
      case KeyboardEventKey.Space:
        cancel = true;
        this._selectedItem = undefined;
        this.editText = input.value;
        this.editTextChanged.emit(this.editText);
        break;

      case KeyboardEventKey.Enter:
        this.enterKeyPressed.emit();
        break;

      default:
        this._selectedItem = undefined;
        this.editText = input.value;
        this.editTextChanged.emit(this.editText);
        break;
    }

    if (cancel) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (!this.editable) {
      this.expand();
    }

    if (focusfirst) {
      this.skipBlur = true;
      this.focusFirstChoice();
    }
  }

  itemClicked(item: any, event: MouseEvent) {
    if (this.disabled) {
      return;
    }

    if (this.usedByFlexGrid && event) {
      event.stopPropagation();
    }
    let selectedItem = this.items.find((x) => x.key === item.key);

    if (selectedItem) {
      this._selectedItem = selectedItem;
      this._childSelectedItem = undefined;
    } else {
      selectedItem = this.items.find((x) => x.childList?.indexOf(item) > -1);

      if (selectedItem) {
        this._selectedItem = selectedItem;
        this._childSelectedItem = item;
      } else {
        this._selectedItem = undefined;
        this._childSelectedItem = undefined;
      }
    }

    if (this.onItem) {
      this.onItem.next(item.key);
    }

    //collapse the dropdown list
    const combobox = document.getElementById(this.id);
    if (combobox) {
      this.collapse();
      // realy should put the focus on the text
      if (this.editable) {
        const textInput = document.getElementById(this.id + 'TextInput') as HTMLInputElement;
        if (textInput && !textInput.disabled) {
          textInput.focus();
        }
      } else {
        const button = document.getElementById(this.id + 'Button') as HTMLInputElement;
        if (button) {
          button.focus();
        }
      }
    }
  }

  onClickEditableText(event: MouseEvent) {
    if (this.disabled) {
      return;
    }

    this.focused = true;
    if (!this.editable) {
      this.expand();
    }
    const input = document.getElementById(this.id + 'TextInput');
    if (input) {
      input.focus();
    }
  }

  onButtonMouseDown(event: MouseEvent) {
    if (this.focused) {
      this.skipBlur = true;
    }
  }

  onClickRightIcon(event: MouseEvent) {
    if (this.disabled) {
      return;
    }

    event.stopPropagation();

    this.focused = true;

    this.toggleExpandCollapse();

    if (this.editable) {
      const input = document.getElementById(this.id + 'TextInput');
      if (input) {
        input.focus();
      }
    }
  }

  toggleExpandCollapse() {
    const list = document.getElementById(this.id + 'List');
    if (list) {
      if (!list.classList.contains('show')) {
        list.classList.add('show');
        this.focused = true;
        let text = this.selectedText;
        list.querySelectorAll('.dropdown-Row').forEach((row) => {
          if (row.textContent.includes(text)) {
            const choice = row as HTMLElement;
            if (choice) {
              this.skipBlur = true;
              choice.focus();
            }
          }
        });
      } else {
        list.classList.remove('show');
      }
    }
  }

  onKeyDownItem(event: KeyboardEvent, item: any) {
    if (this.disabled) {
      return;
    }

    if (event.key === KeyboardEventKey.ArrowDown) {
      let index = this.visibleItems.findIndex((suggestion) => suggestion.text === item.text);
      if (index < this.visibleItems.length - 1) {
        //move down
        ++index;
        const suggestion = document.getElementById(this.id + 'Suggestion' + index);
        if (suggestion) {
          this.skipBlur = true;
          suggestion.focus();
          this._selectedItem = this.visibleItems[index];
        }
      }
    } else if (event.key === KeyboardEventKey.ArrowUp) {
      let index = this.visibleItems.findIndex((suggestion) => suggestion.text === item.text);
      if (index > 0) {
        //move up
        --index;
        const suggestion = document.getElementById(this.id + 'Suggestion' + index);
        if (suggestion) {
          this.skipBlur = true;
          suggestion.focus();
          this._selectedItem = this.visibleItems[index];
        }
      }
    } else if (
      event.key === KeyboardEventKey.Tab ||
      event.key === KeyboardEventKey.Enter ||
      event.key === KeyboardEventKey.Space
    ) {
      event.preventDefault();
      event.stopPropagation();
      if (this.onItem) {
        this.onItem.next(item.key);
      }
      this.skipBlur = false;
      this.collapse();
      if (event.key !== KeyboardEventKey.Tab) {
        const combobox = document.getElementById(this.id + 'Button') as HTMLElement;
        if (combobox) {
          combobox.focus();
        }
      }
    } else if (event.key === KeyboardEventKey.Escape) {
      this._selectedItem = this.originalSelectedItem;
      this.collapse();
    }
  }

  expand() {
    const list = document.getElementById(this.id + 'List');
    if (list) {
      if (!list.classList.contains('show')) {
        list.classList.add('show');
        let text = this.selectedText;
        list.querySelectorAll('.dropdown-Row').forEach((row) => {
          if (row.textContent.includes(text)) {
            const choice = row as HTMLElement;
            if (choice) {
              this.skipBlur = true;
              choice.focus();
            }
          }
        });
      }
    }
  }

  collapse() {
    const list = document.getElementById(this.id + 'List');
    if (list?.classList.contains('show')) {
      list.classList.remove('show');
    }
  }

  onBlurEditableText(e: FocusEvent) {
    if (this.skipBlur) {
      this.skipBlur = false;
      return;
    }

    this.collapse();
  }

  onFocusEditableText(e: FocusEvent) {
    if (this.disabled) {
      return;
    }

    this.focused = true;
  }

  private focusFirstChoice() {
    const list = document.getElementById(this.id + 'List');
    if (list) {
      const listItem = list.firstElementChild;
      if (listItem) {
        const choice = listItem.firstElementChild as HTMLElement;
        if (choice) {
          choice.focus();
        }
      }
    }
  }

  onFocusOut(event: FocusEvent) {
    this.validateSelectedValue();
    if (this.selectedItem !== undefined) {
      this.dropDownErrorCode = undefined;
      this.dropDownErrorArgs = undefined;
    }
    // if ((!event || !event.relatedTarget || !document.getElementById(this.id).contains(event.relatedTarget as HTMLElement))) {
    if (!this.skipBlur) {
      this.focused = false;
      this.focusout.emit();
    }
  }

  onItemFocus(event: FocusEvent) {
    event.stopPropagation();
    event.preventDefault();
    this.skipBlur = false;
  }

  onItemBlur(event: FocusEvent) {
    this.validateSelectedValue();
    if (this.selectedItem !== undefined) {
      this.dropDownErrorCode = undefined;
      this.dropDownErrorArgs = undefined;
    }

    if (!this.skipBlur && this.focused) {
      this.collapse();
      this.focused = false;
    }

    this.skipBlur = false;
  }

  onFocus(event: FocusEvent) {
    if (this.skipBlur) {
      this.focused = false;
      this.skipBlur = false;
      return;
    }

    this.focused = true;

    event.stopPropagation();
    event.preventDefault();

    this.focus.emit();
  }

  validateSelectedValue() {
    if (this.OnValidateSelectedValue) {
      this.OnValidateSelectedValue.emit(this);
    }
  }

  private findSelected(value: any) {
    // Doesn't handle undefined/unfound value
    if (value && this.items && this.items.length > 0) {
      const key = this.keyPath ? value[this.keyPath] : value;

      const selectedItem = this.items.find((i) => i.key === key);

      if (selectedItem) {
        this._selectedItem = selectedItem;
      }
    }
  }

  private findSelectedValue(value: any) {
    if (value && this.items && this.items.length > 0) {
      this.assignSelectedItem(value);
    } else {
      this._selectedItem = undefined;
    }
  }

  private assignSelectedItem(value: any) {
    if (value.indexOf(this.hierarchySeparatorChar) !== -1) {
      const selected = value.split(this.hierarchySeparatorChar);
      this._selectedItem = this.items.find((x) => x.key === selected[0]);
      const childList: any[] = [];
      this.items.forEach((item) => {
        if (item.childList && item.childList.length > 0) {
          childList.push(...item.childList);
        }
      });
      this._childSelectedItem = childList.find((x) => x.key === value);
    } else {
      this._selectedItem = this.items.find((x) => x.key === value);
    }
  }
}
