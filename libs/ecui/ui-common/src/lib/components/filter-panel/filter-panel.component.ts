import {
  Component,
  Input,
  Output,
  EventEmitter,
  AfterViewChecked,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  DisplayCategory,
  FieldUtils,
  FocusHelper,
  TranslationLanguageChanged,
  ValuesProvider,
} from '@hcworkspace/ecui/utils-common';
import { ConditionCriteria, ChangeType, DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { Subject, Subscription } from 'rxjs';
import { FilterChangeTypes, FilterChangeEvent } from '@hcworkspace/ecui/ui-common-model';
import { ViewConditionInfo } from '../../view/view-condition-info';
import { FilterModel } from './filter-model';
import { EmptyStateData } from '../empty-state/empty-state-data';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { FilterItem } from '../filters/filter-conditions/filter-item';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { NgClass } from '@angular/common';
import { FilterRowComponent } from './filter-row.component';

@Component({
  selector: 'twineworkspace-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, ClickOnEnterOrSpaceDirective, NgClass, EmptyStateComponent, FilterRowComponent],
})
export class FilterPanelComponent implements AfterViewChecked, OnDestroy {
  @Input('allViewConditionInfo') set setAllViewConditionInfo(value: ViewConditionInfo[]) {
    this.loadDetails(value);
  }

  @Input('deleteSortedChip') set setDeleteSortedChip(value: FilterModel) {
    if (value) {
      this.filters.remove(value);
    }
  }

  @Input() disabled = false;
  @Input() disabledEmptyStateData = new EmptyStateData();

  @Input('isActive') set isActive(newActiveState: boolean) {
    // if activating, set focus
    if (newActiveState && newActiveState !== this.isActiveState) {
      this.focusHelper.requestFocusOnId('addNewFilterButton');
      this.filters.forEach((row) => {
        if (row.isNewRow) {
          this.filters.remove(row);
        }
      });
    }

    this.isActiveState = newActiveState;
  }

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];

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
  @Output() filterChanged = new EventEmitter<{ fcEvent: FilterChangeEvent; changedByUser: boolean }>();
  @Output() filterRemoved = new EventEmitter<FilterModel>();

  private conditions: ViewConditionInfo[];
  private unsubscribe = new Subject<void>();
  private _itemsDeletedSubscription: Subscription;

  isActiveState = false;
  focusHelper = new FocusHelper();
  filters: FilterModel[] = [];
  emptyStateData = new EmptyStateData();
  translationLanguageChanged: TranslationLanguageChanged;

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    if (this._itemsDeletedSubscription) {
      this._itemsDeletedSubscription.unsubscribe();
    }
  }

  // Some filters may be hidden and mess up row numbers, hence filter them out
  get visibleFilters() {
    return this.filters.filter((fm) => !fm.isHidden);
  }

  get hasNewRow(): boolean {
    return this.filters.some((sortItem) => sortItem.isNewRow);
  }

  constructor(private readonly translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();
  }

  languageChanged() {
    this.emptyStateData.title = this.translation.translate('filteringPanel.noFiltersApplied');
    this.emptyStateData.innerText = this.translation.translate('filteringPanel.messageToAddFilter');
  }

  addNewRow() {
    if (!this.hasNewRow) {
      // Default to EqualTo so that new row will be visible for MEPTW-3675
      const condition = new ViewConditionInfo(
        this.recTypeId,
        undefined,
        undefined,
        DataType.String,
        ConditionCriteria.EqualTo,
        ''
      );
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
    let index = this.filters.findIndex(
      (x) => x.condition.fieldDisplayName === editingInfo.condition.fieldDisplayName && x.id === editingInfo.id
    );
    if (index === -1) {
      index = this.filters.findIndex((x) => x.isNewRow === true);
    }
    this.filters[index] = editingInfo;

    this.loadSetOfValues(editingInfo);

    //Remove the empty data
    const filters = this.filters.filter((entry) => !entry.isNewRow);
    const conditions: ViewConditionInfo[] = filters.map((x) => x.condition);
    this.conditionsUpdated.emit(conditions);

    editingInfo.name = editingInfo.condition.fieldDisplayName;
    this.editingInfoAdded.emit(editingInfo);

    // Somehow, isExpanded is false and has to manually set
    setTimeout(() => {
      this.filters[index].isExpanded = true;
    }, 250);
  }

  loadSetOfValues(filter: FilterModel) {
    filter.condition.setOfValues = [];
    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach((key) => {
        const result = filter.filterSource.filterByValueChecked[key];
        if (result.checked === true) {
          filter.condition.setOfValues.push(result.filterValue.value);
        }
      });
    }
  }

  createFilterSource(filter: FilterModel): FilterItem[] {
    const filterItems: FilterItem[] = [];
    filter.filterSource.checkAll = false;

    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach((key) => {
        const filterItem = new FilterItem();
        filterItem.checked = filter.filterSource.filterByValueChecked[key].checked;
        filterItem.found = true;
        filterItem.value = key;

        filterItem.text = key;
        filterItems.push(filterItem);
      });
    }

    if (filter.condition.dataType === DataType.String) {
      filterItems.sort((a: FilterItem, b: FilterItem) => FieldUtils.compareStrings(a.value, b.value));
    } else {
      filterItems.sort((a: FilterItem, b: FilterItem) => (a.value === b.value ? 0 : a.value < b.value ? -1 : 1));
    }

    return filterItems;
  }

  loadDetails(list: ViewConditionInfo[]) {
    this.filters.clear();
    this.conditions = list;

    if (this.conditions) {
      this.updateDetails(true);
    }
  }

  private updateDetails(add: boolean, changeType?: ChangeType) {
    this.conditions.forEach((vci) => {
      const filter = add
        ? FilterModel.fromInfo(vci)
        : this.filters.mustFind((filter) => filter.condition.fieldName === vci.fieldName);
      filter.filterSource.filterByValueChecked = {};
      const values = this.filterValuesProvider ? this.filterValuesProvider.getValues(vci.fieldName, vci.dataType) : [];

      if (vci.setOfValues.length === 0 && values.length > 0) {
        // MEPTW-2927 item 2: Copy values to setOfValues
        values.forEach((value) => {
          vci.setOfValues.push(value.value);
          filter.filterSource.filterByValueChecked[value.key] = { checked: true, filterValue: value };
        });
        // And fire event to filter if None
        if (filter.condition.criteria === ConditionCriteria.None) {
          this.filterChanged.emit({
            fcEvent: new FilterChangeEvent(vci.fieldName, FilterChangeTypes.ItemChecked),
            changedByUser: false,
          });
        }
      } else {
        values.forEach((value) => {
          let checked = false;
          if ((add || changeType === ChangeType.Delete) && vci.setOfValues.length) {
            checked = vci.setOfValues.some((v) => value.key === v.toString());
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
    this.filterChanged.emit({ fcEvent: event, changedByUser: true });
  }
}
