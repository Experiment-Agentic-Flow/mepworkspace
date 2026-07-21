import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { BaseRateColumnRow } from '../../containers/labeqratetable/base-rate-column-row';
import { UserRateColumnRow } from '../../containers/labeqratetable/user-rate-column-row';
import { FieldPath, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import {
  BsCheckBoxComboBoxComponent,
  BsComboBoxComponent,
  InputLabelComponent,
  KeyboardEventKey,
  SelectAllCheckbox,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import {
  BaseRateColumn,
  LabEqDbsFacade,
  LabEqRateTableDto,
  LabEqUserRateColumnType,
  UserRateColumn,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { NgClass } from '@angular/common';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'twineworkspace-labeq-user-rate-column-row',
  templateUrl: './user-rate-column-row.component.html',
  styleUrls: ['./user-rate-column-row.component.scss'],
  imports: [
    TranslocoDirective,
    NgClass,
    InputLabelComponent,
    TextInputComponent,
    BsCheckBoxComboBoxComponent,
    BsComboBoxComponent,
  ],
})
export class LabEqUserRateColumnRowComponent implements OnInit, OnDestroy {
  @Input('allRows') set setAllUserRateColumnRows(value: UserRateColumnRow[]) {
    if (value) {
      this.allUserRateColumnRows = value;
      this.allUserRateColumns = value.map((i) => i.userRateColumn);
      this.allColumns = [...this.allBaseRateColumns, ...this.allUserRateColumns];
    }
  }

  @Input('allBaseRateRows') set setAllBateRateColumnRows(value: BaseRateColumnRow[]) {
    if (value) {
      this.allBaseRateColumns = value.map((i) => i.baseRateColumn);
      this.refreshSumToItemsSource();
      this.allColumns = [...this.allBaseRateColumns, ...this.allUserRateColumns];
    }
  }

  @Input('row') set setUserRateColumnRow(value: UserRateColumnRow) {
    if (value) {
      this.userRateColumnRow = value;
      this.selectedType =
        value.userRateColumn.valueType === this.customRateColumnValueType[1].id
          ? this.customRateColumnValueType[1]
          : this.customRateColumnValueType[0];
      this.selectedRateColumn = this.allColumns.find((i) => i.id === value.userRateColumn.applyTo);
      let allBaseRateAndCustomRateColumns = this.allColumns;
      allBaseRateAndCustomRateColumns.remove(value.userRateColumn); // why???
      this.allBaseRateAndCustomRateColumns = allBaseRateAndCustomRateColumns;
      this.updateSumToColumnName(value.userRateColumn.sumTo);
      if (value.columnPercentLogic) {
        value.columnPercentLogic.value =
          value.userRateColumn.value != null && value.userRateColumn.value !== 0
            ? String(value.userRateColumn.value)
            : '';
      }
    }
  }

  @Output() rowUpdated = new EventEmitter<{ row: UserRateColumnRow; fieldName: string; oldValue?: string }>();
  @Output() rowDeleted = new EventEmitter<{ row: UserRateColumnRow }>();

  userRateColumnRow: UserRateColumnRow = new UserRateColumnRow(new UserRateColumn());
  allUserRateColumnRows: UserRateColumnRow[] = [];
  allUserRateColumns: UserRateColumn[] = [];
  allBaseRateColumnRows: BaseRateColumnRow[] = [];
  allBaseRateColumns: BaseRateColumn[] = [];
  sumToItemsSource: any[] = [];
  checkedBaseRateColumnIds: string[] = [];
  rowlabelTemplate: string;
  customRateColumnValueType: { id: LabEqUserRateColumnType; name: string }[] = [];
  allColumns: any[] = [];
  allBaseRateAndCustomRateColumns: any[] = [];
  selectedType: Object;
  selectedRateColumn: string;
  valueTypeIsPercent = LabEqUserRateColumnType.Percent;

  private translationLanguageChanged: TranslationLanguageChanged;
  private unsubscribe = new Subject<void>();
  readonly nameInputIdPrefix = 'user-rate-column-row-name-';
  readonly bodyDivIdPrefix = 'user-rate-column-row-body-';
  readonly percentRateInputPrefix = 'user-rate-column-percent-rate-';

  constructor(
    public transloco: TranslocoService,
    public labEqDbsFacade: LabEqDbsFacade
  ) {
    if (transloco) {
      this.translationLanguageChanged = new TranslationLanguageChanged(transloco, () => this.languageChanged());
    }

    this.setCustomRateColumnValueTypes();
    this.rowlabelTemplate = this.transloco.translate('fieldDisplayNames.labEqRateTable.userRate');
  }

  ngOnInit() {
    this.labEqDbsFacade.getUpdatedRateTableSettings$
      .pipe(
        filter((updatedRateTable) => !!updatedRateTable),
        takeUntil(this.unsubscribe)
      )
      .subscribe((updatedRateTable) => {
        if (updatedRateTable) {
          updatedRateTable = cloneDeep(updatedRateTable);
          this.allBaseRateColumns = updatedRateTable.baseRateColumns;
          this.refreshSumToItemsSource();
          this.allUserRateColumns = updatedRateTable.userRateColumns;
          this.allBaseRateAndCustomRateColumns = [...this.allBaseRateColumns, ...this.allUserRateColumns];
          this.allColumns = [...this.allBaseRateColumns, ...this.allUserRateColumns];

          this.allBaseRateColumnRows = this.allBaseRateColumns.map((brc) => new BaseRateColumnRow(brc));
          this.allUserRateColumnRows = this.allUserRateColumns.map((urc) => new UserRateColumnRow(urc));

          if (this.userRateColumnRow?.userRateColumn) {
            const ucr = this.userRateColumnRow.userRateColumn;
            const wasExpanded = this.userRateColumnRow.isExpanded;
            const col = this.allUserRateColumnRows.find((i) => i.userRateColumn.id === ucr.id);
            if (col) {
              col.isExpanded = wasExpanded;
              this.setUserRateColumnRow = col;
            }
          }

          this.updateSumToColumnName(this.userRateColumnRow.userRateColumn.sumTo);
          // updatedRateTable.userRateColumns.forEach( ur=> {  // TODO: ur is not used
          this.updateFieldValues(updatedRateTable);
          // })
        }
      });

    this.labEqDbsFacade.getUpdatedRateTable$
      .pipe(
        filter((updatedRateTable) => !!updatedRateTable),
        takeUntil(this.unsubscribe)
      )
      .subscribe((updatedRateTable) => {
        if (updatedRateTable) {
          updatedRateTable = cloneDeep(updatedRateTable);
          this.updateFieldValues(updatedRateTable);
        }
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  updateFieldValues(updatedRateTable: LabEqRateTableDto) {
    this.allUserRateColumnRows = [];
    this.allColumns = [];
    for (let i = 0; i < updatedRateTable.userRateColumns.length; i++) {
      this.allUserRateColumnRows.push(new UserRateColumnRow(updatedRateTable.userRateColumns[i]));
    }
    this.allUserRateColumns = [];
    this.allUserRateColumns = updatedRateTable.userRateColumns;
    this.allColumns = [...updatedRateTable.userRateColumns, ...updatedRateTable.baseRateColumns];
  }

  includeSelectAllOption: SelectAllCheckbox = {
    id: this.transloco.translate('labEqRateTable.customRateSidePanelLabels.allBaseRateColumns'),
    name: this.transloco.translate('labEqRateTable.customRateSidePanelLabels.allBaseRateColumns'),
  };

  rowLabel(userRateColumnRow: UserRateColumnRow): string {
    let index = this.allUserRateColumnRows.indexOf(userRateColumnRow);
    if (index < 0) {
      index = 0;
    } else {
      index++;
    }

    let label = this.rowlabelTemplate.replace('[[index]]', index.toString());
    label += ' - ' + this.userRateColumnRow.name;
    return label;
  }

  trashClicked() {
    if (this.rowDeleted) {
      this.rowDeleted.emit({ row: this.userRateColumnRow });
    }
  }

  changedName() {
    const newName = this.userRateColumnRow.nameLogic.value.trim();
    // this.userRateColumnRow.name = newName;
    const oldValue = this.userRateColumnRow.name;
    const dupName = this.allUserRateColumnRows.find(
      (ucr) => ucr != this.userRateColumnRow && ucr.name.toLowerCase() == newName.toLowerCase()
    );
    if (oldValue !== newName) {
      if (this.rowUpdated) {
        this.rowUpdated.emit({
          row: this.userRateColumnRow,
          fieldName: FieldPath.nameof<UserRateColumnRow>('name'),
          oldValue: oldValue,
        });
      }

      // if the name got trimmed, put the trimmed value back
      if (this.userRateColumnRow.nameLogic.value !== newName) {
        this.userRateColumnRow.nameLogic.value = newName;
      }
    }
    if (oldValue === newName && dupName) {
      this.userRateColumnRow.nameLogic.errorCode = 'nameAlreadyExists2';
    }
  }

  expandOrCollapseRow() {
    this.userRateColumnRow.isExpanded = !this.userRateColumnRow.isExpanded;
    let selectedUR = this.allUserRateColumnRows.find((i) => i.id === this.userRateColumnRow.id);
    if (selectedUR) {
      this.selectedType =
        selectedUR.userRateColumn.valueType === this.customRateColumnValueType[1].id
          ? this.customRateColumnValueType[1]
          : this.customRateColumnValueType[0];
      this.selectedRateColumn = this.allColumns.find((i) => i.id === selectedUR.userRateColumn.applyTo);
      let allBaseRateAndCustomRateColumns = this.allColumns;
      allBaseRateAndCustomRateColumns.remove(selectedUR.userRateColumn);
      this.allBaseRateAndCustomRateColumns = [];
      this.allBaseRateAndCustomRateColumns = allBaseRateAndCustomRateColumns;
      this.updateSumToColumnName(selectedUR.userRateColumn.sumTo);
    }
    setTimeout(() => {
      const divRow = document.getElementById(this.bodyDivIdPrefix + this.userRateColumnRow.id);
      if (divRow) {
        divRow.scrollIntoView();
      }
    }, 0);
  }

  onExpandOrCollapseRowKeypress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  languageChanged() {
    this.userRateColumnRow.nameLogic.localeChanged();
  }

  private setCustomRateColumnValueTypes() {
    this.customRateColumnValueType = [
      {
        id: LabEqUserRateColumnType.Amount,
        name: this.transloco.translate('labEqRateTable.showPercentColumnsAs.amount'),
      },
      {
        id: LabEqUserRateColumnType.Percent,
        name: this.transloco.translate('labEqRateTable.showPercentColumnsAs.percent'),
      },
    ];

    this.selectedType = this.customRateColumnValueType.find(
      (type) => type.id === this.userRateColumnRow?.userRateColumn?.valueType
    );
  }

  columnPercentChanged() {
    const percentLogic = this.userRateColumnRow.columnPercentLogic;
    percentLogic.parseNumberValues(percentLogic.value);
    if (percentLogic.hasError) {
      return;
    }

    const newValue = percentLogic.floatingPointValue;
    if (newValue !== this.userRateColumnRow.userRateColumn.value) {
      this.userRateColumnRow.userRateColumn.value = newValue;
      if (this.rowUpdated) {
        this.rowUpdated.emit({ row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumn>('value') });
      }
    }
  }

  typeChanged(key: string) {
    if (key === undefined) {
      return;
    }
    const type = this.customRateColumnValueType.find((x) => x.id === key);
    if (type.id !== this.userRateColumnRow.userRateColumn.valueType) {
      this.selectedType = type;
      this.userRateColumnRow.userRateColumn.valueType = type.id;
      if (type.id === LabEqUserRateColumnType.Amount) {
        this.userRateColumnRow.userRateColumn.applyTo = '';
        this.selectedRateColumn = undefined;
        this.userRateColumnRow.userRateColumn.value = 0;
        if (this.userRateColumnRow.columnPercentLogic) {
          this.userRateColumnRow.columnPercentLogic.value = '';
        }
      }
      if (this.rowUpdated) {
        this.rowUpdated.emit({ row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumn>('valueType') });
      }
    }
  }

  applyToRateColumnChanged(key: string) {
    if (key === undefined) {
      return;
    }
    const column = this.allColumns.find((x) => x.id === key);
    if (column.id !== this.selectedRateColumn || column.name !== this.selectedRateColumn) {
      this.selectedRateColumn = column.name;
      this.userRateColumnRow.userRateColumn.applyTo = column.id;
      if (this.rowUpdated) {
        this.rowUpdated.emit({ row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumn>('applyTo') });
      }
    }
  }

  allBaseRateColumnChanged(selectedIds: { newValue: string[]; allSelected: boolean }) {
    let checkedBaseRateColumnIds: string[];
    if (selectedIds.allSelected) {
      checkedBaseRateColumnIds = this.allBaseRateColumns.map((column) => column.id);
      this.userRateColumnRow.userRateColumn.applyToEntireColumn = true;
      checkedBaseRateColumnIds.findAndRemove((i) => i === this.includeSelectAllOption.id);
      this.userRateColumnRow.userRateColumn.sumTo = checkedBaseRateColumnIds;
      if (this.rowUpdated) {
        this.rowUpdated.emit({ row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumn>('sumTo') });
      }
    } else {
      if (selectedIds.newValue) {
        checkedBaseRateColumnIds = selectedIds.newValue;
        this.userRateColumnRow.userRateColumn.applyToEntireColumn = false;
        this.userRateColumnRow.userRateColumn.sumTo = checkedBaseRateColumnIds;
        if (this.rowUpdated) {
          this.rowUpdated.emit({ row: this.userRateColumnRow, fieldName: FieldPath.nameof<UserRateColumn>('sumTo') });
        }
      }
    }
  }

  updateSumToColumnName(sumTo: string[]) {
    if (sumTo) {
      this.checkedBaseRateColumnIds = [];
      if (this.allBaseRateColumns) {
        sumTo.forEach((id) => {
          const column = this.allBaseRateColumns.find((ct) => ct.id === id);
          if (column) {
            this.checkedBaseRateColumnIds.push(column.id);
          }
        });
        if (
          this.allBaseRateColumns.length > 0 &&
          this.allBaseRateColumns.length === this.checkedBaseRateColumnIds.length
        ) {
          this.checkedBaseRateColumnIds.push(this.includeSelectAllOption.id);
        }
      }
    }
  }

  private refreshSumToItemsSource(): void {
    this.sumToItemsSource =
      this.allBaseRateColumns.length > 0 ? [this.includeSelectAllOption as any, ...this.allBaseRateColumns] : [];
  }
}
