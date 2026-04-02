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
  AfterContentChecked
} from '@angular/core';
import { BaseDropdown, BsBaseItem, HierarchicalItem } from '../bs-dropdown/base-dropdown/base-dropdown';
import { KeyboardEventKey } from '../common/keyboard';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';

// Declarative combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
// See comment in filter-combobox-component.html for limitation. Would be great if we can solve it!
@Component({
  selector: 'bs-combo-box',
  templateUrl: './bs-combobox.component.html',
  styleUrls: ['./../bs-dropdown/base-dropdown/base-dropdown.css', './bs-combobox.component.css'],
  imports: [NgClass, NgTemplateOutlet, TextInputErrorComponent]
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
  @Input() hierarchySeparatorChar: string = "@"; // @ works fine as a separator for GUIDS but could be a problem with other keys 
  
  @Input() editable = false;
  @Input("text") set set_text(value: string) {
    this.editText = value;
  }

  editText = "";
  @Output() editTextChanged = new EventEmitter<string>();
  @Output() enterKeyPressed = new EventEmitter();
  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() OnValidateSelectedValue = new EventEmitter<any>();
  private skipBlur = false;
  public _selectedSourceItem: any;  // Why this in addition to _selectedItem???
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
    const selected = this._selectedItem?.text + (this._childSelectedItem ? ' (' + this._childSelectedItem?.text + ')' : '');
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
    //console.log("BsComboBoxComponent borderBottom called");    
    if (this.hasError) 
        return '2px solid #E72B2D';
    else if (this.focused) 
        return '2px solid #009AD9';
    else if (!this.isCssNoBorder) 
        return '1px solid #EAEAEF';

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
    if (this.disabled) return '#9D9DA6';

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
      }
      else {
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

  inputKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.ArrowDown:
        // Fix MEPTW-2147
        // In the future, look at SimpleTextInputWithAutoSuggestOptionsComponent and see if we can simplify or combine combos
        if (!this.editable)
        {
          setTimeout(() => {
            this.skipBlur = true;
            this.focusFirstChoice();
          }, 1);
        }
        break;
    }
  }

  inputKeyUp(event: KeyboardEvent) {
    let cancel = false;
    const input = event.target as HTMLInputElement;
    let focusfirst = false;

    switch (event.key) {
      case KeyboardEventKey.Tab:
      case KeyboardEventKey.Shift:
        return;

      case KeyboardEventKey.ArrowUp:
        // Fix MEPTW-2147
        if (!this.editable)
          this.collapse();
        return;

      case KeyboardEventKey.ArrowDown:
        if (!this.editable)
        {
          cancel = true;
          focusfirst = true;
        } else {
          const suggestion = document.getElementById(this.id + "Suggestion" + "0");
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

    if (!this.editable)
      this.expand();

    if (focusfirst) {
      setTimeout(() => {
        this.skipBlur = true;
        this.focusFirstChoice();
      }, 1);
    }
  }

  itemClicked(item: any, event: MouseEvent) {
    if(this.usedByFlexGrid && event) {
       event.stopPropagation();
    }
    let selectedItem = this.items.find(x => x.key === item.key);

    if (selectedItem) {
      this._selectedItem = selectedItem;
      this._childSelectedItem = undefined;
    }
    else {
      selectedItem = this.items.find(x => x.childList?.indexOf(item) > -1);

      if (selectedItem) {
        this._selectedItem = selectedItem;
        this._childSelectedItem = item;
      }
      else {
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
      //remove focus from the dropdown list by setting focus to the combobox
      combobox.focus();
      //then can collapse the list
      this.collapse();
      // realy should put the focus on the text
      const textInput = document.getElementById(this.id + "TextInput") as HTMLInputElement;
      if (textInput && ! textInput.disabled)
        textInput.focus();
    }
  }

  itemBlur() {
    if (!this.editable)
      this.collapse();
  }

  onClickEditableText(event: MouseEvent) {
    this.focused = true;
    if ( ! this.editable)
      this.expand();
    setTimeout(() => {
      const input = document.getElementById(this.id + "TextInput");
      if (input) {
        input.focus();
      }
    }, 1);
  }

  onClickRightIcon(event: MouseEvent) {
    if (this.disabled) {
      return;
    }

    this.focused = true;

    this.toggleExpandCollapse();

    if (this.editable) {
      setTimeout(() => {
        const input = document.getElementById(this.id + "TextInput");
        if (input) {
          input.focus();
        }
      }, 1);
    }
  }

  toggleExpandCollapse() {
    const list = document.getElementById(this.id + "List");
    if (list) {
      if (!list.classList.contains('show')) {
        setTimeout(() => {
          list.classList.add('show');
          let text = this.selectedText;
          list.querySelectorAll('.dropdown-Row').forEach(row => {
            if (row.textContent.includes(text)) {
              const choice = row.firstElementChild as HTMLElement;
              if (choice) {
                this.skipBlur = true;
                choice.focus();
              }
            }
          });
        }, 1);
      }
      else {
        setTimeout(() => {
          list.classList.remove('show');
        }, 1);
      }
    }
  }

  onKeyDownItem(event: KeyboardEvent, item: any) {
    if (event.key === KeyboardEventKey.ArrowDown) {
        let index = this.visibleItems.findIndex((suggestion) => suggestion.text === item.text);
        if (index < this.visibleItems.length - 1) {
            //move down
            ++index;
            const suggestion = document.getElementById(this.id + "Suggestion" + index);
            if (suggestion) {
                suggestion.focus();
                this._selectedItem = this.visibleItems[index];
            }
        }
    }
    else if (event.key === KeyboardEventKey.ArrowUp) {
        let index = this.visibleItems.findIndex((suggestion) => suggestion.text === item.text);
        if (index > 0) {
            //move up
            --index;
            const suggestion = document.getElementById(this.id + "Suggestion" + index);
            if (suggestion) {
                suggestion.focus();
                this._selectedItem = this.visibleItems[index];
            }
        }
    }
    else if (event.key === KeyboardEventKey.Tab) {
      if (this.onItem) {
        this.onItem.next(item.key);
      }
    }
    else if (event.key === KeyboardEventKey.Escape) {
      this._selectedItem = this.originalSelectedItem;
    }
  }

  expand() {
    setTimeout(() => {
      const list = document.getElementById(this.id + "List");
      if (list) {
        if (!list.classList.contains('show')) {
          setTimeout(() => {
            list.classList.add('show');
            let text = this.selectedText;
            list.querySelectorAll('.dropdown-Row').forEach(row => {
              if (row.textContent.includes(text)) {
                const choice = row.firstElementChild as HTMLElement;
                if (choice) {
                  this.skipBlur = true;
                  choice.focus();
                }
              }
            });
          }, 1);
        }
      }
    }, 1);
  }

  collapse() {
    //have to use timeout or it breaks the selection mechanism
    setTimeout(() => {
      const list = document.getElementById(this.id + "List");
      if (list && !list.contains(document.activeElement)) {
        if (list.classList.contains('show')) {
          list.classList.remove('show');
        }
      }
    }, 1);
  }

  onBlurEditableText(e: FocusEvent) {
    if (this.skipBlur) {
      //console.log("skipping collapse");
      this.skipBlur = false;
      return;
    }

    //console.log("collapsing due to blur");
    // Fix MEPTW-2147
    if (!this.editable)
      this.collapse();
  }

  onFocusEditableText(e: FocusEvent) {
    this.focused = true;
  }

  private focusFirstChoice() {
    const list = document.getElementById(this.id + "List");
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

  onKeyUpChoice(event: KeyboardEvent, item: BsBaseItem) {
    super.onKeyUp(event, item);
  }

  onFocusOut(event: FocusEvent) {
    this.validateSelectedValue();
    if (this.selectedItem !== undefined) {
      this.dropDownErrorCode = undefined;
      this.dropDownErrorArgs = undefined;
    }
    if ((!event || !event.relatedTarget || !document.getElementById(this.id).contains(event.relatedTarget as HTMLElement))) {
      this.focused = false;
      this.focusout.emit();
    } else {
      this.focused = true;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  onFocus(event: FocusEvent) {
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

      const selectedItem = this.items.find(i => i.key === key);

      if (selectedItem) {
        this._selectedItem = { ...selectedItem };
      }
    }
    //console.log(`found selected: ${this._selectedItem.text}`);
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
      this._selectedItem = this.items.find(x => x.key === selected[0]);
      const childList: any[] = [];
      this.items.forEach(item => { 
        if (item.childList && item.childList.length > 0) { 
          childList.push(...item.childList); 
        } });
      this._childSelectedItem = childList.find(x => x.key === value);
    }
    else {
      this._selectedItem = this.items.find(x => x.key === value);
    }
  }

}
