import { Component, Input, Output, EventEmitter, AfterViewChecked, OnDestroy } from '@angular/core';
import { ChangeType, ConditionCriteria, DataType, DisplayCategory, FieldUtils, FocusHelper, ValuesProvider } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { FilterChangeTypes, FilterChangeEvent, updateConditionTexts, FilterItem } from 'libs/ecui/ui-common/src/lib/components/filters/filter-conditions/filter-source';
import { ViewConditionInfo } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info';
import { EstimateItemNotifier } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-rec-manager';
import { FilterModel } from './filter-model';

@Component({
  selector: 'twineworkspace-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss', '../group-sort/group-sort-panel/group-sort-panel.component.scss']
})
export class FilterPanelComponent implements AfterViewChecked, OnDestroy {
  @Input('allViewConditionInfo') set setAllViewConditionInfo(value: ViewConditionInfo[]) {
    this.loadDetails(value);
  }

  @Input('deleteSortedChip') set setDeleteSortedChip(value: FilterModel) {
    if (value) {
      this.filters.remove(value)
    }
  }

  @Input('isActive') set isActive(newActiveState: boolean) {
    // if activating, set focus
    if (newActiveState && newActiveState !== this.isActiveState) {
      this.focusHelper.requestFocusOnId('addNewFilterButton');
      this.filters.forEach(row=> {
        if(row.isNewRow) {
          this.filters.remove(row);
        }
      })
    }

    this.isActiveState = newActiveState;
    }

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  // private _fieldInfoDisplayCategories: DisplayCategory[] = [];

  // @Input("fieldInfoDisplayCategories") set fieldInfoDisplayCategories(value: DisplayCategory[]) {
  //   this._fieldInfoDisplayCategories = value;
  // }
  // get fieldInfoDisplayCategories():DisplayCategory[] { return this._fieldInfoDisplayCategories; }

//   don't pass in estimate-specific or database specific data,  instead pass in a filterValuesProvider that can get the data in a generic way
//   @Input() units: UnitDto[];
//   @Input() wbsTypes: WbsTypeDto[];
//   @Input() wbses: WbsDto[];
//   @Input() estimateItems: EstimateItem[];
  @Input() filterValuesProvider: ValuesProvider;
  @Input() recTypeId: string;
  @Input() showTrashIcon: boolean;
  @Input() isCssNoBorder = false;
  @Input() label: string;
  @Input() includeMagicLabel = false;
  @Input() alwaysShowLabel = false;

  @Output() conditionsUpdated = new EventEmitter<ViewConditionInfo[]>();
  @Output() editingInfoAdded = new EventEmitter<FilterModel>();
  @Output() editingInfoUpdated = new EventEmitter<[ViewConditionInfo, boolean]>();
  @Output() filterChanged = new EventEmitter<{fcEvent: FilterChangeEvent, changedByUser: boolean}>();
  @Output() filterRemoved = new EventEmitter<FilterModel>();

  private conditions: ViewConditionInfo[];
  private unsubscribe = new Subject<void>();
  private _itemsUpdatedSubscription: Subscription;

  isActiveState = false;
  focusHelper = new FocusHelper();
  filters: FilterModel[] = [];

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  ngOnDestroy() {
    if (this._itemsUpdatedSubscription) {
      this._itemsUpdatedSubscription.unsubscribe();
    }
  }

  // TODO: Uncomment when ready to work
  /*ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        if (propName === "filterValuesProvider" && this.filterValuesProvider) {
          this.valuesMayHaveChanged = this.filterValuesProvider.dataSetHasChanged;
        }
      }
    }
  }

  valuesMayHaveChanged(rowsAdded: boolean, rowsDeleted: boolean, fieldChanged: boolean, fieldName: string): void {
    // TODO: we have to respond to the fact that data changed
  }*/

  // Some filters may be hidden and mess up row numbers, hence filter them out
  get visibleFilters() { return this.filters.filter(fm => !fm.isHidden); }

  get hasNewRow(): boolean {
    return this.filters.any(
      sortItem => sortItem.isNewRow
    );
  }

  constructor(private readonly translation: TranslocoService, /*private readonly filteringService: FilteringService*/
    private eiNotifier: EstimateItemNotifier) {
    // Received when languange changes, data is just the language like en-US
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => updateConditionTexts(this.translation));

    // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => updateConditionTexts(this.translation));

    // Filtering done, so let filters update source
    //this.filteringService.filtered.subscribe(() => this.filters.forEach(filter => filter.copySource()));
    // Estimate items updated, so let filters update source
    this._itemsUpdatedSubscription = this.eiNotifier.itemsUpdated.subscribe((changeType: ChangeType) => {
      // MEPTW-3677: Restrict to Delete
      if (changeType === ChangeType.Delete) {
        this.updateDetails(false, changeType);
      }
    });
  }

  addNewRow() {
    if (!this.hasNewRow) {
      // Default to EqualTo so that new row will be visible for MEPTW-3675
      const condition = new ViewConditionInfo(this.recTypeId, undefined, undefined, DataType.String, ConditionCriteria.EqualTo, "");
      const filter = FilterModel.fromInfo(condition);
      this.filters = [...this.filters, filter];

      filter.isExpanded = true;
      filter.isRowSelected = true;

      setTimeout(() => {
        if (filter.fieldComboBox && filter.fieldComboBox.fieldListButton) {
          filter.fieldComboBox.fieldListButton.input.nativeElement.focus();
        }

        const divSortGroupRow = filter.divRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  updateRow(editingInfo: FilterModel) {
    let index = this.filters.findIndex(x => x.condition.fieldDisplayName === editingInfo.condition.fieldDisplayName && x.id === editingInfo.id)
    if (index === -1) { index = this.filters.findIndex(x => x.isNewRow === true); }
    this.filters[index] = editingInfo;

    //editingInfo.condition.checkAndFixSetOfValuesSourceType();
    // switch (editingInfo.condition.setOfValuesSourceType) {
    //   case SetOfValuesSourceTypes.Unit:
    //     this.updateConditionValuesForUnit(editingInfo, true);
    //     break;
    //   case SetOfValuesSourceTypes.Wbs:
    //     this.updateConditionValuesForWbs(editingInfo, true);
    //     break;
    //   case SetOfValuesSourceTypes.Estimate:
    //     this.updateConditionValuesForEstimateItem(editingInfo);
    //     break;
    // }

    this.loadSetOfValues(editingInfo);

    //Remove the empty data
    const filters = this.filters.filter(entry => !entry.isNewRow);
    const conditions: ViewConditionInfo[] = filters.map(x => x.condition);
    this.conditionsUpdated.emit(conditions);

    editingInfo.name = editingInfo.condition.fieldDisplayName;
    this.editingInfoAdded.emit(editingInfo);

    // Somehow, isExpanded is false and has to manually set
    setTimeout(() => {
      this.filters[index].isExpanded = true;
    }, 250);
  }
    /*
  private updateConditionValuesForUnit(filter: FilterModel, created: boolean) {
    if (this.units) {
      filter.filterSource.checkAll = false;
      if (created) {
        this.units.forEach(un => {
          //filter.condition.setOfValues.push(un.unit)
          filter.filterSource.filterByValueChecked[un.unit] = true;
        });
      }
    }
  }

  private updateConditionValuesForWbs(filter: FilterModel, created: boolean) {
    if (this.wbsTypes) {
      filter.filterSource.checkAll = false;

      if (true) {//created) {
        // fieldName: wbsItemsByCode.UniFormat_3#UniFormat.code
        let tokens = filter.condition.fieldName.split('.');
        tokens = tokens[1].split('#');
        const wbsType = this.wbsTypes.firstOrDefault(wt => wt.code === tokens[0]);

        if (wbsType) {
          filter.filterSource.filterByValueChecked = {};

          const isCode = filter.condition.fieldName.indexOf('.code') !== -1;
          const wbses = this.wbses.filter(wi => wi.workBreakDownTypeId === wbsType.id);
          wbses.forEach(wi => {
              filter.filterSource.filterByValueChecked[isCode ? wi.code : wi.name] = true;
          });

        }
      }
    }
  }

  private updateConditionValuesForEstimateItem(filter: FilterModel) {
    if (this.estimateItems) {
      filter.filterSource.checkAll = false;
      filter.filterSource.filterByValueChecked = {};

      this.estimateItems.forEach(ei => {
        const value = ei.getFieldValue(filter.condition.fieldName);
        const key = value.toString();
        filter.filterSource.filterByValueChecked[key] = true;
      });
    }
  }
*/
  loadSetOfValues(filter: FilterModel) {
    filter.condition.setOfValues = [];
    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach(key => {
        const result = filter.filterSource.filterByValueChecked[key];
        if (result.checked === true)
          filter.condition.setOfValues.push(result.filterValue.value);

      });
    }
  }
  /* TODO: Uncomment when needed
  unloadSetOfValues(filter: FilterModel) {
    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach(key => {
        const checked = filter.condition.setOfValues.any(v => v === key);

        if (filter.filterSource.filterByValueChecked[key] !== undefined)
          filter.filterSource.filterByValueChecked[key].checked = checked;
      });
    }
  }*/

  createFilterSource(filter: FilterModel): FilterItem[]  {
    const filterItems: FilterItem[] = [];
    filter.filterSource.checkAll = false;

    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach(key => {
        const filterItem = new FilterItem();
        filterItem.checked = filter.filterSource.filterByValueChecked[key].checked;
        filterItem.found = true;
        filterItem.value = key;

        filterItem.text = key;
        filterItems.push(filterItem);
      });
    }

    if (filter.condition.dataType === DataType.String)
      filterItems.sort((a: FilterItem, b: FilterItem) => FieldUtils.compareStrings(a.value, b.value))
    else
      filterItems.sort((a: FilterItem, b: FilterItem) => a.value === b.value ? 0 : (a.value < b.value ? -1 : 1));

    return filterItems;
  }

  loadDetails(list : ViewConditionInfo[]) {
    this.filters.clear();
    this.conditions = list;

    if (this.conditions) {
      this.updateDetails(true);
    }
  }

  private updateDetails(add: boolean, changeType?: ChangeType) {
    this.conditions.forEach(vci => {
      const filter = add? FilterModel.fromInfo(vci) : this.filters.mustFind(filter => filter.condition.fieldName === vci.fieldName);

      // switch (vci.setOfValuesSourceType) {
      //   case SetOfValuesSourceTypes.Unit:
      //     this.updateConditionValuesForUnit(filter, false);
      //     break;
      //   case SetOfValuesSourceTypes.Wbs:
      //     this.updateConditionValuesForWbs(filter, false);
      //     break;
      //   case SetOfValuesSourceTypes.Estimate:
      //     this.updateConditionValuesForEstimateItem(filter);
      //     break;
      // }

      filter.filterSource.filterByValueChecked = {};
      const values = this.filterValuesProvider ? this.filterValuesProvider.getValues(vci.fieldName, vci.dataType) : [];
      
      if (vci.setOfValues.length === 0 && values.length > 0) {
        // MEPTW-2927 item 2: Copy values to setOfValues
        values.forEach(value => {
          vci.setOfValues.push(value.value);
          filter.filterSource.filterByValueChecked[value.key] = { checked: true, filterValue: value };
        });
        // And fire event to filter if None
        if (filter.condition.criteria === ConditionCriteria.None) {
          this.filterChanged.emit({fcEvent: new FilterChangeEvent(vci.fieldName, FilterChangeTypes.ItemChecked), changedByUser: false});
        }
      }
      else {
        values.forEach(value => {
          let checked = false;
          if ((add || changeType === ChangeType.Delete) && vci.setOfValues.length) {
            checked = vci.setOfValues.any(v => value.key === v.toString());
          }
          filter.filterSource.filterByValueChecked[value.key] = { checked: checked, filterValue: value };
        });
      }

      if (vci.setOfValues.length === 0) {
        // treat empty list as meaning all checked.  It really never makes sense to uncheck everything and then keep that as a saved condition, it would be
        // a meaningless condition.  We have the same situation in WinEst with Labor/Equip/etc condition checkboxes - if you clear all the checkboxes, it
        // is the same as setting all the checkboxes and vice versa
      } else {
        // Commented out to keep items checked in above
        //this.unloadSetOfValues(filter);
      }

      filter.filterSource.source = this.createFilterSource(filter);
      
      // Not needed if load from saved
      if (add || changeType === ChangeType.Delete) {
        filter.id = Guid.create().toString();
        this.filters.push(filter);
      }
    });
  }

  onFilterChanged(filter: FilterModel, event: FilterChangeEvent) {
    filter.updateCondition();
    this.filterChanged.emit({fcEvent: event, changedByUser: true});
  }
}
