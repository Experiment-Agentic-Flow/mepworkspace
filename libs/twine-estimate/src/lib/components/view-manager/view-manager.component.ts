import { Component, Input, EventEmitter, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { BsBaseItem, BaseDropdown, DropdownItem, SearchComponent } from '@hcworkspace/twine-libraries';
import { MoreKeys } from '@hcworkspace/twine-libraries';
import { ViewInfoKeys, ViewInfoType, ViewInfo, ViewOperationData } from '../estimate/spreadsheet/view/ViewInfo';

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
  consts = { name: { maxLength: ViewInfo.constraints.name.maxLength } };
  @ViewChild('search', { static: false }) search: SearchComponent;

  // Optional
  @Input() placeholder: string;

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();

  subMenuItems: DropdownItem[] = [];
  get visibleSubItems() {
    return this.subMenuItems.filter(i => i.visible);
  }
  @Output() onSubItem = new EventEmitter<string>();
  @Output() promptSave = new EventEmitter<string>();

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

  @Input() defaultViewId: string;

  // Result for view managed (dupilcate/delete/etc from EC)
  @Input() set viewManaged(value: ViewOperationData) {
    if (value) {
      this.onViewManaged(value);
    }
  }

  private _edited: boolean = false;
  get edited() {
    return this._edited;
  }
  @Input() set edited(value: boolean) {
    this._edited = value;
    this.updateVisibleSubItems();
  }

  // Copied from combo-box
  focused = false;

  // May follow simple-text-input's
  get borderBottom() {
    return this.focused ? '2px solid #009AD9' : 'none';
  }

  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService) {
    super();

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.initSubMenuItems();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.initSubMenuItems();
      });
  }

  ngOnInit() {
    this.initSubMenuItems();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  private initSubMenuItems() {
    this.subMenuItems.clear();

    let menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Save));
    menuItem.key = ViewInfoKeys.Save;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.SaveAs));
    menuItem.key = ViewInfoKeys.SaveAs;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Default));
    menuItem.key = ViewInfoKeys.Default;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(ViewInfoKeys.Rename));
    menuItem.key = ViewInfoKeys.Rename;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(MoreKeys.Duplicate));
    menuItem.key = MoreKeys.Duplicate;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.myTl(MoreKeys.Delete));
    menuItem.key = MoreKeys.Delete;
    this.subMenuItems.push(menuItem);

    this.updateVisibleSubItems();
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
      this.items = [];

      if (this.itemsSource.length > 0) {
        let first = this.itemsSource[0];
        if (!this.textPath || !this.keyPath) throw 'textPath and keyPath are required';
        if (!first.hasOwnProperty(this.textPath) || !first.hasOwnProperty(this.keyPath))
          throw `Properties ${this.textPath} and ${this.keyPath} not found`;

        this.itemsSource.forEach((src: ViewInfo) => {
          let item = new ViewItem(src.name);
          item.key = src.id;
          item.type = src.type;
          this.items.push(item);
        });
      }

      // Reset (in case language switched)
      this.viewSections.clear();

      let section = new ViewSection();
      section.viewType = ViewInfoType.TrimbleSupplied;
      section.title = this.myTl('twineViews');
      this.viewSections.push(section);

      let itTakeoff = this.items.firstOrDefault(it => it.key === ViewInfoKeys.Takeoff);
      if (itTakeoff) {
        this.takeoffItem = itTakeoff;
      }

      this.items
        .filter(it => it.type === ViewInfoType.TrimbleSupplied && it.key !== ViewInfoKeys.Takeoff)
        .forEach(it => section.items.push(it));

      const temp = this.items.filter(it => it.type === ViewInfoType.User);
      if (temp.length) {
        section = this.findCreateUserViewSection();
        temp.forEach(it => {
          section.items.push(it);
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
    let section = this.viewSections.find(s => s.viewType === ViewInfoType.User);
    if (!section) {
      section = new ViewSection();
      section.viewType = ViewInfoType.User;
      section.title = this.myTl('userDefinedViews');
      this.viewSections.push(section);
    }
    return section;
  }

  itemClicked(item: BsBaseItem) {
    if (this.edited) {
      this.promptSave.emit(item.key);
    } else {
      this._selectedItem = item;
      this.onItem.next(item.key);
    }
    let elem = document.getElementById(this.id + 'Button');
    if (elem) elem.focus();
  }

  onKeyUpItem(event: KeyboardEvent, item: BsBaseItem) {
    if (event.keyCode == Key.Space) {
      this.itemClicked(item);
      $(`#${this.id}List`).dropdown('toggle');
    }
    if (event.keyCode === Key.Up) {
      if (document.activeElement.id === 'takeoff-list') {
        document.getElementById('search-input').focus();
      }
    }
  }

  onFocusOut(event: FocusEvent) {
    if (
      !event ||
      event.relatedTarget === null ||
      !document.getElementById(this.id).contains(event.relatedTarget as HTMLElement)
    ) {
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
    // Reset
    this.viewSections.forEach(vs => (vs.isExpanded = false));
    if (this.showingSubMenu) {
      this.doToggleSubMenu();
      this.showingSubMenu = false;
    }

    this.focused = true;
    this.focus.emit();
  }

  toggleExpandView(section: ViewSection, event?: MouseEvent) {
    if (event) {
      event.stopPropagation();
    }
    const expanded = this.viewSections.firstOrDefault(vs => vs.isExpanded && vs !== section);
    if (expanded) {
      expanded.isExpanded = false;
    }
    section.isExpanded = !section.isExpanded;
  }

  private findSelected(value: any) {
    // Doesn't handle undefined/unfound value
    if (value && this.items && this.items.length > 0) {
      let key = this.keyPath ? value[this.keyPath] : value;

      let selectedItem = this.items.find(i => i.key == key);

      if (selectedItem) {
        // Why not =???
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
        this.updateVisibleSubItems();
      }
    }
  }

  restrictDropDownClose(event: MouseEvent) {
    event.stopPropagation();
  }

  // Manage current view
  private findsubMenu(key: string): DropdownItem {
    return this.subMenuItems.mustFind(m => m.key === key);
  }

  private updateVisibleSubItems() {
    if (this.subMenuItems.length > 0) {
      // TODO: In future, logic to show sub-items based on user's role, estimate's project and project permissions
      this.findsubMenu(ViewInfoKeys.Save).visible =
        this.edited && this._selectedItem && this._selectedItem['type'] !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(ViewInfoKeys.SaveAs).visible = this.edited && this._selectedItem !== undefined;
      this.findsubMenu(ViewInfoKeys.Rename).visible =
        !this.edited && this._selectedItem && this._selectedItem['type'] !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(MoreKeys.Delete).visible =
        this._selectedItem && this._selectedItem['type'] !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(MoreKeys.Duplicate).visible = !this.edited;
    }
  }

  private showingSubMenu = false;

  toggleSubMenu(e?: MouseEvent) {
    this.doToggleSubMenu();
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    this.showingSubMenu = !this.showingSubMenu;
  }

  private doToggleSubMenu() {
    $('#subMenu').toggle();
  }

  /* Required to close sub-menu when clicking its button then main
  toggleButtonFocusOut(event: FocusEvent) {
    if (this.showingSubMenu && !(event.relatedTarget && (event.relatedTarget as HTMLElement).id.startsWith("subMenuItem"))) {
      $('#subMenu').toggle();
      this.showingSubMenu = false;
    }
  }*/

  shouldDisable(subItem: DropdownItem): boolean {
    return subItem.key === 'default' && this.defaultViewId === this._selectedValue;
  }

  subMenuClicked(key: string) {
    this.doToggleSubMenu();
    this.showingSubMenu = false;
    // Also close main menu
    $(`#${this.id}List`).dropdown('toggle');
    this.onSubItem.emit(key);
  }

  private onViewManaged(data: ViewOperationData) {
    let item: BsBaseItem;

    // All User for now
    switch (data.operation) {
      case MoreKeys.Duplicate:
      case ViewInfoKeys.SaveAs:
        item = this.items.firstOrDefault(it => it.key === data.clone.id);
        if (!this.items.any(it => it.key === data.clone.id)) {
          item = new BsBaseItem(data.clone.name);
          item.key = data.clone.id;

          const section = this.findCreateUserViewSection();
          section.items.push(item);
          this.items.push(item);
        }
        item.text = data.clone.name;
        break;
      case MoreKeys.Delete:
        if (this.viewSections.length > 1) {
          const section = this.viewSections[1];
          item = section.items.firstOrDefault(it => it.key === data.view.id);
          if (item) {
            section.items.remove(item);
            this.items.remove(item);
          }
        }
        break;
      case ViewInfoKeys.Rename:
        if (this.viewSections.length > 1) {
          const section = this.viewSections[1];
          item = section.items.mustFind(it => it.key === data.view.id);
          //item.key = data.view.id;
          item.text = data.view.name;
          // TODO: Change?
          this._selectedItem = { ...item };
        }
        break;
    }
  }

  // Search
  searchStyle: { [key: string]: string } = {
    height: '100%',
    padding: '0  1.0em'
  };

  isSearching = false;

  onSearching(input: string) {
    this.isSearching = true;
    const lo = input.toLocaleLowerCase();
    if (this.items) {
      this.items.forEach(it => (it.visible = it.text.toLocaleLowerCase().indexOf(lo) != -1));
    }
  }

  onSearchCleared() {
    this.isSearching = false;
    if (this.items) {
      this.items.forEach(it => (it.visible = true));
    }
  }

  toggleMenu() {
    this.search.input = '';
  }

  onKeyDownSearch(event: KeyboardEvent) {
    if (document.activeElement.id === 'search-input' || document.activeElement.localName === 'search') {
      if (event.keyCode === Key.Up) {
        document.getElementById('manage-view').focus();
      } else if (event.keyCode === Key.Down) {
        if (this.isSearching) {
          let elem = document.querySelector('#search-result a:first-of-type') as HTMLElement;
          if (elem) elem.focus();
        } else {
          document.getElementById('takeoff-list').focus();
        }
      }
    }
  }

  onKeyDownManageView(event: KeyboardEvent) {
    if (document.activeElement.id === 'manage-view') {
      if (event.keyCode === Key.Down) {
        document.getElementById('search-input').focus();
      }
    }
  }

  //keyboard navigation for manage view submenu
  onKeyDownSubMenu(event: KeyboardEvent) {
    //the dropdown collpases on clicking down/up arrow on submenu items which is the default behaviour of bootstrap dropdown. so added below line to stop propagation.
    event.stopImmediatePropagation();
    if (event.keyCode === Key.Down || event.keyCode === Key.Up) {
      let dropdown= document.getElementById('subMenu');
      let dropdownListElements = document.getElementsByClassName('dropdown-item useEllipses centerVertical');
      if (dropdownListElements && dropdown.children.length > 0) {
        for (let i = 0; i < dropdown.children.length; i++) {
          let dropdownElement = dropdownListElements[i] as HTMLElement;
          if (dropdownElement.id == document.activeElement.id) {
            if (document.activeElement.id === dropdownListElements[0].id && event.keyCode === Key.Up) {
              document.getElementById('manage-view').focus();
            } else {
              if (i < dropdown.children.length) {
                let index = event.keyCode === Key.Down ? i + 1 : i - 1;
                let element = dropdownListElements[index] as HTMLElement;
                if (element && !element.className.includes('disabled') && index >= 0 && index < dropdown.children.length) {
                  element.focus();
                  return;
                } else {
                  if ((index == 0 || index == 1) && event.keyCode === Key.Up) {
                    document.getElementById('manage-view').focus();
                  }
                } 
              }
            }
          }
        }
      }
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

  hovering = false;
  focused = false;
  get backColor(): string {
    return this.isExpanded || (!this.focused && !this.hovering) ? 'white' : '#e2e2e7';
  }
}

class ViewItem extends BsBaseItem {
  type: string;
}
