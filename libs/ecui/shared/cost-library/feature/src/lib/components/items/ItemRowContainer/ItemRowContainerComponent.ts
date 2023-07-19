import { Component, Input, ViewChild, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges, ElementRef } from '@angular/core';
import { Expanded } from '../ItemsContainer/ItemsContainerComponent';
import { Wbs as WbsItem, WbsHierarchy, WbsType as WbsTypeVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ItemRow, GrandCostItem, Item, RecalcedChanges, ItemUpdate } from '@hcworkspace/ecui/shared/cost-library/feature';
import { Subject, Observable, Subscription } from 'rxjs';
import { LibraryData as LibraryDataVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  ItemFieldNames,
  Item as CLItem,
  Cost as CostItem,
  CostLibraryItemService,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HashMap, TranslocoService } from '@ngneat/transloco';

//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FileHelper } from '@hcworkspace/ecui/utils-common';
import {
  TabsComponent,
  MoreKeys,
  DropdownItem,
  KeyboardEventKey,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TrackableChangeUpdate,
  BsComponentModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { RowHelperColors, RowHelper, FieldUtils, nameof } from '@hcworkspace/ecui/utils-common';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ChooseCrewComponent, ChooseCrewResult, LabEqAllData } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { LabEqCrewDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'item-row-container',
  templateUrl: './ItemRowContainerComponent.html',
  styleUrls: ['./ItemRowContainerComponent.scss'],
})
export class ItemRowContainerComponent implements OnChanges, OnDestroy {
  //private itemUpdateSub: any;

  // Mainly for test
  @ViewChild(TabsComponent) tabsComp: TabsComponent;
  @ViewChild('myFileInput') myFileInput: ElementRef;
  @ViewChild('chooseCrewDialog') chooseCrewDialog: BsComponentModalComponent;
  @ViewChild('chooseCrewComponent') chooseCrewComponent: ChooseCrewComponent;
  //@Input() isExpanded = false;
  @Input() library: LibraryDataVM;
  @Input() selectedChipWbsHierarchies: WbsHierarchy[];
  @Input() expanded: Expanded;
  @Input() itemRow: ItemRow;
  @Input() hidden: boolean;
  @Input() tabResize: boolean
  //@Input() item: Item;
  @Input() itemColumnInfos: { fieldName: string; width: string }[]; //optional
  @Input() testItemUniqueItemCode: { exists: (value: string) => boolean };
  @Input() updated$: Observable<ItemUpdate<Item>>;
  @Input() selectedChipCostCenter: CostCenter[];
  @Input() imgSrc: string | ArrayBuffer;
  @Input() labEqData: LabEqAllData;

  @Input("highlightRow") set setHighlightRow(item: Item) {
    if (item) {
      this.onHighlightRow(item);
    }
  }

  @Output() fieldChanged = new EventEmitter<{
    itemRow: ItemRow;
    item: Item | CostItem | GrandCostItem;
    trackableChangeUpdate: TrackableChangeUpdate;
  }>();
  @Output() itemAdded = new EventEmitter<{ itemRow: ItemRow; item: Item | CostItem }>();
  @Output() itemDeleted = new EventEmitter<{ itemRow: ItemRow; item: Item | CostItem }>();
  @Output() itemDuplicated = new EventEmitter<{ itemRow: ItemRow; item: Item | CostItem }>();
  @Output() itemExpandedOrCollapsed = new EventEmitter<{ itemRow: ItemRow; isExpanded: boolean }>();
  @Output() imageTabClick = new EventEmitter<{ itemRow: ItemRow; isExpanded: boolean }>();
  @Output() itemsLoaded = new EventEmitter<{ showLoader: boolean; isImageUploaded: boolean }>();
  @Output() reloadItem = new EventEmitter<ItemRow>();
  
  collapseChildWbsLists: Subject<any> = new Subject();
  backgroundColor = '#FFFFFF';
  fileNameMax = 165;
  memoMax = 1000;
  memo = '';
  file: any;
  imgSrcAvailable: string;
  //public imgSrc: string | ArrayBuffer;
  fileRemoved: boolean;
  public chooseCrewResultSubject = new Subject<{id: string, result: ChooseCrewResult}>();
  public chooseCrewResult$ = this.chooseCrewResultSubject.asObservable();
  private readonly _reader = new FileReader();
  accept = FileHelper.acceptImageExts;
  public menuItems: DropdownItem[] = [];
  private _updatedSubscription: Subscription;

  private _flatWbsTypes: WbsHierarchy[] = [];
  private _wbsHierarchies: WbsHierarchy[] = [];

  get selectedHierWbsTypes(): WbsHierarchy[] {
    this._wbsHierarchies = [];

    if (!this.selectedChipWbsHierarchies) 
        return this._wbsHierarchies;

    this._wbsHierarchies = this.selectedChipWbsHierarchies.filter(wh => wh.wbsTypes.length > 1);

    return this._wbsHierarchies;
  }

  get selectedFlatWbsTypes(): WbsHierarchy[] {
    this._flatWbsTypes = [];

    if (!this.selectedChipWbsHierarchies) 
        return this._flatWbsTypes;
    
    this._flatWbsTypes = this.selectedChipWbsHierarchies.filter(wh => wh.wbsTypes.length <= 1);

    return this._flatWbsTypes;
  }

  constructor(
    private rowHelper: RowHelper,
    private readonly translation: TranslocoService,
    public itemService: CostLibraryItemService,
    private readonly _snackbarService: SnackbarService
  ) {
    //Load the image as URL to display in UI.
    this._reader.onloadend = () => {
      this.imgSrc = this.getSourceFromReader();
    };
    //}, private itemRowService: ItemRowService){}
  }

  private getSourceFromReader(): string {
    if (typeof this._reader.result === 'string') return Object.throwIfUndefined<string>(this._reader.result);

    return '';
  }

  collapseWbsLists(dummy: any) {
    this.collapseChildWbsLists.next(1);
  }

  ngOnChanges(changes: SimpleChanges) {
    //console.log("ItemRowContainerComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
    //if (Object.keys(changes).any(key => key == this.nameof<ItemRowContainerComponent>("itemRow")))
    this.initFromInputs();

    if (changes[nameof<ItemRowContainerComponent>('updated$')]) this.initFromUpdated();

    if (changes['itemRow'] && changes['itemRow'].currentValue) {
      this.menuItems.clear();

      let menuItem = new DropdownItem(this.translation.translate("duplicate"));
      menuItem.key = MoreKeys.Duplicate;
      menuItem.visible = !this.itemRow.isNewRow;
      this.menuItems.push(menuItem);

      menuItem = new DropdownItem(this.translation.translate("delete"));
      menuItem.key = MoreKeys.Delete;
      menuItem.disabled = this.itemRow.pendingDelete;
      this.menuItems.push(menuItem);

      if (this.isExpanded) {
        setTimeout(() => {
          this.setTabsHeights();
          if (this.tabsComp)
            this.tabsComp.selectTab(this.tabsComp.tabs[this.expanded.lastTabIndex]);
        }, 250);
      }
    }
    if (this.tabResize && this.isExpanded) {
       this.onResize();
   }
  }

  ngOnDestroy() {
    this.unsubscribeUpdated();
  }

  // convenient property via getter
  public get item(): Item {
    return this.itemRow ? this.itemRow.item : undefined;
  }

  public translate(key: string, params?: HashMap): string {
    return this.translation.translate("itemRowContainer." + key, params);
  }

  initFromInputs() {}

  unsubscribeUpdated() {
    // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in
    if (this._updatedSubscription) {
      this._updatedSubscription.unsubscribe();
      this._updatedSubscription = undefined;
    }
  }

  initFromUpdated() {
    this.unsubscribeUpdated();

    if (!this.updated$) return;

    this._updatedSubscription = this.updated$.subscribe(
      (update) => {
        if (update.item === this.item) {
          if (update.fieldName === nameof<Item>('id')) {
            this.itemWasCreated();
          }
        }
      },
      (error) => {
        console.log(error);
      }
    );
  }

  get id() {
    return this.item ? `irc${this.item.id}${this.itemRow && this.isExpanded ? 'exp' : ''}` : 'none';
  }

  // Uncomment it if needed.
  // get wbsKeys() {
  //     return this.item && this.item.wbses ? Object.keys(this.item.wbses) : [];
  // }

  get wbsTypes() {
    //console.log(this.library ? "got library" : "no library");
    //console.log(this.library && this.library.wbsTypes ? "got types" : "no types");
    return this.library.wbsTypes;
  }

  get isExpanded(): boolean {
    return this.expanded && this.expanded.itemRow === this.itemRow;
  }

  onExpandCollapseClick() {
    if (this.itemRow.isNewRow || this.itemRow.errorIds.length) {
      return;
    }

    //this.isExpanded = !this.isExpanded;
    //this.selected.item = this.isExpanded ? this.item : null;
    const expanding = !this.expanded.itemRow;
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file || this.imgSrc) {
      this.file = null;
      // Remove file from input and state
      if (fileInput) fileInput.value = '';
      this.imgSrc = '';
    }
   
    if (expanding) {
      //let div = document.getElementById("items-list");
      //let scrollTop = div.scrollTop;
      //this.selected.scrollY = scrollTop;

      //this copy of the itemRow is so we don't expand the itemRow of the item in the list.
      //we only want to expand the item in the form
      //const itemRow = new ItemRow(this.item, this.itemRow.collections, this.itemRow.jobCostCategoryWbsItems);
      //itemRow.isExpanded = true;

      this.expanded.itemRow = this.itemRow;
      //this.expanded.itemRow.isExpanded = true;
      this.rowHelper.hilitingRow = this.item;
      //this.itemRowService.expandedItemRow = this.itemRow;
      this.itemRow.showTheseCostCenters(this.selectedChipCostCenter);
    } else {
      this.rowHelper.hilitingRow = undefined;
      //this.itemRowService.collapsedRow = this.expanded.itemRow;
      //this.expanded.itemRow.isExpanded = false;
      this.expanded.itemRow = null;
      // Remember active tab index
      if (this.tabsComp) {
        for (let i = 0; i < this.tabsComp.tabs.length; i++) {
          if (this.tabsComp.tabs[i].active) {
            this.expanded.lastTabIndex = i;
            break;
          }
        }
      }
      this.itemExpandedOrCollapsed.emit({ itemRow: this.itemRow, isExpanded: false });
    }

    setTimeout(() => {
      const button = document.getElementById(this.id + ':expand-collapse');
      if (button) {
        button.focus();
      }
    }, 0);
  }
  // For UI to store safe URL formatted from thumbnail's Blob

  // downloadFile(imgSrc: string) {
  //   this.itemService.getFile(imgSrc).subscribe(
  //     (data: Blob) => {
  //       const a = document.createElement('a');
  //       a.setAttribute('style', 'display:none;');
  //       document.body.appendChild(a);
  //       a.href = URL.createObjectURL(data);
  //       a.target = '_blank';
  //       a.click();
  //       document.body.removeChild(a);
  //     },
  //     error => console.log('Error downloading file', error)
  //   );
  // }
  onResize() {
    // TODO: Throttle resize events
    if (this.isExpanded) setTimeout(() => this.setTabsHeights(), 250);
  }

  get allCostsCentersAreUnselected(): boolean {
    // Do we have any cost centers?
    if (this.itemRow.collections.costCenters && this.itemRow.collections.costCenters.length > 0) {
      // yes, are no cost item rows being displayed?
      if (this.itemRow.costItems.length === 0) {
        // none are displayed, check if there are any costs for this item
        //const costs = this.itemRow.getCostItemsObject();
        const item = this.itemRow.item;
        if (item && item.costItemsByCode && Object.keys(item.costItemsByCode).length > 0) {
          return true; // filters must all be unselected
        }
      }
    }

    return false;
  }

  private setTabsHeights() {
    let id1 = `${this.id}-tab1content`;
    let id2 = `${this.id}-tab2content`;
    const id3 = `${this.id}-tab3content`;

    if (!this.tabsComp) return;

    const client = window.innerHeight;
    let height = 0;

    //costs tab
    let costdiv = document.getElementById(id1);

    //account for if there is no tab1content
    if (!costdiv) {
      id1 = `${this.id}-nocost`;
      costdiv = document.getElementById(id1);
    }

    //wbs tab
    let wbsdiv = document.getElementById(id2);

    //account for if there is no tab2content
    if (!wbsdiv) {
      id2 = `${this.id}-nowbs`;
      wbsdiv = document.getElementById(id2);
    }
    if (!wbsdiv) {
      id2 = `${this.id}-nowbstypes`;
      wbsdiv = document.getElementById(id2);
    }

    const memodiv = document.getElementById(id3);

    //the active tab div
    let div: HTMLElement = null;

    //only measure the active tab div
    if (this.tabsComp.tabs[0]?.active) {
      div = costdiv;
    } else if (this.tabsComp.tabs[1]?.active) {
      div = wbsdiv;
    } else {
      div = memodiv;
    }

    //measure the active tab
    if (div !== undefined && div !== null) {
      const top = div?.getBoundingClientRect().top;

      //the bottom should be 32 pixels up from the bottom of the interior of the browser window
      height = Math.max(0, client - top - 32);
    }

    //set both tab heights to the measured height
    if (costdiv && div) costdiv.style.height = height + 'px';

    if (wbsdiv && div) wbsdiv.style.height = height + 'px';

    if (memodiv && div) memodiv.style.height = height + 'px';
  }

  setCollapseExpandState(isExpanded: boolean) {
    if (isExpanded) {
      this.expanded.itemRow = this.itemRow;
      //this.expanded.itemRow.isExpanded = true;
    } else {
      //this.expanded.itemRow.isExpanded = false;
      this.expanded.itemRow = null;
    }
  }

  // Uncomment it if needed
  //this is a fix (hack) for angular virtual scroll not refreshing the items list after adding a new item to it
  // refreshLibrary(old: LibraryDataVM): LibraryDataVM {
  //     let lib = new LibraryDataVM();

  //     //duplicate the library
  //     for (const key in old) {
  //         if (old.hasOwnProperty(key)) {
  //             lib[key] = old[key];
  //         }
  //     }

  //     //duplicate the items list
  //     lib.items = [];
  //     for (const key in old.items) {
  //         if (old.items.hasOwnProperty(key)) {
  //             //duplicate the item
  //             let olditem = old.items[key];
  //             let item = new ItemVM();
  //             for (const key2 in olditem) {
  //                 if (olditem.hasOwnProperty(key2)) {
  //                     item[key2] = olditem[key2];
  //                 }
  //             }
  //             lib.items[key] = item;
  //         }
  //     }

  //     return lib;
  // }

  /*
    saveChange(item: Item, field: string) {
        let cell = document.getElementById(this.item.id + "." + field);
        if (cell) {
            let before = this.item[field];
            let after = cell.innerHTML;
            if (before != after) {
                if (!cell.innerText)
                    after = " ";
                after = after.replace(/&lt;/g, "<");
                after = after.replace(/&gt;/g, ">");

                let values = {id: this.item.id};
                values[field] = after;

                //this.changedItemField.emit(values);

                //save to db
                // TODO: Construct JsonPatch from changes
                this.itemUpdateSub = this.itemService.update(values).subscribe(data => {
                    let item = data;

                    console.log("changed " + field + " from \"" + before + "\" to \"" + after + "\"");

                    //test if angular refreshes
                    //this.item[field] = "something completely different";

                    //this.library = this.refreshLibrary(this.library);
                    //this.item = this.library.items.find(i => i.id == this.item.id);

                    //test revert the value
                    //this.item[field] = before;
                },
                error => {
                    //revert the value
                    this.item[field] = before;
                    //TODO: let user know
                    console.log("error updating item " + error);
                });
            }
        }
    }
*/
  // rewrite of saveChanges above to receive changes object
  /*
        saveChange2(item: Item, changes: object) {
            const fieldNamesOfChanges = Object.keys(changes);
            if (fieldNamesOfChanges.length > 0) {
                const values = {id: this.item.id};
                Object.assign(values, changes);
                //save to db
                // Controller's PartialUpdate doesn't return data
                // TODO: Construct JsonPatch from changes before calling new update()
                this.itemUpdateSub = this.itemService.update(values).subscribe(data => {
                    const itemReturned = data;
                    fieldNamesOfChanges.forEach(fieldName => {
                        const before = item[fieldName];
                        const after = changes[fieldName];

                        console.log("changed " + fieldName + " from \"" + before + "\" to \"" + after + "\"");

                        // update the item with the successful change
                        item[fieldName] = after;
                    });
                },
                error => {
                    //revert the value
                    //this.item[field] = before;
                    //TODO: let user know
                    console.log("error updating item " + error);
                });
            }
        }
    */
  moreClicked(key: string) {
    if (key === MoreKeys.Duplicate) {
      // Don't disable menu since duplicate is similar to add and not destructive
      if (this.itemRow && !this.itemRow.hasErrors) {
        this.itemDuplicated.emit({ itemRow: this.itemRow, item: this.item });
      }
    } else if (key === MoreKeys.Delete) {
      this.itemRow.pendingDelete = true;
      this.itemDeleted.emit({ itemRow: this.itemRow, item: this.item });
    }
  }

  focusChanged(itemRow: ItemRow, focused: boolean) {
    this.rowHelper.rowHilited(focused ? itemRow : undefined);
  }

  textFieldChanged(update: {newValue: string, fieldName: string}) {
    
    if (update.fieldName === nameof<Item>('code')) {
       this.item.code = update.newValue;
    } else if (update.fieldName === nameof<Item>('description')) {
       this.item.description = update.newValue;
    }
  }

  // TODO: decide if the ItemsContainer is responsible for talking to the persist layer or if the ItemRowContainer is
  // For now, we are passing it up

  costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, recalcedChanges: RecalcedChanges) {
    itemRow.costItemUpdated(costItem, recalcedChanges);

    const trackableChangeUpdate = new TrackableChangeUpdate(itemRow.id, itemRow.id, itemRow.typeId, recalcedChanges.fieldName);
    trackableChangeUpdate.toValues = recalcedChanges.values;

    this.fieldChanged.emit({ itemRow: itemRow, item: costItem, trackableChangeUpdate: trackableChangeUpdate });
  }

  grandCostItemFieldChanged(itemRow: ItemRow, grandCostItem: GrandCostItem, trackableChangeUpdate: TrackableChangeUpdate) {

    this.fieldChanged.emit({ itemRow: itemRow, item: grandCostItem, trackableChangeUpdate: trackableChangeUpdate });
  }

  itemWasCreated() {
    this.menuItems[0].visible = true;
    this.itemRow.isNewlyAdded = true;
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file || this.imgSrc) {
      this.file = null;
      // Remove file from input and state
      if (fileInput) fileInput.value = '';
      this.imgSrc = '';
    }
  }

  // looks like we will be gwtting rid of this and use the service at the source of the change instaed
  //costItemAdded(itemRow: ItemRow, costType: CostType) {
  // const costItem = new CostItem();
  // costItem.costType = costType;
  // itemRow.item.costs[costType.code] = costItem;

  // this.applyCostItemsChange(itemRow);

  // this.itemAdded.emit({itemRow: itemRow, item: costItem});
  //}

  // looks like we will be gwtting rid of this and use the service at the source of the change instaed
  //costItemRemoved(itemRow: ItemRow, costType: CostType) {
  // const costItemToRemove = itemRow.item.costs[costType.code];
  // delete(itemRow.item.costs[costType.code]);

  //  // TODO save the change to persist
  //  alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${itemRow.item.description}'`);
  //  this.applyCostItemsChange(itemRow);

  //  this.itemDeleted.emit({itemRow: itemRow, item: costItemToRemove});
  //}

  // Uncomment if needed
  // private applyCostItemsChange(itemRow: ItemRow) {
  //     // const costCenters = itemRow.collections.costCenters;
  //     // //const costItems = [];
  //     // //Object.keys(itemRow.item.costs).forEach(key => {
  //     // //    costItems.push(itemRow.item.costs[key]);
  //     // //});

  //     // // TODO: this is a temp  solution
  //     // if (costCenters && costCenters.length) {
  //     //     itemRow.collections.costCenters.forEach( cc => {
  //     //         itemRow.cloneCostsToCostCenter(itemRow.item.costs, cc);
  //     //     });
  //     // }

  //     this.itemRow.loadItemRowCostItems();//costItems);
  // }

  itemFieldChanged(change: { itemRow: ItemRow; item: Item ; trackableChangeUpdate: TrackableChangeUpdate }) {
    //this.fieldChanged.emit({itemRow: itemRow, item: itemRow.item, fieldName: fieldName});
    //this.saveChange2(itemRow.item, values);

    //const values = change['values'];
    const fieldName = change.trackableChangeUpdate.baseChangeFieldName;//values['fieldName'];

    if (fieldName === nameof<Item>('id')) {
      this.itemWasCreated();
      // Relay the message
      this.fieldChanged.emit({ itemRow: change.itemRow, item: change.itemRow.item, trackableChangeUpdate: change.trackableChangeUpdate });
      // TODO: Disable inputs if pending delete/duplicate?
    } else {
      // Reset height, esp. when adding first CT
      if (fieldName === ItemFieldNames.costTypes && this.isExpanded) {
        // A bit faster than others
        setTimeout(() => this.setTabsHeights(), 150);
      }
      // Relay the message
      this.fieldChanged.emit({ itemRow: change.itemRow, item: change.itemRow.item, trackableChangeUpdate: change.trackableChangeUpdate });
    }
  }

  // Uncomment if needed
  // wbsItemAssigned(itemRow: ItemRow, wbsItem: WbsItem) {
  //     itemRow.item.wbses[wbsItem.wbsType.code] = wbsItem;
  //     // just one idea of how to pass this info back
  //     const wbsesFieldName = nameof<Item>("wbses");
  //     const values = {};
  //     const assign = {};
  //     assign[wbsItem.wbsType.code] = wbsItem;
  //     values[wbsesFieldName] = assign;
  //     this.fieldChanged.emit({ itemRow: itemRow, item: itemRow.item, values: values });
  // }

  onMouseEnter() {
    if (!this.isExpanded) this.rowHelper.hoveringRow = this.item;
  }

  onMouseLeave() {
    if (!this.isExpanded) this.rowHelper.hoveringRow = undefined;
  }

  onHighlightRow(row: Item) {
    if(row) {
      this.rowHelper.hoveringRow = row;
    } else {
      this.rowHelper.hoveringRow = undefined;
    }
  }

  get bgColor() {
    if (this.isExpanded) return RowHelperColors.default;
    if (this.rowHelper.isHiliting(this.item)) return RowHelperColors.hilite;
    if (this.rowHelper.isHovering(this.item)) return RowHelperColors.hover;

    return RowHelperColors.default;
  }

  setImageFile(event) {
    const files = event.target.files;
    if (!files || files.length < 1) {
      this.file = null;
      return;
    }

    const file = files[0];
    if (FileHelper.isImageFile(file.name)) this.file = file;
  }

  // File upload
  setFile(event) {
    this.setImageFile(event);
    if (this.file) {
      if (this.file.name.length > this.fileNameMax) {
        this.file = null;
        this.myFileInput.nativeElement.value = '';
        this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.fileNameMax'), SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
      } else {
        // Load image as a base64 encoded URI
        this._reader.readAsDataURL(this.file);
        this.fileRemoved = false;

        const formData: FormData = new FormData();
        formData.append('file', this.file, this.file.name);
        formData.append('Id', this.item.id);
        this.itemsLoaded.emit({ showLoader: true, isImageUploaded: false });
        this.itemService.uploadImageAndUpdateDomain(formData).subscribe(
          (imageId) => {
            // assign the Id to CL item
            this.itemsLoaded.emit({ showLoader: false, isImageUploaded: true });
            if (this.item && imageId) {
              this.item.imageId = imageId;
              if (this.file) {
                this.item.imageName = this.file.name;
              }
              this.itemRow.item.imageId = this.item.imageId;
              this.itemRow.item.imageName = this.item.imageName;

              const index = this.library.items.findIndex((item) => item.id === this.item.id);
              if (this.library.items[index]) {
                this.library.items[index].imageName = this.item.imageName;
                this.library.items[index].imageId = this.item.imageId;
              }
            }
          },
          (error) => {
            // stop spinner on error
            this.itemsLoaded.emit({ showLoader: false, isImageUploaded: false });
            if (error) {
              this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.uploadingImage'), SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
            }
          }
        );
      }
    }
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
    this._snackbarService.show('Cost Library Item', messageType, message, actionType);
  }

  public fileBrowse(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (!this.file) {
      // tslint:disable-next-line: deprecation
      event.stopImmediatePropagation();
      fileInput.click();
    }
  }

  public fileRemove(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file || this.imgSrc) {
      event.stopImmediatePropagation();
      this.file = null;
      // Remove file from input and state
      if (fileInput) fileInput.value = '';
      this.imgSrc = '';
      const formData: FormData = new FormData();
      formData.append('fileId', this.item.imageId);
      formData.append('Id', this.item.id);

      this.itemService.deleteImage(formData).subscribe((result) => {
        this.fileRemoved = true;
        //Remove the Id on removing the Image.
        if (this.item) {
          this.item.imageId = null;
          this.item.imageName = null;
        }
      },
        (error) => {
          if (error) {
            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.deletingImage'), SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
          }
        });
    }
  }

  memoFieldChange() {
    const fieldName = 'memo';
    const oldValue = FieldUtils.getFieldValue(this.item, fieldName);
    const newValue = this.itemRow.memo;
    if (oldValue !== newValue) {
      const trackableChangeUpdate = new TrackableChangeUpdate(this.item.id, this.item.id, this.itemRow.typeId, fieldName, oldValue, newValue);
      this.updateItem(fieldName, this.itemRow.memo, trackableChangeUpdate);
    }
  }

  onAddImageDivClick(event: MouseEvent) {
    if (!this.file && !this.imgSrc) {
      this.fileBrowse(event);
    }
  }

  loadImage() {
    if (this.imageTabClick) {
      this.imageTabClick.emit({ itemRow: this.itemRow, isExpanded: true });
    }
  }

  showCrewSelectionModal(which: {id: string, code: string}){

    if (this.chooseCrewComponent) {
      this.chooseCrewComponent.isCostLibraryAssignment = true;
    }

    if (this.chooseCrewComponent && this.labEqData) {
      this.chooseCrewComponent.id = which.id;
      const laborDatabases = this.labEqData.databases.filter(db => db.type == LabEqType.Labor);
      const laborRateTables = this.labEqData.rateTables.filter(rt => laborDatabases.firstOrDefault(db => db.id === rt.databaseId));
      
      const blankCrew = new LabEqCrewDto();
      
      this.chooseCrewComponent.loadData(
        laborDatabases,
        this.labEqData.trades,
        [blankCrew, ...this.labEqData.crews],
        laborRateTables,
        this.labEqData.rateTableMembers,
        which.code);
    }
    this.chooseCrewDialog.show();
  }

  hideChooseCrew() {
    this.chooseCrewDialog.hide();
  }

  assignChosenCrew(event: ChooseCrewResult){
    this.chooseCrewResultSubject.next({id: this.chooseCrewComponent.id, result: event});
    this.chooseCrewDialog.hide();
  }

  get chooseCrewDialogStyle(): { [key: string]: string } {
    return { width: '800px', left: 'calc(50% - 400px)', height: '500px', top: 'calc(50% - 250px)' };
  }

  private updateItem(fieldName: string, newValue: any, trackableChangeUpdate: TrackableChangeUpdate) {
    const patch = new JsonPatch();
    // replace works for existing ones, use add for new ones
    patch.replace(fieldName, newValue);
    if (this.itemService) {
      this.itemService.update(this.item.id, patch).subscribe(
        (nullReturned) => {
          //console.log("itemService patch succeeded: " + JSON.stringify(patch));
          this.item[fieldName] = newValue;

          this.fieldChanged.emit({ itemRow: this.itemRow, item: this.item, trackableChangeUpdate: trackableChangeUpdate });
          this.itemRow.itemUpdated(fieldName);
        },
        (error) => {
          // TODO: show error state
          // console.log('itemService patch failed: ', error);
          // console.log('     Patch data: ' + JSON.stringify(patch));
          if (error) {
            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.updatingItem'), SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
          }
        }
      );
    }
  }
}
