import { Component, Input, Output, EventEmitter, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Guid } from 'guid-typescript';
import { DataTypeUtils, DisplayCategory, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { FilterModel } from './filter-model';
import { FilterItem } from '../../components/filters/filter-conditions/filter-item';
import { FilterChangeEvent, FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';
import { FieldListDropdownComponent } from '../../components/field-list-dropdown/field-list-dropdown.component';
import { FieldChooserFieldInfo } from '../../components/field-list/field-chooser-field-info';
import { KeyboardEventKey } from '../../components/common/keyboard';
import { ViewConditionInfo } from '../../view/view-condition-info';
import { NgStyle, NgClass } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { FieldListDropdownComponent as FieldListDropdownComponent_1 } from '../field-list-dropdown/field-list-dropdown.component';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { InnerFilterComponent } from '../filters/inner-filter.component/inner-filter.component';

@Component({
  selector: 'twineworkspace-filter-row',
  templateUrl: './filter-row.component.html',
  styleUrls: ['./filter-row.component.scss', '../group-sort/group-sort-row/group-sort-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    NgStyle,
    TranslocoDirective,
    FieldListDropdownComponent_1,
    ClickOnEnterOrSpaceDirective,
    NgClass,
    InnerFilterComponent,
  ],
})
export class FilterRowComponent {
  @ViewChild('fieldListDropdownPanel', { static: false })
  set setFieldListDropdownPanel(value: FieldListDropdownComponent) {
    if (this.editingInfo) {
      this.editingInfo.fieldComboBox = value;
    }
  }

  @Input('editingInfo') set setEditingInfo(value: FilterModel) {
    if (value) {
      this.editingInfo = value;
    }
  }

  @Input('allEditingInfo') set setAllEditingInfo(value: FilterModel[]) {
    if (value) {
      this.allEditingInfo = value;
      // MEPTW-3215 Should not allow already selected Items
      this.disabledMembers = value.filter((x) => !x.isNewRow).map((entry) => entry.condition.fieldName);
    }
  }

  @Input('divRow') set setDivRow(value: HTMLElement) {
    if (value) {
      this.editingInfo.divRow = value;
    }
  }

  @Input() row: number;
  @Input() showTrashIcon = false;
  @Input() isCssNoBorder = false;
  @Input() label: string;
  @Input() includeMagicLabel = false;
  @Input() alwaysShowLabel = false;
  isActiveState = false;

  @Input('isActiveState') set isActive(newActiveState: boolean) {
    this.isActiveState = newActiveState;
    if (this.isActiveState) {
      this.sort();
    }
  }

  @Output() filterCreated = new EventEmitter<FilterModel>();
  @Output() andToggled = new EventEmitter<boolean>();
  @Output() filterChanged = new EventEmitter<FilterChangeEvent>();
  @Output() filterRemoved = new EventEmitter<FilterModel>();

  disabledMembers: string[] = [];
  editingInfo: FilterModel;
  allEditingInfo: FilterModel[];

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  // private _fieldInfoDisplayCategories: DisplayCategory[] = [];

  // @Input("fieldInfoDisplayCategories") set fieldInfoDisplayCategories(value: DisplayCategory[]) {
  //   this._fieldInfoDisplayCategories = value;
  // }
  // get fieldInfoDisplayCategories():DisplayCategory[] { return this._fieldInfoDisplayCategories; }

  onFieldSelection(selectedField: FieldChooserFieldInfo) {
    if (!this.isDisabled && this.editingInfo.isNewRow) {
      this.editingInfo.isCreateSave = true;
      this.editingInfo.isRowSelected = true;
      this.editingInfo.id = Guid.create().toString();

      const selectedFieldData: FieldInfo = this.fieldInfoDisplayCategories
        .find((x) => x.categoryName === selectedField.headerName)
        .members.find((x) => x.fieldDisplayName === selectedField.displayName);

      this.generateFilter(selectedFieldData);
      setTimeout(() => {
        const elem = document.getElementById('expandCollapseIcon-' + this.editingInfo.name);
        if (elem) {
          elem.focus();
        }
      }, 0);
    }
  }

  get isDisabled(): boolean {
    if (this.editingInfo.isNewRow) {
      return this.editingInfo.isCreateSave;
    }
    return false;
  }
  get isEditable(): boolean {
    return this.editingInfo.isNewRow;
  }

  expandOrCollapseRowInfo() {
    if (!this.isDisabled) {
      this.sort();
      this.editingInfo.isExpanded = !this.editingInfo.isExpanded;

      setTimeout(() => {
        const divSortGroupRow = this.editingInfo.divRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  onExpandorCollapseRowInfoKeypress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  private generateFilter(selectedFieldData: FieldInfo) {
    this.assignFrom(selectedFieldData);
    this.filterCreated.emit(this.editingInfo);
  }

  private assignFrom(selectedFieldData: FieldInfo) {
    this.editingInfo.filterSource.textName = this.editingInfo.condition.fieldName = selectedFieldData.fieldName;
    this.editingInfo.condition.fieldDisplayName = selectedFieldData.fieldDisplayName;
    const prevDataType = this.editingInfo.condition.dataType;
    this.editingInfo.condition.dataType = selectedFieldData.dataType;
    this.updateValuesOnDataTypeChange(this.editingInfo.condition, prevDataType);
  }

  // when we switch fields and the new field has a diff dataType, the value and value2
  // will be useless.  So fix the value and value2 to be reasonable default data
  updateValuesOnDataTypeChange(condition: ViewConditionInfo, oldDataType: DataType): void {
    // if we change the DataType, try to fixup the value and value2
    if (oldDataType != condition.dataType) {
      const typeofOld = DataTypeUtils.typeofTextFromDataType(oldDataType);
      if (typeofOld) {
        if (typeof condition.value === typeofOld) {
          condition.value = DataTypeUtils.defaultValueFromDataType(condition.dataType);
        }
        if (typeof condition.value2 === typeofOld) {
          condition.value2 = DataTypeUtils.defaultValueFromDataType(condition.dataType);
        }
      }
    } else if (condition.dataType == DataType.Date) {
      if (condition.value && !(condition.value instanceof Date)) {
        condition.value = new Date();
      }
      if (condition.value2 && !(condition.value2 instanceof Date)) {
        condition.value2 = new Date();
      }
    }
  }

  toggleAnd() {
    const oldValue = this.editingInfo.condition.booleanOr;
    this.editingInfo.condition.booleanOr = !this.editingInfo.condition.booleanOr;
    this.andToggled.emit(oldValue);
  }

  onFilterChanged(evt: FilterChangeEvent) {
    let entry: any;
    switch (evt.changeType) {
      case FilterChangeTypes.ClearAll:
        Object.keys(this.editingInfo.filterSource.filterByValueChecked).forEach((key) => {
          const e = this.editingInfo.filterSource.filterByValueChecked[key];
          if (e) {
            e.checked = false;
          }
        });
        this.updateSetOfValues(this.editingInfo);
        break;
      case FilterChangeTypes.SelectAll:
        Object.keys(this.editingInfo.filterSource.filterByValueChecked).forEach((key) => {
          const e = this.editingInfo.filterSource.filterByValueChecked[key];
          if (e) {
            e.checked = true;
          }
        });
        this.updateSetOfValues(this.editingInfo);
        break;
      case FilterChangeTypes.ItemUnchecked:
        entry = this.editingInfo.filterSource.filterByValueChecked[evt.data.changed];
        if (entry) {
          entry.checked = false;
        }

        this.updateSetOfValues(this.editingInfo);
        break;
      case FilterChangeTypes.ItemChecked:
        entry = this.editingInfo.filterSource.filterByValueChecked[evt.data.changed];
        if (entry) {
          entry.checked = true;
        }
        this.updateSetOfValues(this.editingInfo);
        break;
      case FilterChangeTypes.ConditionChanged:
        break;
    }
    this.filterChanged.emit(evt);
  }

  updateSetOfValues(filter: FilterModel) {
    filter.condition.setOfValues = [];
    if (filter.filterSource.filterByValueChecked) {
      Object.keys(filter.filterSource.filterByValueChecked).forEach((key) => {
        const result = filter.filterSource.filterByValueChecked[key];
        if (result && result.checked === true) {
          filter.condition.setOfValues.push(result.filterValue.value);
        }
      });
    }
  }

  sort() {
    setTimeout(() => {
      if (this.editingInfo.condition.dataType === DataType.String) {
        this.editingInfo.filterSource.dispalySource.sort((a: FilterItem, b: FilterItem) => {
          let cmp = Number(b.checked) - Number(a.checked);

          if (cmp === 0) {
            cmp = FieldUtils.compareStrings(a.value, b.value);
          }

          return cmp;
        });
      } else {
        this.editingInfo.filterSource.dispalySource.sort((a: FilterItem, b: FilterItem) => {
          let cmp = Number(b.checked) - Number(a.checked);

          if (cmp === 0) {
            cmp = a.value === b.value ? 0 : a.value < b.value ? -1 : 1;
          }
          return cmp;
        });
      }
    }, 0);
  }
}
