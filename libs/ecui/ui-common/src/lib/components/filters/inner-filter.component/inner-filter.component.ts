import { Component, Input, Output, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { FilterSource, FilterChangeEvent, FilterItem, FilterChangeTypes } from '../filter-conditions/filter-source';
import { DataType, DataTypeUtils, FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { FilterConditionTypes, FilterConditionTypeUtils, NoneCondition } from '../filter-conditions/filter-conditions';
import { KeyboardEventKey } from '../../common/keyboard';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'inner-filter',
  templateUrl: './inner-filter.component.html',
  styleUrls: ['../filter-combobox-component/filter-combobox-component.css']
})
export class InnerFilterComponent implements OnInit, OnDestroy{
  @Input() id: string;
  @Input() filterSource: FilterSource;
  @Input() selectedOptionsToFilter: any[] = new Array();
  // Fix MEPTW-1392: Backup for checked items to be used in next dropdown
  @Input() backupItems: string[];
  // For callers like filter-row to handle filter changes like checking a box or clearing all boxes
  // Also used to control UI (layout and style)
  @Input() notifyFilterChanged = false;
  @Input('isActiveState') set isActiveState(newActiveState: boolean) {
    this.isActive = newActiveState;
    if(this.isActive) {
      this.clearSearch();
    }
  }  
    
  @Output() filterChanged = new EventEmitter<FilterChangeEvent>();

  showFilterOptions = false;
  showFilterCondition = true;
  // These can be in FS tied to prop type
  condition = new NoneCondition();
  conditions: {id: string, name: string}[] = [];
  isActive: boolean;

  // Input to find items
  private _input = "";
  get input(){ return this._input; }
  set input(value: string) {
    if (value.length > 0)
        value = value.trim();
    if (value.length === 0) {
      this.clearSearch();
      return;
    }

    this._input = value;
    this.filterSource.findItems(FieldUtils.toLocaleLowerCase(value));
  }

  get hasItems(): boolean {
    if (this._input.length > 0) return this.filterSource.foundItems.length > 0;
    return this.filterSource.dispalySource.length > 0; 
  }

  constructor(translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  languageChanged() {
    this.createConditions();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  ngOnInit() {
    this.filterSource.initDisplaySource();
    // Check all boxes by default?
    if (this.filterSource.checkAll) {
      this.batching = true;
      this.filterSource.dispalySource.forEach(f => {
        if (!f.checked) this.filterChecked(f);
      });
      this.batching = false;
    }

    if (this.filterSource.useCondition)
        this.createConditions();
  }

  get hideFilterByValue(): boolean {
    if (!this.filterSource.useValue || this.filterSource.dataType === DataType.Boolean)
        return true;
  
    return this.filterSource.conditionId !== "None";
  }

  private createConditions() {
    if (!this.filterSource)
        return;

    this.conditions.clear();
/*
        const keys = Object.keys(FilterConditionTypeUtils.filterConditionInfos);
    const none = keys[0];
        let condInfo = FilterConditionTypeUtils.filterConditionInfos[none];
    this.conditions.push({ id: none, name: condInfo.text });

    // Add 2 nullables if applicable
    if (this.filterSource.isDataNullable) {
      [1, 2].forEach(ix => {
        let key = keys[ix];
                condInfo = FilterConditionTypeUtils.filterConditionInfos[key];
        this.conditions.push({ id: key, name: condInfo.text });
      });
    }

    // Then mine
    if (this.filterSource.dataType != ConditionDateTypes.Boolean) {
            for (let key in FilterConditionTypeUtils.filterConditionInfos){
                condInfo = FilterConditionTypeUtils.filterConditionInfos[key];
        if (condInfo.dataType == this.filterSource.dataType) {
          this.conditions.push({ id: key, name: condInfo.text });
        }
      }
    } else {
            ['Equal', 'NotEqual'].forEach(key => this.conditions.push({id: key, name: fc.filterConditionInfos[key].text}));
        }
*/
  const emptyKey = FilterConditionTypeUtils.getTypeAsString(FilterConditionTypes.Empty);
  const notEmptyKey = FilterConditionTypeUtils.getTypeAsString(FilterConditionTypes.NotEmpty);
  
  // build a list of the possible conditions for a given type as documente here: https://docs.google.com/spreadsheets/d/16CokUTu6nNKp4fMaRMmnLveXQnJy4WAPRlSPUyLjNtM/edit#gid=0
  
  // tslint:disable-next-line: forin
  for (const key in FilterConditionTypeUtils.filterConditionInfos) {
      const filterCondInfo = FilterConditionTypeUtils.filterConditionInfos[key];
      
      // we don't include Empty and IsEmpty in certain cases
      if (key === emptyKey || key === notEmptyKey) {

          // when not isDataNullable
          if (!this.filterSource.isDataNullable)
              continue;
          
          // when boolean
          if (this.filterSource.dataType === DataType.Boolean)
              continue;
      }
      
      if (DataTypeUtils.dataTypeMatchesMask(this.filterSource.dataType, filterCondInfo.dataTypeMask)) {
          this.conditions.push({ id: key, name: filterCondInfo.text });
      }
    }

    this.createCondition(this.filterSource.conditionId);
  }

  // Any custom check boxes clicked?

  filterChecked(filter: FilterItem) {
    filter.checked = !filter.checked;
    this.ccbClicked = true;
    const data = this.batching? undefined : { oldValue: this.filterSource.getCheckedValues(), changed: filter.value };

    if (!this.selectedOptionsToFilter) {
      this.selectedOptionsToFilter = [];
    }

    if (filter.checked) {
      this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.filterSource.displayName });
    } else {
      for (let i = 0; i <= this.selectedOptionsToFilter.length - 1; i++) {
        if (this.selectedOptionsToFilter[i].filterItem.checked === false) {
          this.selectedOptionsToFilter.splice(i, 1);
          break;
        }
      }
    }

    if (!this.batching)
      this.emitFilterChange(filter.checked ? FilterChangeTypes.ItemChecked : FilterChangeTypes.ItemUnchecked, data);
  }

  onKeyDownFilter(event: KeyboardEvent, item: HTMLElement) {
    if (event.key === KeyboardEventKey.ArrowDown || event.key === KeyboardEventKey.ArrowUp) {
      event.stopPropagation();
      event.preventDefault();
      // Keyb nav
      const sib = event.key === KeyboardEventKey.ArrowDown? item.nextSibling : item.previousSibling;
      if (sib !== null && sib instanceof HTMLLIElement) (sib as HTMLElement).focus();
    }
  }

  onKeyUpFilterChecked(event: KeyboardEvent, filter: FilterItem) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.filterChecked(filter);
    }
  }

  /* What is it for?
    searchfunction(x: any, filter: FilterItem) {
        return x.filterItem.value.toString().trim() == filter.value.toString().trim() && x.columnName === this.filterSource.displayName;
    }*/

  onExpandCollapseClick() {
    if (!this.notifyFilterChanged)
        this.showFilterOptions = !this.showFilterOptions;
  }

  private emitFilterChange(type: FilterChangeTypes, data?: any) {
    if (this.notifyFilterChanged) {
      const evt = new FilterChangeEvent(this.filterSource.columnName, type);
      evt.data = data;
      this.filterChanged.emit(evt);
    }
  }

  // Select all in foundItems
  selectAll() {
    const data = { oldValue: this.filterSource.getCheckedValues() };
    this.batching = true;
    this.filterSource.foundItems.forEach(filter => {
      if (!filter.checked) this.filterChecked(filter);
    });

    this.batching = false;
    this.emitFilterChange(FilterChangeTypes.SelectAll, data);
  }

  // It just clears all checked in foundItems (and doesn't search)
  clearFilterOption() {
    const data = { oldValue: this.filterSource.getCheckedValues() };
    this.batching = true;
    this.filterSource.foundItems.forEach(i => {
      if (i.checked) this.filterChecked(i);
    });
    this.batching = false;
    this.emitFilterChange(FilterChangeTypes.ClearAll, data);
  }

  // This handler is needed since custom-checkbox uses span in place of checkbox, and Bootstrap 4 treats clicking on the span as clicking outside the checkbox, hence closing the dropdown
  onClick(event: MouseEvent) {
    if (this.ccbClicked) {
      // Stop the event to keep dropdown showing
      // TODO: Don't do it for single select
      event.stopPropagation();
      // Clear it for next click
      this.ccbClicked = false;
      event.preventDefault();
    }
  }

  setClearAndFocus() {
    this.clearSearch();
    // Input has focus when clicking clear, so give time for focusout to finish
    const elem = document.getElementById(`${this.id}-value-input`) as HTMLInputElement;
    if (elem) elem.focus();
  }

  // Clear checked IN dispalySource
  clearSearch() {
    this._input = "";
    if (this.filterSource) {
      this.filterSource.dispalySource.forEach(i => i.found = true);
      this.filterSource.updateFoundItems();
    }
  }

  // Filter by Condition
  toggleCondition() {
    this.showFilterCondition = !this.showFilterCondition;
  }

  onCondChanged(selected: { id: string; name: string }) {
    const data = { oldValue: this.filterSource.condition }
    this.filterSource.conditionId = selected.id;
    this.createCondition(selected.id);
    this.emitFilterChange(FilterChangeTypes.ConditionChanged, data);
  }

  private createCondition(key: string, copyValue: boolean = true) {
    const info = FilterConditionTypeUtils.filterConditionInfos[key];
    const filterConditionInfo = info.factory();
    if (this.filterSource.condition) {
      filterConditionInfo.input1 = this.filterSource.condition.input1;
      filterConditionInfo.input2 = this.filterSource.condition.input2;
    }
    this.filterSource.condition = filterConditionInfo;
    if (copyValue) {
      // MEPTW-2421: Copy only if values are valid
      if (this.filterSource.conditionValue) this.filterSource.condition.input1 = this.filterSource.conditionValue;
      if (this.filterSource.conditionValue2) this.filterSource.condition.input2 = this.filterSource.conditionValue2;
    }
  }

  onCondInputChanged(which: number) {
    const data = {which: which, oldValue: undefined};
    if (which === 1) {
      data.oldValue = this.filterSource.conditionValue;
      this.filterSource.conditionValue = this.filterSource.condition.input1;
    }
    else if (which === 2) {
      data.oldValue = this.filterSource.conditionValue2;
      this.filterSource.conditionValue2 = this.filterSource.condition.input2;
    }
    this.emitFilterChange(FilterChangeTypes.ConditionInputChanged, data);
  }
  // End of Filter by Condition

  private translationLanguageChanged: TranslationLanguageChanged;
  private ccbClicked = false;
  private batching = false;
}
