import { Component, Input, ContentChild, TemplateRef, EventEmitter, Output, SimpleChanges, } from '@angular/core';
import { BsBaseItem, BaseDropdown, DropdownItem } from '../BaseDropdown';
import { Key } from '@grapecity/wijmo';
import { TranslocoService } from '@ngneat/transloco';

// TODO: Rename as view-manager component and move it to twine-estimate
@Component({
  selector: 'hcworkspace-bscomponent-combobox',
  templateUrl: './bscomponent-combobox.component.html',
  styleUrls: ['./bscomponent-combobox.component.scss', '../BaseDropdown.css', '../BsComboBoxComponent.css']
})
export class BscomponentComboboxComponent extends BaseDropdown {
  // Need true for valid itemTemplate
  @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;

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

  // TODO: Plug in view manager logic to hide items
  // TODO: Add Save and Save As
  moreMenuItems: DropdownItem[] = [
    new DropdownItem('Save'), new DropdownItem('Save As'), 
    new DropdownItem('Set As Default View'), new DropdownItem('Change View Name'), 
    new DropdownItem('Duplicate View'), new DropdownItem('Delete View')
  ];

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() OnFocusOutEvent = new EventEmitter();
  @Output() OnValidateSelectedValue = new EventEmitter<any>();

  get selectedItem() {
    return this._selectedItem;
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

  @Input() edited: boolean = false;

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

  constructor(private translation: TranslocoService) {
    super();
  }

  ngOnInit() {
    this.iconClass = 'combo-icon';
    // May not needed for view-manager
    this.useTemplate = this.itemTemplate != undefined;
    //DW: TEST
    //this.hasError = !this.selectedItem
  }

  takeoffItem: any;
  viewSections: ViewSection[] = [];

  myTl(key: string): string {
    return this.translation.translate('estimates.views.' + key);
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    //console.log("VM.ngOnChanges", changes);
    if (changes.itemsSource && changes.itemsSource.currentValue) {
      this.items = BsBaseItem.sourceToItems(
        this.itemsSource,
        (text: string) => new BsBaseItem(text),
        this.textPath,
        this.keyPath
      );

      let section = new ViewSection();
      section.viewType = "TrimbleSupplied";
      section.title = this.myTl('twineViews');
      this.viewSections.push(section);

      let start = 0;
      // 1st must be Takeoff
      this.takeoffItem = this.items[start];
      start++;
      
      let temp = this.itemsSource.filter(ev => ev.viewId.startsWith('TrimbleSupplied'));
      for (let i = 1; i < temp.length; i++) {
        section.items.push(this.items[i]);
        start++;
      }
      
      temp = this.itemsSource.filter(ev => ev.viewId.startsWith('User'));
      if (temp.length) {
        section = new ViewSection();
        section.viewType = "User";
        section.title = this.myTl('userDefinedViews');

        this.viewSections.push(section);
        temp.forEach(() => {
          section.items.push(this.items[start]);
          start++;
        });
      }
    }

    if (this._selectedSourceItem) {
      this.findSelected(this._selectedSourceItem);
    } else if (this._selectedValue) {
      this.findSelectedValue(this._selectedValue);
    }
  }

  // TODO: Add/rename/delete user view

  itemClicked(item: BsBaseItem) {
    this._selectedItem = item;

    if (this.onItem) {
      this.onItem.next(item.key);
    }

    let button = document.getElementById(this.id + 'Button')

    if (button) {
      button.focus();
    }

    if (item.text != undefined) {
      this.dropDownErrorCode = undefined;
      this.dropDownErrorArgs = undefined;
    }
  }

  onClick() {
  }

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

  onTabSelectItem(event: KeyboardEvent, item: BsBaseItem) {
    if(this.visibleItems.indexOf(item)==0 && event.keyCode=== Key.Up){
      let innerElement= document.getElementById('system-views');
        if(innerElement) { innerElement.focus();}
    }
    else{
    super.onKeyUp(event, item);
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

  toggleExpandView(section: ViewSection) {
    event.stopPropagation();
    section.isExpanded = !section.isExpanded;
  }

  onKeypressExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }
  
  private findSelected(value: any) {
    // Doesn't handle undefined/unfound value
    if (value && this.items && this.items.length > 0) {
      let key = this.keyPath ? value[this.keyPath] : value;

      let selectedItem = this.items.find(i => i.key == key)

      if (selectedItem) {
        this._selectedItem = { ...selectedItem };
      }
    }
    //console.log(`found selected: ${this._selectedItem.text}`);
  }

  private findSelectedValue(value: any) {
    if (value && this.items && this.items.length > 0) {
      let selectedItem = this.items.find(i => i.key == value) || undefined;

      if (selectedItem) {
        this._selectedItem = { ...selectedItem };
      }
    }
  }

  restrictDropDownClose(event) {
    event.stopPropagation();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.keyCode === Key.Down) {
      if(!this.viewSections.any(vs => vs.isExpanded)){
        let innerElement= document.getElementById('TrimbleSupplied-view');
        if(innerElement) { innerElement.focus(); }
      }
    }
  }
  
  onClickMcv() {
    const ul = document.getElementById('mcv-moreList');
    if (!ul.classList.contains('show')) {
      this.moreMenuItems[0].visible = this.moreMenuItems[1].visible = this.edited;
      this.moreMenuItems[3].visible = this.moreMenuItems[5].visible = !this._selectedItem.key.startsWith("TrimbleSupplied");
      ul.classList.add('show');
    } else {
      ul.classList.remove('show');
    }
    /*const item = new BsBaseItem('User2');
    item.key = 'User.User2';
    this.items.push(item);
    this.viewSections[1].items.push(item);*/
  }

  private  _selectedSourceItem: any;
  private _selectedItem: BsBaseItem;
  private _selectedValue: string;
}

class ViewSection {
  viewType: string;
  title: string;
  items: any[] = [];
  isExpanded = false;
}