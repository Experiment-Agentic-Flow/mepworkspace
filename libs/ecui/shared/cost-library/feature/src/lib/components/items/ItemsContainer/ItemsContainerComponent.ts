import { Component, Input, Output, EventEmitter, OnInit, AfterViewChecked, ViewChild } from '@angular/core';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { LibraryData as LibraryDataVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  Item as CLItem,
  CostLibraryItemService,
  Cost as CostItem,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsHierarchy, WbsItem, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ItemRow, GrandCostItem, Item, WbsType, ItemRowContainerComponent } from '@hcworkspace/ecui/shared/cost-library/feature';
import { TranslocoService } from '@ngneat/transloco';
import { CostCenter, CostCenter as CostCenterVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  MoreKeys,
  SortingColumnHeadersLogic,
  DropdownItem,
  EmptyStateData,
  SearchState,
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import {
  LocalizationManager,
  //TwineCommon,
  nameof,
  RowHelper,
  FocusHelper,
  FieldPath,
  FieldUtils,
  TranslationLanguageChanged,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ItemFormItemRowComponent } from '@hcworkspace/ecui/shared/components';
import { Router } from '@angular/router';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { LabEqAllData } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { WbsItemsBrowser } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

export class Expanded {
  itemRow: ItemRow = undefined;
  //scrollY: number = 0;
  lastTabIndex: number = 0;

  get isExpanded(): boolean {
    return this.itemRow != undefined;
  }
}

// This is just an idea for testing collections, e.g managing special unique key fields on a collection
export class TestCollectionField<T> {
  constructor(private collection: T[], private match: (element: T, match: string | number) => boolean) {}

  public isUnique(item: T, value: string | number): boolean {
    for (const element of this.collection) {
      if (item !== element && this.match(element, value)) {
        return false;
      }
    }

    return true;
  }

  public allThatMatch(value: string | number): T[] {
    const elements: T[] = [];
    for (const element of this.collection) {
      if (this.match(element, value)) elements.push(element);
    }

    return elements;
  }
}

@Component({
  selector: 'items-container',
  templateUrl: './ItemsContainerComponent.html',
  styleUrls: ['./ItemsContainerComponent.css'],
  standalone: false
})
export class ItemsContainerComponent implements OnInit, AfterViewChecked {
  private _library: LibraryDataVM;


  static generateElementId(itemRow: {id: string}): string {
    let id = '';
    if (itemRow) {
      id = itemRow.id;
    }

    return 'item-row:' + id;
  }

  imgSrc: any;
  itemIndex: number;
  @Input()
  set library(lib: LibraryDataVM) {
    this._library = lib;
    if (this._library.items)
      this.initializeForNewLibrary();
  }
  get library(): LibraryDataVM {
    return this._library;
  }
  
  wbsHierarchies: WbsHierarchy[] = [];
  flatBrowserListWbsItems: BrowserListWbsItem[] = [];
  allWbsItems: WbsItem[] = [];
  selectedWbsItem: WbsItem

  @Input() tabResize: boolean
  @Input("wbsHierarchies") set set_wbsHierarchies(value: WbsHierarchy[]) {

    this.wbsHierarchies = value;

    this.initializeFromWbsHierarchies(this.wbsHierarchies);

    if (this.browseByWbsHierarchyId != undefined) {
      if (this.browseByWbsHierarchyId && !this.wbsHierarchiesAndNone.any((wh) => wh.id == this.browseByWbsHierarchyId))
        this.browseByWbsHierarchyId = this.wbsHierarchiesAndNone[0].id;

      this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
      }
  };

  browseByWbsHierarchyId: string;
  @Input("browseByWbsHierarchyId") set set_browseByWbsHierarchyId(value: string) {
    this.browseByWbsHierarchyId = value ? value : WbsHierarchy.noneWbsId;
    this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
  }

  selectedWbsItemId: string
  @Input("selectedWbsItemId") set set_selectedWbsItemId(value: string) {
    this.selectedWbsItemId = value;
    this.setSelectedWbsItemById(this.selectedWbsItemId);
  }
  
  @Input() highlightRow: Item;
  @Input("scrollTo") set setScrollTo(index: number) {
    if (index) {
      this.scrollTo(index);
    }
  }

  expanded = new Expanded();

  @Input() labEqData: LabEqAllData;
  @Input("expanded") set_expanded(value: Expanded) {
    this.expanded = value;
  }

  @Output() browserWbsItemClicked = new EventEmitter<string>();
  @Output() browseByWbsHierarchyChanged = new EventEmitter<string>();
  @Output() fieldChanged = new EventEmitter<{
    itemRow: ItemRow;
    item: Item | CostItem | GrandCostItem;
    trackableChangeUpdate: TrackableChangeUpdate;
  }>();
  @Output() itemDeleted = new EventEmitter<Item>();
  @Output() itemClicked = new EventEmitter<Expanded>();
  @Output() itemEditingDone = new EventEmitter<{ itemRow: ItemRow; lastTabIndex: number }>();
  @ViewChild(CdkVirtualScrollViewport) viewPort: CdkVirtualScrollViewport;
  @ViewChild("itemRowContainer") itemRowContainer: ItemRowContainerComponent;

  
  public currentCostCentersSelected: CostCenter[] = [];
  public itemRows: ItemRow[] = [];
  public testItemUniqueItemCode: TestCollectionField<Item>;
  public jobCostCategoryWbsItems: WbsItem[] = [];
  public keyQuantityTypes: KeyQuantityType[];
  public focusHelper = new FocusHelper();
  public wbsItemsBrowser: WbsItemsBrowser;

  browseByWbsHierarchy: WbsHierarchy;
  wbsHierarchiesAndNone: WbsHierarchy[] = [];
  wbsListResultsLabel = "";
  itemListCountLabel = ""
  itemListResultsLabel = "";
  narrowWbsPanel = false;
  displayedWbsItems: BrowserListWbsItem[] = [];
  leafWbsHierarchyId = "";
  searchResultsLabel = "";
  showingSearchResults = false;
  showingWbsItemResults = false;

  showSpinner = false;
  imageLoaded: boolean;
  public isLoading = true;
  public columnHeadersLogic: SortingColumnHeadersLogic<ItemRow>;
  public menuItems: DropdownItem[] = [];
  public costTypeIconUtil: CostTypeIconUtils;

  // Remember clone item to show snackbar after clicking Duplicate menu
  public cloneItem: CLItem;

  private contentWrapper: HTMLDivElement;
  private translationLanguageChanged: TranslationLanguageChanged;
  emptyStateData = new EmptyStateData();
  emptyStateDataForWbsItems = new EmptyStateData();

  constructor(
    private rowHelper: RowHelper,
    private itemService: CostLibraryItemService,
    private readonly snackbarService: SnackbarService,
    private readonly translation: TranslocoService,
    private readonly router?: Router
  ) {
    this.wbsItemsBrowser = new WbsItemsBrowser(translation);

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.rowHelper.reset();
    this.columnHeadersLogic = new SortingColumnHeadersLogic<ItemRow>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<ItemRow>('code'), DataType.String, false);
    
    let menuItem = new DropdownItem(this.translation.translate("duplicate"));
    menuItem.key = MoreKeys.Duplicate;
    this.menuItems.push(menuItem);

    menuItem = new DropdownItem(this.translation.translate("delete"));
    menuItem.key = MoreKeys.Delete;
    this.menuItems.push(menuItem);    
  }

  ngOnDestroy() {
    if (this.translationLanguageChanged)
      this.translationLanguageChanged.destroy();
  }

  languageChanged() {
    this.searchResultsLabel = this.translation.translate("itemsOrAssembliesBrowser.searchResultsLabel");
    this.itemListCountLabel = this.translation.translate("itemsOrAssembliesBrowser.itemCountLabel");
    this.wbsItemsBrowser.languageChanged();    
  }  

  initializeEmptyState() {
    this.emptyStateData = new EmptyStateData();

    let key = "";
    let keyGuide = "";
    let icon = EmptyStateData.noIcon;

    if (this.isLoading) {
      key = "loadingProgressText";
    } else if (this.library.items.length == 0) {
      key = "itemsContainer.noItemsTitle";
      keyGuide = "itemsContainer.noItemsText";
      icon = "empty-cl-item-asm.svg";          
    } else if (this.itemRows.length == 0) {
      key = "itemsOrAssembliesBrowser.noItemsSelected";
      keyGuide = "itemsOrAssembliesBrowser.noItemsSelectedGuide";

      if (this.showingSearchResults) {
        key = "itemsOrAssembliesBrowser.noItemsMatchSearch";
        keyGuide = "itemsOrAssembliesBrowser.noItemsMatchSearchGuide";
        icon = "no-search-results.svg";          
      } else if (this.selectedWbsItem) {
        if (this.selectedWbsItem.isUnassigedWbsItem) {
          key = "itemsOrAssembliesBrowser.wbsItemNoneNoItems";
        } else {
          key = "itemsOrAssembliesBrowser.wbsItemHasNoAttachedItems";
        }
        keyGuide = "itemsOrAssembliesBrowser.wbsItemHasNoAttachedItemsGuide";
        icon = "left-panel.svg";        
      } 
    }

    this.emptyStateData.title = key ? this.translation.translate(key) : "";
    this.emptyStateData.innerHtml = keyGuide ? this.translation.translate(keyGuide) : "";
    this.emptyStateData.icon = icon;      

    this.emptyStateDataForWbsItems = this.wbsItemsBrowser.initializeEmptyState(this.isLoading);   
  }  

  setSelectedWbsItemById(wbsItemId: string) {
    const selectedWbsItem = this.flatBrowserListWbsItems.find(wi => wi.id == wbsItemId);

    this.wbsItemsBrowser.setSelectedWbsItemById(wbsItemId);

    this.setSelectedWbsItem(selectedWbsItem);     
  }

  get isBrowseByWbsNone(): boolean {
    return this.browseByWbsHierarchyId === WbsHierarchy.noneWbsId;
  }

  initializeFromWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
    this.wbsHierarchies = wbsHierarchies.filter(wh => (wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline));
    this.wbsHierarchiesAndNone = [...this.wbsHierarchies, this.wbsItemsBrowser.createNoneWbsHierarchy()];     
  }

  // this is invoked by a user action
  onBrowseByWbsChanged(wbsHierarchyId: string) {
    // tell the cost library component what the user selected  (it will want to save the user change to settings)
    this.browseByWbsHierarchyChanged.emit(wbsHierarchyId);
    this.browseByWbsChanged(wbsHierarchyId);
  }

  browseByWbsChanged(wbsHierarchyId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.showingSearchResults = false;

    if (this.browseByWbsHierarchyId === wbsHierarchyId && !refresh) {
      return;
    }

    this.browseByWbsHierarchyId = wbsHierarchyId;

    this.browseByWbsHierarchy = this.wbsHierarchiesAndNone.firstOrDefault((wh) => wh.id === wbsHierarchyId);
    
    if (this.browseByWbsHierarchy && this.browseByWbsHierarchy.wbsTypes.length) {
      this.leafWbsHierarchyId = this.browseByWbsHierarchy.wbsTypes.last().id;
    }

    this.flatBrowserListWbsItems = [];

    if (this.isBrowseByWbsNone)
      this.buildItemRows(this.library.items);
    else if (this.browseByWbsHierarchy) {
      let results = this.wbsItemsBrowser.setWbsHierarchy(this.browseByWbsHierarchy);
      this.displayedWbsItems = [...results];
      this.flatBrowserListWbsItems = this.wbsItemsBrowser.flatWbsItems;

      if (this.selectedWbsItemId) {
        this.setSelectedWbsItemById(this.selectedWbsItemId);
      }   
    }

    this.formatListLabels();
    this.initializeEmptyState();  
  }

  onBrowserWbsItemClicked(selectedWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemId = selectedWbsItem.id;
    this.setSelectedWbsItem(selectedWbsItem);
    // tell the cost library component what the user selected (it will want to save settings)
    this.browserWbsItemClicked.emit(selectedWbsItem.id);  
  }

  setSelectedWbsItem(selectedWbsItem: BrowserListWbsItem) {
    let matchedItems: Item[] = [];

    this.showingSearchResults = false;    
    if (this.browseByWbsHierarchy && selectedWbsItem)
      matchedItems = this.wbsItemsBrowser.filterToWbsItem(this.library.items, this.browseByWbsHierarchy, selectedWbsItem, (row: Item, code: string) => row.wbsItemsByCode[code]?.id) as Item[];

    this.selectedWbsItem = selectedWbsItem;

    this.buildItemRows(matchedItems);
    this.formatListLabels(selectedWbsItem);
    this.initializeEmptyState();    
  }
  

  moreClicked(itemRow: ItemRow, key: string) {
    if (key === MoreKeys.Duplicate) {
      // Don't disable menu since duplicate is similar to add and not destructive
      if (itemRow && !itemRow.hasErrors) {
        this.onItemDuplicated(itemRow);
      }
    } else if (key === MoreKeys.Delete) {
      this.deleteItemRow(itemRow);
    }
  }  

  private initializeForNewLibrary() {
    const jobCostCategoryWbsType = this.library.jobCostCategoryWbsTypes && this.library.jobCostCategoryWbsTypes.length > 0
      ? this.library.jobCostCategoryWbsTypes[0]
      : undefined;

    if (jobCostCategoryWbsType) 
        this.jobCostCategoryWbsItems = jobCostCategoryWbsType.wbsItems || [];

    this.keyQuantityTypes = this.library.keyQuantityTypes ?? [];        
    this.costTypeIconUtil = new CostTypeIconUtils(this.library.systemCostTypes);
    this.buildItemRows(this.library.items);
    this.formatListLabels();
    this.initializeEmptyState();

    this.padContentWrapper();
    // Fix MEPTW-2472
    this.libraryLoaded(this.library);
    this.initializeEmptyState();    
  }

  libraryLoaded(library: LibraryDataVM) {
    // costCenters isn't undefined in VM
    if (library.costCenters) {
      this.currentCostCentersSelected = [...library.costCenters];
    }

    this.isLoading = false    
  }

  translate(key: string): string {
    return this.translation.translate("itemsContainer." + key);
  }

  ngOnInit() {
    if (this.selectedWbsItemId) {
      this.setSelectedWbsItemById(this.selectedWbsItemId);
    }

    //this.initializeForNewLibrary();
    const elems = document.getElementsByClassName("cdk-virtual-scroll-content-wrapper");
    this.contentWrapper = elems[0] as HTMLDivElement;
    this.padContentWrapper();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  /*
    // use element.getBoundingClientRect() instead of this...
    getOffset( el ) {
        var _x = 0;
        var _y = 0;
        while( el && !isNaN( el.offsetLeft ) && !isNaN( el.offsetTop ) ) {
            _x += el.offsetLeft - el.scrollLeft;
            _y += el.offsetTop - el.scrollTop;
            el = el.offsetParent;
        }
        return { top: _y, left: _x };
    }
    */

  // Not used
  /* get itemsHeight(): string {
        let div = document.getElementById("items-list");
        if (div !== undefined && div !== null) {
            let client = window.innerHeight;
            //let top = div.offsetTop; //this is the offset relative to the parent, not the absolute position within the browser client area
            //let top = this.getOffset(div).top;
            let top = div.getBoundingClientRect().top;

            //the bottom should be 16 pixels up from the bottom of the interior of the browser window
            let height = Math.max(200, client - top - 16);

            return height + "px";
        }

        return "200px";
    }

    get itemFormHeight(): string {
        let div = document.getElementById("item-form");
        if (div) {
            let top = div.getBoundingClientRect().top;
            let client = window.innerHeight;
            let height = client - top;
            return height + "px";
        }

        return "200px";
    } */

  buildItemRows(items: Item[]) {
    //this.itemRows.clear();
    this.itemRows = [];

    if (items) {
      items.forEach((item) => {
        const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);

        this.itemRows.push(itemRow);
      });
    }

    // because itemsrows is replaced rather than cleared, we have to recreate this test
    // must use library's items or duplicate code check may fail for filtered items
    this.testItemUniqueItemCode = new TestCollectionField<Item>(
      this.library.items,
      (item: Item, code: string) => item.code === code
    );

    this.columnHeadersLogic.rows = this.itemRows;  
    this.columnHeadersLogic.sortRows();
  }

  formatListLabels(wbsItem?: WbsItem) {
    let keyCount = "";
    let ofLength = this.library?.items ? this.library.items.length : 0;
    if (this.itemRows.length === 0 && ofLength === 0) {
      keyCount = "itemsOrAssembliesBrowser.itemCountLabel";
    } else if (this.itemRows.length === ofLength) {
      keyCount =  "itemsOrAssembliesBrowser.itemCountAllOfLabel";
    } else {
      keyCount = "itemsOrAssembliesBrowser.itemCountOfLabel";
    }

    this.itemListCountLabel = this.translation.translate(keyCount, { count: this.itemRows.length, ofCount: ofLength });

    this.itemListResultsLabel = "";
    this.wbsListResultsLabel = "";
    if (this.showingSearchResults) {
      this.itemListResultsLabel = this.searchResultsLabel;
      this.wbsListResultsLabel = this.searchResultsLabel;
    } else if (wbsItem) {
      this.itemListResultsLabel = wbsItem.title;
      this.wbsListResultsLabel = "";
    }
  }

  // return true if a new row was added
  public addItemRow(item: Item): boolean {
    const fieldNameToSetFocusOnNew = nameof<Item>('code');
    let itemRowNew: ItemRow;
    let itemRowError: ItemRow;
    let elementIdFocus: string;
    let addedNewRow = false;

    // scan the items looking for an existing new item or an existing in-error-state item
    for (const itemRowScan of this.itemRows) {
      if (!itemRowScan.item.code) {
        itemRowNew = itemRowScan;
        elementIdFocus = ItemFormItemRowComponent.generateElementId(itemRowScan, fieldNameToSetFocusOnNew);
        break;
      }

      if (itemRowScan.errorIds.length > 0) {
        itemRowError = itemRowScan;
        elementIdFocus = itemRowScan.errorIds[itemRowScan.errorIds.length - 1]; // last id added
        break;
      }
    }

    // if no existing new or errorstate item, proceed with doing the new
    if (!itemRowNew && !itemRowError) {
      itemRowNew = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);

      // get element id of new item code field
      elementIdFocus = ItemFormItemRowComponent.generateElementId(itemRowNew, fieldNameToSetFocusOnNew);

      // collapse any existing expanded row
      this.collapseRow();
      //this.itemRowService.collapsedRow = this.expanded.itemRow;
      //this.expanded.itemRow.isExpanded = false;

      // expand the new row
      this.expanded.itemRow = itemRowNew;
      this.imgSrc = undefined;
      //this.expanded.itemRow.isExpanded = true;
      //this.itemRowService.expandedItemRow = this.expanded.itemRow;

      itemRowNew.showTheseCostCenters(this.currentCostCentersSelected);

      this.updateItemRows(itemRowNew);
      addedNewRow = true;
    }

    // set focus on either the new item that existsed, or the new item that was created, or on the error state field
    if (elementIdFocus) {
      this.focusHelper.requestFocusOnId(elementIdFocus);
    }

    return addedNewRow;
  }

  collapseRow() {
    if (this.expanded.itemRow) {
      this.expanded.itemRow = undefined;
    }
  }

  resortedRows() {
    // force angular to refresh with a new array
    this.itemRows = [...this.columnHeadersLogic.rows];
  }

  // Still need the string part?
  public deleteItemRow(itemIdOrRow: string | ItemRow) {
    let itemRow: ItemRow;

    if (itemIdOrRow instanceof ItemRow) 
      itemRow = itemIdOrRow;
    else 
      itemRow = this.itemRows.firstOrDefault((ir) => ir.id === itemIdOrRow);

    if (itemRow) {
      if (!itemRow.isNewRow) {
        itemRow.pendingDelete = true;
        this.itemService.delete(itemRow.id).subscribe(
          () => {
            itemRow.pendingDelete = false;
            this.onItemRowDeleted(itemRow);
          },
          (error) => {
            itemRow.pendingDelete = false;
            console.log('TODO: Handle error', error);
            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.deletingItem'),SnackbarEntryMessageType.Error, SnackbarEntryActionType.None, undefined);
          }
        );
      } else {
        this.onItemRowDeleted(itemRow);
      }
    }
  }

  public onItemRowClicked(itemRow: ItemRow) {
    const id = ItemsContainerComponent.generateElementId(itemRow);     
    const element = document.getElementById(id);
    if (element)
      element.focus();

    this.itemRows.forEach((ir) => ir.focused = false);
    itemRow.focused = true;

    this.expanded.itemRow = itemRow;
    this.itemClicked.emit(this.expanded);
  }

  public costTypesText (itemRow: ItemRow): string {
    if (itemRow.costTypesText == undefined) {
      let costTypesTexts = [];

      Object.keys(itemRow.item.costItemsByCode).forEach(key => {
        const ct = itemRow.item.costItemsByCode[key].costType;
        if (ct) {
          costTypesTexts.push (ct.name);
        }
      });

    itemRow.costTypesText = costTypesTexts.join(",");
    }

    return itemRow.costTypesText;
  }

  public costTypesIcons (itemRow: ItemRow): string[] {
    if (itemRow.costTypesIcons == undefined) {
      itemRow.costTypesIcons = this.costTypeIconUtil.iconsFromCostItemsByCode(itemRow.item.costItemsByCode);
    }

    return itemRow.costTypesIcons;
  }

  private onItemRowDeleted(itemRow: ItemRow) {
    // we want to move the focus to the next item, so find out where we are now
    let index = this.itemRows.indexOf(itemRow);
    this.itemIndex = index;
    this.itemRows.remove(itemRow);
    this._library.items.remove(itemRow.item as CLItem);

    this.updateItemRows(undefined);

    // if the deleted row was the last row, we will put the focus on the previous row
    if (index >= this.itemRows.length) index = this.itemRows.length - 1;

    // if we have a legit new row index to focus on, proceed
    if (index >= 0 && index < this.itemRows.length) {
      const itemRowFocus = this.itemRows[index];

      if (itemRowFocus) {
        // set the focus to the description input elelment on the appropriate item
        const fieldNameToSetFocusOn = nameof<Item>('description');
        this.focusHelper.requestFocusOnId(
          ItemFormItemRowComponent.generateElementId(itemRowFocus, fieldNameToSetFocusOn)
        );
      }
    }

    // Show snackbar for existing items only
    if (!itemRow.isNewRow) {
      const locMsg = this.translation
        .translate('itemsContainer.snackbar.itemDeleted')
        .replace('[[0]]', itemRow.item.code);
      this.showSnackbar(locMsg, SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: itemRow.item });
    } else if (this.cloneItem && this.cloneItem === itemRow.item) {
      this.cloneItem = undefined;
    }

    this.itemDeleted.emit(itemRow.item);

    if (this.expanded.itemRow) {
      this.expanded.itemRow = null;
    }
  }

  public onItemDeleted(deletion: { itemRow: ItemRow; item: Item | CostItem }) {
    if (deletion.item instanceof CostItem) {
      //alert(`pretend we saved-to-persist the deletion of the CostType '${deletion.item.costType.name}' of the item '${deletion.itemRow.item.description}'`);
    }

    if (deletion.item instanceof CLItem) {
      //alert(`pretend we saved-to-persist the deletion item '${deletion.item.description}'`);
      this.deleteItemRow(deletion.itemRow);
    }
  }

  public onItemAdded(addition: { itemRow: ItemRow; item: Item | CostItem }) {
    if (addition.item instanceof CostItem) {
      //alert(`pretend we saved-to-persist the addition of the CostType '${addition.item.costType.name}' of the item '${addition.itemRow.item.description}'`);
    }

    if (addition.item instanceof CLItem) {
      // we don't handle this here, actually.  The item gets created on fieldChange of the uniqe key (item code)
    }
  }

  public onItemEditingDone(done: { itemRow: ItemRow; lastTabIndex: number;  }) {

    this.expanded.itemRow = undefined;
    this.itemEditingDone.emit(done);

    this.imageLoaded = false;
  }

  public onImageTabClick(changed: { itemRow: ItemRow; isExpanded: boolean }) {
    if (changed.itemRow.item.imageId != null && !this.imageLoaded) {
      this.imgSrc = undefined;
      this.setLoaderValue({ showLoader: true, isImageUploaded: false });
      this.itemService.downloadImage(changed.itemRow.item.imageId).subscribe(
        (res) => {
          if (res !== undefined) {
            this.setLoaderValue({ showLoader: false, isImageUploaded: false });
            this.imgSrc = 'data:image/png;base64,' + res;
            this.imageLoaded = true;
          }
        },
        (error) => {
          this.setLoaderValue({ showLoader: false, isImageUploaded: false });
          console.log('Error downloading Image', error);
          if(error) {
            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.downloadingImage'),SnackbarEntryMessageType.Error, SnackbarEntryActionType.None, undefined);
          }
        }
      );
    }
  }

  public onItemDuplicated(itemRow: ItemRow) {
      this.duplicateItemRow(itemRow);
  }

  // Still need the string part?
  // Made it public to cover unit test code coverage for string part.
  public duplicateItemRow(itemIdOrRow: string | ItemRow) {
    this.imageLoaded = false;
    let itemRow: ItemRow;

    if (itemIdOrRow instanceof ItemRow) 
      itemRow = itemIdOrRow;
    else 
      itemRow = this.itemRows.firstOrDefault((ir) => ir.id === itemIdOrRow);

    if (itemRow) {
      //const cloneDto = new ItemDto();
      //Object.assign(cloneDto, itemRow.item.dto);
      //cloneDto.id = !this.library.isSampleLib? undefined : itemRow.id + " clone";
      //cloneDto.code = undefined;

      this.cloneItem = new CLItem();
      Object.assign(this.cloneItem, itemRow.item);
      this.cloneItem.id = undefined; //Guid.create().toString();
      this.cloneItem.code = undefined;

      this.cloneItem.costItemsByCode = {};
      const costItemsByCode = itemRow.item.costItemsByCode;
      Object.keys(costItemsByCode).forEach((key) => {
        const costItem = new CostItem();
        Object.assign(costItem, costItemsByCode[key]);
        this.cloneItem.costItemsByCode[key] = costItem;
      });

      this.cloneItem.wbsItemsByCode = {};
      const item = itemRow.item;
      if (item && item.wbsItemsByCode) {
        Object.keys(item.wbsItemsByCode).forEach((key) => {
          const wbsItem = new WbsItem();
          Object.assign(wbsItem, item.wbsItemsByCode[key]);
          this.cloneItem.wbsItemsByCode[key] = wbsItem;
        });
      }

      let itemRowError: ItemRow;
      let elementIdFocus: string;

      itemRowError = this.itemRows.find((i) => i.errorIds?.length);
      if (itemRowError?.errorIds?.length > 0) {
        elementIdFocus = itemRowError.errorIds[itemRowError.errorIds.length - 1]; // last id added
        if (elementIdFocus) {
          this.focusHelper.requestFocusOnId(elementIdFocus);
        }
      }
      if (!itemRowError) {
        // Add it to lib
        this._library.items.push(this.cloneItem);

        // add it to the UI
        this.addItemRow(this.cloneItem);
      }
    }
  }

  public onItemFieldChanged(change: { itemRow: ItemRow; item: Item | CostItem | GrandCostItem; trackableChangeUpdate: TrackableChangeUpdate }) {
    if (change.trackableChangeUpdate && change.trackableChangeUpdate.toValues && change.trackableChangeUpdate.toValues['id']) {
      if (change.itemRow) {
        change.itemRow.costTypesText = undefined;
        change.itemRow.costTypesIcons = undefined;
      }

      if (!this.cloneItem) {
        this.showSnackbar(
          this.translation.translate('itemsContainer.snackbar.itemAdded'),
          SnackbarEntryMessageType.Success,
          SnackbarEntryActionType.None,
          undefined
        );
        const fieldNameToSetFocusOn = nameof<Item>('description');
        this.focusHelper.requestFocusAndSelectOnId(
          ItemFormItemRowComponent.generateElementId(null, fieldNameToSetFocusOn)
        );
        return null;
      } else if (change.item === this.cloneItem) {
        const locMsg = this.translation.translate('itemsContainer.snackbar.itemDuplicated');
        this.showSnackbar(locMsg, SnackbarEntryMessageType.Success, SnackbarEntryActionType.None, undefined);
        this.cloneItem = undefined;
        const fieldNameToSetFocusOn = nameof<Item>('description');
        this.focusHelper.requestFocusAndSelectOnId(
          ItemFormItemRowComponent.generateElementId(null, fieldNameToSetFocusOn)
        );
        // Don't bail out here since needs to emit
        //return null;
      }
    }

    // Relay the message
    this.fieldChanged.emit(change);
    /*
        const nameof = <T>(name: keyof T) => name;
        const msgArg = JSON.stringify(change.values);
        // TODO: save the change
        if (change.item instanceof Item) {
            alert(`pretend we saved-to-persist the change '${msgArg}' of item '${change.item.description}'`);
            if (change.values.hasOwnProperty("code")) {
                if (change.item.id === undefined) {
                    // TODO: this is where we persist the item
                    change.item.id = "abc123"; // pretend we have id now
                }
            }
        }
        else if (change.item instanceof CostItem) {
            const costType = change.item.costType;
            const costCenter = change.item.costCenter;
            if (costCenter)
                alert(`pretend we saved-to-persist the change '${msgArg}' of costType '${costType.name}' of costCenter '${costCenter.name}' of item '${change.itemRow.item.description}'`);
            else
                alert(`pretend we saved-to-persist the change '${msgArg}' of costType '${costType.name}' of item '${change.itemRow.item.description}'`);
        }
        */
  }

  public filterCostCenters(costCenters?: CostCenter[]) {
    this.currentCostCentersSelected = costCenters;

    this.itemRows.forEach((itemRow) => {
      itemRow.showTheseCostCenters(costCenters);
    });
  }

  public filterWbsTypes(wbsTypes?: WbsType[]) {
    this.itemRows.forEach((itemRow) => {
      itemRow.showTheseWbsTypes(wbsTypes);
    });
  }


  setSearchState(searchState: SearchState) {
    if (searchState) {
      this.showingSearchResults = true;      
      this.setItemsSearchState(searchState);
      this.setWbsItemsSearchState(searchState);
      this.formatListLabels();
      this.initializeEmptyState(); 
    }
  }

  private setItemsSearchState(searchState: SearchState) {
    if (searchState) {
      if (searchState.searchInputText) {
          let matchedItems: Item[] = [];
          let searchText = searchState.searchInputText;
          const matchCase = searchState.matchCase;
          const matchWholeWord = searchState.matchWholeWord;
          
          if ( ! searchState.matchCase)
            searchText = FieldUtils.toLocaleLowerCase(searchText);    

          this.library.items.forEach((item) => {
            if (
              FieldUtils.findTextIn(item.description, searchText, matchCase, matchWholeWord) ||
              FieldUtils.findTextIn(item.partNumber, searchText, matchCase, matchWholeWord) ||
              FieldUtils.findTextIn(item.code, searchText, matchCase, matchWholeWord)
            )
              matchedItems.push(item);
          });


          this.buildItemRows(matchedItems);
      } else {
        this.buildItemRows(this.library.items);
      }
    }
  }

  private setWbsItemsSearchState(searchState: SearchState) {
    if (searchState) {
      if (searchState.searchInputText) {
        let results = this.wbsItemsBrowser.setSearchState(searchState);
        this.displayedWbsItems = [...results];
      } else {
        this.wbsItemsBrowser.clearSearchState();
        this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
      }
    }
  }

  public costCenterAdded(costCenter: CostCenter) {
    this.currentCostCentersSelected.push(costCenter);

    this.itemRows.forEach((itemRow) => {
      if (!itemRow.isNewRow) this.costCenterAddToItemRow(itemRow, costCenter);
    });
  }

  // this really should be somewhere else, but for now this will do
  public costCenterAddToItemRow(itemRow: ItemRow, costCenter: CostCenter) {
    itemRow.addCostCenterToShow(costCenter);
    itemRow.loadItemRowCostItems();
    itemRow.loadItemRowGrandCostItems();
  }

  public costCenterRenamed(costCenter: CostCenter, oldName: string) {
    this.itemRows.forEach((itemRow) => {
      this.costCenterRenameInItemRow(itemRow, costCenter, oldName);
      this.updateCostCenterForCostGrandRows(itemRow, costCenter, true);
    });
  }

  // this really should be somewhere else, but for now this will do
  public costCenterRenameInItemRow(itemRow: ItemRow, costCenter: CostCenter, oldName: string) {
    itemRow.loadItemRowCostItems();
    itemRow.loadItemRowGrandCostItems();
  }

  public costCenterDeleted(name: string) {
    if (name) {
      const costCenter = this.currentCostCentersSelected.firstOrDefault((ct) => ct.name === name);
      if (costCenter) this.currentCostCentersSelected.remove(costCenter);
    }

    this.itemRows.forEach((itemRow) => {
      this.costCenterDeleteFromItem(itemRow, name);
    });
  }

  // this really should be somewhere else, but for now this will do
  public costCenterDeleteFromItem(itemRow: ItemRow, name: string) {
    itemRow.loadItemRowCostItems();
    itemRow.loadItemRowGrandCostItems();
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType, data: any) {
    this.snackbarService.show(
      'items-container',
      messageType,
      message,
      actionType,
      (data) => this.onSnackbarUndo(data),
      data
    );
  }

  public showSnackbarError(
    messageId: string,
    messageArgs: string[],
    actionType: SnackbarEntryActionType,
    action?: (data: any) => void,
    data?: any
  ) {
    this.snackbarService.show(
      'items-container',
      SnackbarEntryMessageType.Error,
      LocalizationManager.getElementText(messageId, messageArgs),
      actionType,
      (data) => {
        if (action) action(data);
      },
      data
    );
  }

  public onSnackbarUndo(data: any) {
    if (data.action === MoreKeys.Delete) {
      // Restore soft-deleted
      this.itemService.restore(data.item.id).subscribe(
        () => this.onItemRestored(data.item),
        // TODO: Call showSnackbarError?
        (error) => {
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
          console.log('Error restoring item ' + data.item.id, error);
          this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.restoringItem'),SnackbarEntryMessageType.Error, SnackbarEntryActionType.None, undefined);
        }
      );
    }
  }

  private onItemRestored(item: CLItem) {
    //item.pendingDelete = false;
    //this._library.items.push(item);
    //Updating lib coz wen expand/collapse items position changes
    this.library.items.splice(this.itemIndex, 0, item);

    const itemRow = new ItemRow(item, this.library, this.jobCostCategoryWbsItems);
    this.updateItemRows(itemRow);

    // we will represent "restore" as when the toValue id and the fromValue id are truthy	
    const trackableChangeUpdate = new TrackableChangeUpdate(itemRow.id, itemRow.typeId, "id", item.id, item.id);
    // Tell others that the item is restored in DB. notice restored below
    this.fieldChanged.emit({
      itemRow: undefined,
      item: item,
      trackableChangeUpdate: trackableChangeUpdate
    });

  }

  private updateItemRows(itemRowAdded: ItemRow) {
    // CdkVirtualForOf does not seem to listen to changes in the contents of the list...
    //this.itemRows.push(itemRow);

    // ...so for the moment we are just replacing the whole list.  not ideal.
    const copiedList = this.itemRows.concat(itemRowAdded ? [itemRowAdded] : []);
    this.itemRows = copiedList;
    //Inserting deleted item to particular index
    if (itemRowAdded && this.itemIndex !== undefined) {
      this.itemRows.pop();
      this.itemRows.splice(this.itemIndex, 0, itemRowAdded);
    }
    this.testItemUniqueItemCode = new TestCollectionField<Item>(
      this.library.items,
      (item: Item, code: string) => item.code === code
    );

    this.padContentWrapper();
  }

  costCenterSwitched(costCenter: CostCenterVM, oldName: string) {
    this.itemRows.forEach((itemRow) => {
      this.costCenterSwitchInItemRow(itemRow, costCenter, oldName);
      this.updateCostCenterForCostGrandRows(itemRow, costCenter, false);
    });
  }

  private updateCostCenterForCostGrandRows(itemRow: ItemRow, costCenter: CostCenterVM, rename: boolean) {
    const costs = itemRow.item.costItemsByCode;
    Object.keys(costs).forEach((key) => {
      if (!rename) {
        itemRow.costItemUpdatedSubject.next({ item: costs[key], fieldName: CLItem.KeyCostCenterId });
      } else {
        const tokens = CostType.decomposeCostKey(key);
        if (tokens.length > 1 && tokens[1] === costCenter.name) {
          itemRow.costItemUpdatedSubject.next({ item: costs[key], fieldName: CLItem.KeyCostCenterId });
        }
      }
    });

    itemRow.grandCostItems.forEach((gci) => {
      if (!rename || (rename && gci.costCenter.id === costCenter.id)) {
        gci.costCenter = costCenter;
        itemRow.grandCostItemUpdatedSubject.next({ item: gci, fieldName: CLItem.KeyCostCenterId });
      }
    });
  }

  private costCenterSwitchInItemRow(itemRow: ItemRow, costCenter: CostCenter, oldName: string) {
    if (costCenter) {
      itemRow.addCostCenterToShow(costCenter);
      this.currentCostCentersSelected.push(costCenter);
    } else {
      itemRow.showTheseCostCenters(undefined);
    }
  }

  private padContentWrapper() {
    if (this.contentWrapper) {
      const n = this.library?.items?.length > 0 ? this.library?.items?.length : 1;
      // 64 = row height
      const total = n * 64;
      if (total < this.contentWrapper.parentElement?.clientHeight) {
        this.contentWrapper.style.minHeight = total + 260 + 'px' // 200 = height of CT dropdown
      }
    }
  }

  onScroll() {
    //TwineCommon.hideDropdownOnScroll();
    const dropdownListElements = document.getElementsByClassName('dropdown-list show');
    const dropdownElements = document.getElementsByClassName('dropdown show');
    if (dropdownListElements && dropdownListElements.length > 0 && dropdownElements && dropdownElements.item && dropdownElements.item.length > 0) {
      const dropdownElement = dropdownElements.item(0) as HTMLElement;
      const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

      if (dropdownElement && dropdownListElement) {
        dropdownListElement.classList.remove('show');
        dropdownElement.classList.remove('show');

        const buttonElements = dropdownElement.getElementsByTagName('button');

        if (buttonElements && buttonElements.length > 0) {
          buttonElements.item(0).blur();
        }
      }
    }
  }

  scrollTo(index: number) {
    console.log("scrollTo",index);
    this.viewPort.scrollToIndex(index, "smooth");
  }

  setLoaderValue(value: { showLoader: boolean; isImageUploaded: boolean }) {
    
    /*
    this.showSpinner = value.showLoader;
    */
    if (value.isImageUploaded) {
      this.showSnackbar(
        this.translation.translate('itemsContainer.snackbar.imageUpoaded'),
        SnackbarEntryMessageType.Success,
        SnackbarEntryActionType.None,
        undefined
      );
    }
  }

  itemSetFocus(itemRow: ItemRow) {
    itemRow.focused = true;
  }

  itemRemoveFocus(itemRow: ItemRow) {
    itemRow.focused = false;
  }

}

// this class helps build arrays of costtype icons (icon name strings, actually) in
// a way helpful for displaying as "column array" images, so you will get something like
// ["user", "", "", "", ""] or 
// ["", "equipment_cost", "", "", ""] or 
// ["", "", "material_cost", "", ""] or 
// ["user", "", "material_cost", "", ""]
// where each cost category has a fixed slot
export class CostTypeIconUtils {
  public iconIndexesByCostTypeCode: { [costTypeCode: string]: number } = {};
  public iconsInOrder: string[] = [];

  public costTypeCodes: string[] = [];

  constructor(costTypes: CostType[]) {
    costTypes?.forEach((ct) => {
      let index = this.iconsInOrder.indexOf(ct.iconName);
      if (index < 0) {
        index = this.iconsInOrder.length;
        this.iconsInOrder.push(ct.iconName);
      }
      this.iconIndexesByCostTypeCode[ct.code] = index;
    });
  }

  iconsFromCostItemsByCode(costItemsByCode: { [costTypeCode: string]: any }): string[] {
    let iconsInOrder: string[] = [];
    this.iconsInOrder.forEach(icon => iconsInOrder.push(""));

    Object.keys(costItemsByCode).forEach(key => {
      const parts = CostType.decomposeCostKey(key);
      const costCode = parts[0];
      const index = this.iconIndexesByCostTypeCode[costCode];
      if (index >= 0)
        iconsInOrder[index] = this.iconsInOrder[index];
    });

    return iconsInOrder;
  }

  iconsFromCostItems(costItems: CostItem[]): string[] {
    let iconsInOrder: string[] = [];
    this.iconsInOrder.forEach(icon => iconsInOrder.push(""));

    costItems.forEach(costItem => {
      const parts = CostType.decomposeCostKey(costItem.costType.code);
      const costCode = parts[0];
      const index = this.iconIndexesByCostTypeCode[costCode];
      if (index >= 0)
        iconsInOrder[index] = this.iconsInOrder[index];
    });

    return iconsInOrder;
  }
}