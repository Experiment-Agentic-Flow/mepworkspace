// TODO: disabled style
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
import { BaseDropdown, BsBaseItem, HierarchicalItem } from './BaseDropdown';

// Declarative combo box based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Note: Callers must set icon since BaseDropdown no longer does it
// See comment in filter-combobox-component.html for limitation. Would be great if we can solve it!
@Component({
  selector: 'bs-hierarchical-combo-box',
  templateUrl: './BsHierarchicalComboBoxComponent.html',
  styleUrls: ['./BaseDropdown.css', './BsHierarchicalComboBoxComponent.css']
})
export class BsHierarchicalComboBoxComponent extends BaseDropdown {
  // Need true for valid itemTemplate
  @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;
  @ViewChild('hierarchicalButton', { static: false }) hierarchicalButton: ElementRef;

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
  @Input() isHierarchyAvailable: boolean = false;
  @Input() hierarchy: string;

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() OnFocusOutEvent = new EventEmitter();
  @Output() OnValidateSelectedValue = new EventEmitter<any>();

  get selectedItem() {
    return this._selectedItem;
  }
  get childSelectedItem() {
    return this._childSelectedItem;
  }

  get selectedText() {
    let selected = this._selectedItem.text + (this._childSelectedItem ? ' (' + this._childSelectedItem.text + ')' : '');
    return selected;
  }
  @Input() set selectedItem(value: any) {
    this._selectedSourceItem = value;
    this.findSelected(this._selectedSourceItem);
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

  constructor(private changeDetectionRef: ChangeDetectorRef) {
    super();
  }

  ngOnInit() {
    this.iconClass = 'combo-icon';
    this.useTemplate = this.itemTemplate != undefined;
    //DW: TEST
    //this.hasError = !this.selectedItem
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    //console.log("ngOnChanges", changes);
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

  itemClicked(item: any, event) {
    let selectedItem = this.items.find(x => x.key === item.key);

    if (selectedItem) {
      if(selectedItem.disabled) return;
      this._selectedItem = selectedItem;
      this._childSelectedItem = undefined;
    }
    else {
      let hierarchicalElementList = this.items.filter(x => x.childList != undefined && x.childList.length > 0);
      selectedItem = hierarchicalElementList.find(x => x.childList.indexOf(item) > -1);

      if(selectedItem.childList.find(i=>i.disabled && i==item)) return;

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
      this.onItem.next(item);
    }
  }

  /*
    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.focused)) {
            this.cssBorderBottom = this.borderBottom;
        } else {
            this.cssBorderBottom = 'white';
        }
    }
    get getBorderBottom(): string {
        return this.cssBorderBottom;
    }
    */


  onKeyUp(event: KeyboardEvent) {
    if (event.keyCode === Key.Tab || event.keyCode === Key.Up || event.keyCode === Key.Down) {
      // This will flicker the blue line. Still need the line?
      this.focused = true;
      if (this.focused) {
        let element = document.getElementById(this.id);

        if (element) { element.focus(); }
      }
      return;
    }
  }

  onTabSelectItem(event: KeyboardEvent,index: number, item: BsBaseItem) {
    if (event.keyCode === Key.Space) {
    this.expandHierarchy(index,item);
    }
  }

  onFocusOut() {
    this.validateSelectedValue();
    if (this.selectedItem != undefined) {
      this.dropDownErrorCode = undefined;
      this.dropDownErrorArgs = undefined;
    }
    if ((!event || !(event as FocusEvent).relatedTarget || !document.getElementById(this.id).contains((event as FocusEvent).relatedTarget as HTMLElement))) {
      this.focused = false;
      this.focusout.emit();
      if (this.OnFocusOutEvent) {
        this.OnFocusOutEvent.emit();
      }
    } else {
      this.focused = true;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  onFocus() {
    this.focused = true;
    this.focus.emit();
  }

  validateSelectedValue() {
    if (this.OnValidateSelectedValue) {
      this.OnValidateSelectedValue.emit(this);
    }
  }

  expandHierarchy(id, item) {
    if (item.childList != undefined && item.childList.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      this.isExpanded[id] = !this.isExpanded[id];
    }
    else {
      this.itemClicked(item, event);
    }
  }

  private findSelected(value: any) {
    // Doesn't handle undefined/unfound value
    if (value && this.items && this.items.length > 0) {
      let key = this.keyPath ? value[this.keyPath] : value;

      let selectedItem = this.items.find(i => i.key == key);

      if (selectedItem) {
        this._selectedItem = { ...selectedItem };
      }
    }
    //console.log(`found selected: ${this._selectedItem.text}`);
  }

  private findSelectedValue(value: any) {
    if (value && this.items && this.items.length > 0) {
      this.assignSelectedItem(value);
    }
  }

  private assignSelectedItem(value: any) {
    if (value.indexOf('@') != -1) {
      let selected = value.split('@');
      this._selectedItem = this.items.find(x => x.key === selected[0]);
      let childList: any[] = [];
      this.items.forEach(item => { if (item.childList && item.childList.length > 0) { childList.push(...item.childList); } });
      this._childSelectedItem = childList.find(x => x.key === value);
    }
    else {
      this._selectedItem = this.items.find(x => x.key === value);;
    }
  }

  public _selectedSourceItem: any;
  public _selectedItem: any;
  public _selectedValue: string;
  public _childSelectedItem: any;
  public isExpanded: boolean[] = [];
}
