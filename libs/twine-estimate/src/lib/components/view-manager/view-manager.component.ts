import { Component, Input, ContentChild, TemplateRef, EventEmitter, Output, SimpleChanges, } from '@angular/core';
import { BsBaseItem, BaseDropdown, DropdownItem } from '../../../../../twine-libraries/src/lib/common/BaseDropdown';
import { Key } from '@grapecity/wijmo';
import { TranslocoService } from '@ngneat/transloco';
import { MoreKeys } from '../../../../../twine-libraries/src/lib/common/MoreMenuComponent';
import { ViewInfoKeys, ViewInfoType } from "../estimate/spreadsheet/view/ViewInfo";
import { EstimateView } from "../../models/estimate-model";
import * as $ from 'jquery';

@Component({
  selector: 'view-manager',
  templateUrl: './view-manager.component.html',
  styleUrls: [
    './view-manager.component.scss', 
    '../../../../../twine-libraries/src/lib/common/BaseDropdown.css', 
    '../../../../../twine-libraries/src/lib/common/BsComboBoxComponent.css'
  ]
})
export class ViewManagerComponent extends BaseDropdown {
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

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() onValidateSelectedValue = new EventEmitter<any>();

  moreMenuItems: DropdownItem[] = [];
  @Output() menuClicked = new EventEmitter<string>();

  // Result for view managed (dupilcate/delete/etc from EC)
  @Input() set viewManaged(value: [string, EstimateView]) {
    if (value) {
      this.onViewManaged(value);
    }
  }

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

    let menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Save));
    menuItem.key = ViewInfoKeys.Save;
    this.moreMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.SaveAs));
    menuItem.key = ViewInfoKeys.SaveAs;
    this.moreMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Default));
    menuItem.key = ViewInfoKeys.Default;
    this.moreMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Rename));
    menuItem.key = ViewInfoKeys.Rename;
    this.moreMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(MoreKeys.Duplicate));
    menuItem.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(MoreKeys.Delete));
    menuItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(menuItem);
  }

  takeoffItem: any;
  viewSections: ViewSection[] = [];

  myTl(key: string): string {
    return this.translation.translate('estimates.viewManager.' + key);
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

      // Reset (in case language switched)
      this.viewSections.clear();

      let section = new ViewSection();
      section.viewType = ViewInfoType.TrimbleSupplied;
      section.title = this.myTl('twineViews');
      this.viewSections.push(section);

      let start = 0;
      // 1st must be Takeoff
      this.takeoffItem = this.items[start];
      start++;
      
      let temp = this.itemsSource.filter(ev => ev.viewId.startsWith(ViewInfoType.TrimbleSupplied));
      for (let i = 1; i < temp.length; i++) {
        section.items.push(this.items[i]);
        start++;
      }
      
      temp = this.itemsSource.filter(ev => ev.viewId.startsWith(ViewInfoType.User));
      if (temp.length) {
        section = this.findCreateUserViewSection();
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

  private findCreateUserViewSection(): ViewSection {
    let section = this.viewSections.find(s => s.viewType === "User");
    if (!section) {
      section = new ViewSection();
      section.viewType = ViewInfoType.User;
      section.title = this.myTl('userDefinedViews');
      this.viewSections.push(section);
    }
    return section;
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

  onKeyDown(event: KeyboardEvent) {
    if (event.keyCode === Key.Down) {
      if(!this.viewSections.any(vs => vs.isExpanded)){
        let innerElement= document.getElementById(ViewInfoType.TrimbleSupplied + '-view');
        if(innerElement) { innerElement.focus(); }
      }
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
    if (this.onValidateSelectedValue) {
      this.onValidateSelectedValue.emit(this);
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

  // Manage current view
  private findMenu(key: string): DropdownItem {
    return this.moreMenuItems.mustFind(m => m.key === key);
  }
  
  onClickMcv() {
    const ul = document.getElementById('mcv-moreList');
    if (!ul.classList.contains('show')) {
      this.findMenu(ViewInfoKeys.Save).visible = this.findMenu(ViewInfoKeys.SaveAs).visible = this.edited;
      this.findMenu(ViewInfoKeys.Rename).visible = this.findMenu(MoreKeys.Delete).visible = !this._selectedItem.key.startsWith(ViewInfoType.TrimbleSupplied);
      ul.classList.add('show');
    } else {
      ul.classList.remove('show');
    }
  }
  toggleSubMenu(e: MouseEvent) {
    $('#subMenu').toggle();
    e.stopPropagation();
    e.preventDefault();
  }

  moreClicked(key: string) {
    this.menuClicked.emit(key);
  }

  private onViewManaged(value: [string, EstimateView]) {
    let item: BsBaseItem;

    // All User for now
    switch (value[0]) {
      case MoreKeys.Duplicate:
        item = new BsBaseItem(value[1].viewName);
        item.key = value[1].viewId;

        const section = this.findCreateUserViewSection();
        section.items.push(item);
        break;
      case MoreKeys.Delete:
        if (this.viewSections.length > 1) {
          const section = this.viewSections[1];
          item = section.items.firstOrDefault(it => it.key === value[1].viewId);
          if (item) {
            section.items.remove(item);
          }
        }
        break;
      case ViewInfoKeys.Rename:
        // TODO: Need arg for old/new name
        break;
    }
  }

  private _selectedSourceItem: any;
  private _selectedItem: BsBaseItem;
  private _selectedValue: string;
}

class ViewSection {
  viewType: ViewInfoType;
  title: string;
  items: any[] = [];
  isExpanded = false;
}