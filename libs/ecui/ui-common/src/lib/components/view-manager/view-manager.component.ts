import {
  Component,
  Input,
  EventEmitter,
  Output,
  SimpleChanges,
  ViewChild,
  OnDestroy,
  OnInit,
  OnChanges
} from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import $ from 'jquery';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { ViewInfoKeys, ViewInfoType, ViewInfo, ViewOperationData, ViewInfoOperations } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info';
import {
  BaseDropdown,
  DropdownItem,
  BsBaseItem
} from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { SearchComponent } from 'libs/ecui/ui-common/src/lib/components/search/search.component';
import { MoreKeys } from 'libs/ecui/ui-common/src/lib/components/more-menu/more-menu.component';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { StateService } from '../../application-services/state.service';
import { UserAppDataViewModel, UserDataModelValue } from 'libs/ecui/shared/components/src/models/user-app-data-model';

export class ViewSection {
  viewType: ViewInfoType;
  title: string;
  items: ViewItem[] = [];
  isExpanded = false;

  hovering = false;
  focused = false;
  get backColor(): string {
    return this.isExpanded || (!this.focused && !this.hovering) ? 'white' : '#e2e2e7';
  }
}

export class ViewItem extends BsBaseItem {
  viewInfoType: string;
  viewInfoKey: string;
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'view-manager',
  templateUrl: './view-manager.component.html',
  styleUrls: [
    './view-manager.component.scss',
    '../bs-dropdown/base-dropdown/base-dropdown.css',
    '../bs-combobox/bs-combobox.component.css'
  ]
})
export class ViewManagerComponent extends BaseDropdown implements OnInit, OnDestroy, OnChanges {
  consts = { name: { maxLength: ViewInfo.constraints.name.maxLength } };
  @ViewChild('search') search: SearchComponent;

  // Optional
  @Input() placeholder: string;

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();

  subMenuItems: DropdownItem[] = [];
  get visibleSubItems() {
    return this.subMenuItems.filter(i => i.visible);
  }
  // tslint:disable-next-line: no-output-on-prefix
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
  @Input() includeWbsTable = false;
  @Input() includeTotalsByWbsSection = false;

  // Result for view managed (dupilcate/delete/etc from EC)
  @Input() set viewManaged(value: ViewOperationData) {
    if (value) {
      this.onViewManaged(value);
    }
  }

  private _edited = false;
 // private twineWIPEnabled = false;
  get edited() {
    return this._edited;
  }

  pinnedViews: { id: string, type: string, name: string }[] = [];
  pinnedItems: ViewItem[] = [];
  viewSections: ViewSection[] = [];
  private showingSubMenu = false;
  // Search
  searchStyle: { [key: string]: string } = {
    height: '100%',
    padding: '0  1.0em'
  };

  isSearching = false;
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();

  private _selectedSourceItem: any;
  private _selectedItem: ViewItem;
  private _selectedValue: string;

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

  constructor(
    private translation: TranslocoService,
    private stateService: StateService /*, private featureFacade: FeatureFacade*/
  ) {
    super();

    // this.featureFacade.featureFlagsAcquired$.pipe(takeUntil(this.unsubscribe)).subscribe(flag => {
    //   this.featureFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
    //     if (flag && data != null) {
    //       this.twineWIPEnabled = data.Twine_WIP;
    //     }
    //   });
    // });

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
    this.stateService.userSettings$.subscribe((userAppDataDto) => {
      this.userAppData.loadFromDto(userAppDataDto);
      this.updateVisibleSubItems();
      this.loadPinnedViewItems();
    });
    this.initSubMenuItems();
  }

  loadPinnedViewItems() {
    const defaultPinnedViews = [
      { id: ViewInfoKeys.Takeoff, name: ViewInfoKeys.Takeoff, type: ViewInfoType.TrimbleSupplied},
      { id: ViewInfoKeys.TotalsPage, name: ViewInfoKeys.TotalsPage, type: ViewInfoType.TrimbleSupplied},
    ];
    let appDataValue = this.userAppData.value as UserDataModelValue;        
    this.pinnedItems = [];
    let pinnedViews = appDataValue?.views?.pinnedViews ?? defaultPinnedViews;
    if (pinnedViews) {
      this.pinnedViews = pinnedViews;
      if (this.items && this.items.length > 0 && this.pinnedViews.length > 0) {
        this.pinnedViews.forEach(p => {
          let pinnedItem = this.items.firstOrDefault((it: ViewItem) => (it.key === p.id)) as ViewItem;
          if (pinnedItem) {
            this.pinnedItems.push(pinnedItem);
          }
        });
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  private initSubMenuItems() {
    this.subMenuItems.clear();

    let menuItem = new DropdownItem(this.translateViewMenu(ViewInfoOperations.Save));
    menuItem.key = ViewInfoOperations.Save;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu(ViewInfoOperations.SaveAs));
    menuItem.key = ViewInfoOperations.SaveAs;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu(ViewInfoOperations.Default));
    menuItem.key = ViewInfoOperations.Default;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu(ViewInfoOperations.Rename));
    menuItem.key = ViewInfoOperations.Rename;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu(MoreKeys.Duplicate));
    menuItem.key = MoreKeys.Duplicate;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu(MoreKeys.Delete));
    menuItem.key = MoreKeys.Delete;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu('pin'));
    menuItem.key = MoreKeys.Pin;
    this.subMenuItems.push(menuItem);

    menuItem = new DropdownItem(this.translateViewMenu('unPin'));
    menuItem.key = MoreKeys.UnPin;
    this.subMenuItems.push(menuItem);

    this.updateVisibleSubItems();
  }

  translateEstimateView(key: string): string {
    return this.translation.translate('estimates.viewManager.' + key);
  }

  translateViewMenu(key: string): string {
    return this.translation.translate('view.viewManager.' + key);
  }

  isPinned(item: ViewItem) {
     return  this.pinnedItems && this.pinnedItems.any(pinned => pinned.key == item.key);
  }

    // Its first call is before ngOnInit's, so skip the first change, we will process in ngOnInit after settings load 
  ngOnChanges(changes: SimpleChanges) {
    if (changes.itemsSource && changes.itemsSource.currentValue) {
      this.loadViewItemsFromViewInfos();
    }
  }

  loadViewItemsFromViewInfos() {
    this.items = [];
    if (this.itemsSource.length > 0) {
      this.itemsSource.forEach((src: ViewInfo) => {
        let include = true;
        if (src.key === ViewInfoKeys.WbsItems)
          include = this.includeWbsTable;

        if (include) {
          const item = new ViewItem(src.name, src.id);
          this.loadViewItemFromViewInfo(item, src);

          this.items.push(item);
        }
      });
    }

    // Reset (in case language switched)
    this.viewSections.clear();

    let section = new ViewSection();
    section.viewType = ViewInfoType.TrimbleSupplied;
    section.title = this.translateEstimateView('twineViews');
    this.viewSections.push(section);

    const twineViews = this.items
      .filter(
        (it: ViewItem) => {
          if (it.viewInfoType !== ViewInfoType.TrimbleSupplied)
            return false;

          if (it.viewInfoKey === ViewInfoKeys.ItemTotalsByWbs)
            return false;

          return true;
        });

    twineViews.forEach((it: ViewItem) => section.items.push(it));

    if (this.includeTotalsByWbsSection) {
        section = new ViewSection();
        section.viewType = ViewInfoType.TrimbleSupplied;
        section.title = this.translateEstimateView("itemTotalsByWbs");
        this.viewSections.push(section);
        const wbsTotals = this.items.filter((it: ViewItem) =>
              (it.viewInfoType === ViewInfoType.TrimbleSupplied && it.viewInfoKey === ViewInfoKeys.ItemTotalsByWbs)
        );
          
        wbsTotals.forEach((it: ViewItem) => section.items.push(it));
    }

    const otherSectionPairs = [
      { type: ViewInfoType.User, key: 'userDefinedViews' },
      { type: ViewInfoType.Project, key: 'projectViews' }
    ];
    
    otherSectionPairs.forEach(pair => {
      const temp = this.items.filter((it: ViewItem) => it.viewInfoType === pair.type);
      if (temp.length) {
        section = this.findCreateViewSection(pair.type, pair.key);
        temp.forEach((it: ViewItem) => {
          section.items.push(it);
        });
      }
    });
  

    if (this._selectedSourceItem) {
      this.findSelected(this._selectedSourceItem);
    } else if (this._selectedValue) {
      this.findSelectedValue(this._selectedValue);
    }

    this.loadPinnedViewItems();
  }

  loadViewItemFromViewInfo(item: ViewItem, viewInfo: ViewInfo) {
    item.text = viewInfo.name;
    item.key = viewInfo.id;

    item.viewInfoKey = viewInfo.key;
    item.viewInfoType = viewInfo.type;

    if (item.viewInfoKey === ViewInfoKeys.Takeoff) {
      item.icon = "ticons-view_column";
    } else if (item.viewInfoKey === ViewInfoKeys.TotalsPage) {
      item.icon = "ticons-sum";
    }

    // TODO: Uncomment this when we allow the user to specify an icon for the ViewInfo;
    //if (src.icon)
    //  item.icon = src.icon; 
  }


  private findCreateViewSection(viewType: ViewInfoType, titleKey: string): ViewSection {
    let section = this.viewSections.find(s => s.viewType === viewType);
    if (!section) {
      section = new ViewSection();
      section.viewType = viewType;
      section.title = this.translateEstimateView(titleKey);
      this.viewSections.push(section);
    }
    return section;
  }

  itemClicked(item: ViewItem) {
    if (this.edited) {
      this.promptSave.emit(item.key);
    } else {
      this._selectedItem = item;
      this.onItem.next(item.key);
    }
    const elem = document.getElementById(this.id + 'Button');
    if (elem) elem.focus();
  }

  onKeyUpItem(event: KeyboardEvent, item: ViewItem) {
    if (event.key === KeyboardEventKey.Space) {
      this.itemClicked(item);
      $(`#${this.id}List`).dropdown('toggle');
    }
    if (event.key === KeyboardEventKey.ArrowUp) {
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
      event.preventDefault();
      event.stopPropagation();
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
      const key = value[this.keyPath];

      const selectedItem = this.items.firstOrDefault(i => i.key === key) as ViewItem;

      if (selectedItem) {
        this._selectedItem = { ...selectedItem };
      }
    }
  }

  private findSelectedValue(value: any) {
    if (value && this.items && this.items.length > 0) {
      const selectedItem = this.items.firstOrDefault(i => i.key === value) as ViewItem;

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
      this.findsubMenu(ViewInfoOperations.Save).visible =
        this.edited && this._selectedItem && this._selectedItem.viewInfoType !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(ViewInfoOperations.SaveAs).visible = this.edited && this._selectedItem !== undefined;
      this.findsubMenu(ViewInfoOperations.Rename).visible =
        !this.edited && this._selectedItem && this._selectedItem.viewInfoType !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(MoreKeys.Delete).visible =
        this._selectedItem && this._selectedItem.viewInfoType !== ViewInfoType.TrimbleSupplied;
      this.findsubMenu(MoreKeys.Duplicate).visible = !this.edited;

      let appDataValue = (this.userAppData.value  ?? {}) as UserDataModelValue;    

      let pinnedViews = (appDataValue.views?.pinnedViews ?? []);
      let isPinnedView;
      if (pinnedViews) {
        isPinnedView = pinnedViews.find((p) => p.id === this._selectedItem.key);
      }
      if (isPinnedView) {
        this.findsubMenu(MoreKeys.UnPin).visible = true;
        this.findsubMenu(MoreKeys.Pin).visible = false;
      } else {
        this.findsubMenu(MoreKeys.Pin).visible = true;
        this.findsubMenu(MoreKeys.UnPin).visible = false;
      }

      if (this._selectedItem && this._selectedItem.viewInfoKey === ViewInfoKeys.ItemTotalsByWbs) {
        this.findsubMenu(ViewInfoOperations.Default).visible =  false;
      } else {
        this.findsubMenu(ViewInfoOperations.Default).visible =  true;
     }
    }
  }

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
    let item: ViewItem;

    switch (data.operation) {
      case MoreKeys.Duplicate:
      case ViewInfoOperations.SaveAs:
        item = this.items.firstOrDefault(it => it.key === data.clone.id) as ViewItem;
        if (!this.items.any(it => it.key === data.clone.id)) {
          item = new ViewItem(data.clone.name, data.clone.id);
          this.loadViewItemFromViewInfo(item, data.clone);

          const section = this.findCreateViewSection(
            data.clone.type,
            data.clone.type === ViewInfoType.User
              ? 'userDefinedViews'
              : data.clone.type === ViewInfoType.Project
              ? 'projectViews'
              : 'companyViews'
          );
          section.items.push(item);
          this.items.push(item);
        }
        item.text = data.clone.name;
        break;
      case MoreKeys.Delete:
        if (this.viewSections.length > 1) {
          const section = this.viewSections.find(s => s.viewType === data.view.type);
          item = section.items.firstOrDefault(it => it.key === data.view.id);
          if (item) {
            section.items.remove(item);
            this.items.remove(item);
          }
        }
        break;
      case ViewInfoOperations.Rename:
        if (this.viewSections.length > 1) {
          const section = this.viewSections.find(s => s.viewType === data.view.type);
          item = section.items.mustFind(it => it.key === data.view.id);
          item.text = data.view.name;
          this._selectedItem = { ...item };
        }
        break;
    }
  }

  onSearching(input: string) {
    this.isSearching = true;
    const lo = FieldUtils.toLocaleLowerCase(input);
    if (this.items) {
      this.items.forEach(it => (it.visible = FieldUtils.toLocaleLowerCase(it.text).indexOf(lo) !== -1));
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
      if (event.key=== KeyboardEventKey.ArrowUp) {
        document.getElementById('manage-view').focus();
      } else if (event.key === KeyboardEventKey.ArrowDown) {
        if (this.isSearching) {
          const elem = document.querySelector('#search-result a:first-of-type') as HTMLElement;
          if (elem) elem.focus();
        } else {
          document.getElementById('takeoff-list').focus();
        }
      }
    }
  }

  onKeyDownManageView(event: KeyboardEvent) {
    if (document.activeElement.id === 'manage-view') {
      if (event.key === KeyboardEventKey.ArrowDown) {
        document.getElementById('search-input').focus();
      }
    }
  }

  //keyboard navigation for manage view submenu
  onKeyDownSubMenu(event: KeyboardEvent) {
    //the dropdown collpases on clicking down/up arrow on submenu items which is the default behaviour of bootstrap dropdown. so added below line to stop propagation.
    event.stopImmediatePropagation();
    if (event.key === KeyboardEventKey.ArrowUp || event.key === KeyboardEventKey.ArrowDown) {
      const dropdown = document.getElementById('subMenu');
      const dropdownListElements = document.getElementsByClassName('dropdown-item useEllipses centerVertical');

      if (dropdownListElements && dropdown.children.length > 0) {
        for (let i = 0; i < dropdown.children.length; i++) {
          const dropdownElement = dropdownListElements[i] as HTMLElement;

          if (dropdownElement.id === document.activeElement.id) {
            if (document.activeElement.id === dropdownListElements[0].id && event.key === KeyboardEventKey.ArrowUp) {
              document.getElementById('manage-view').focus();
            } else {
              if (i < dropdown.children.length) {
                // tslint:disable-next-line: deprecation
                const index = event.key === KeyboardEventKey.ArrowDown ? i + 1 : i - 1;
                const element = dropdownListElements[index] as HTMLElement;
                if (
                  element &&
                  !element.className.includes('disabled') &&
                  index >= 0 &&
                  index < dropdown.children.length
                ) {
                  element.focus();
                  return;
                } else {
                  if ((index === 0 || index === 1) && event.key === KeyboardEventKey.ArrowUp) {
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
}
