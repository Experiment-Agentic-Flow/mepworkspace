import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BaseRateColumnRow } from '../../containers/labeqratetable/base-rate-column-row';
import { BaseRateColumn } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

import { TextInputComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-labeq-base-rate-column-row',
  templateUrl: './base-rate-column-row.component.html',
  styleUrls: ['./base-rate-column-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TextInputComponent],
})
export class LabEqBaseRateColumnRowComponent {
  @Input('row') set setBaseRateColumnRow(value: BaseRateColumnRow) {
    if (value) {
      this.baseRateColumnRow = value;
    }
  }

  @Input('allRows') set setAllBaseRateColumnRows(value: BaseRateColumnRow[]) {
    if (value) {
      this.allBaseRateColumnRows = value;
    }
  }

  @Output() rowUpdated = new EventEmitter<{ row: BaseRateColumnRow; fieldName: string; oldValue: string }>();
  @Output() rowDeleted = new EventEmitter<{ row: BaseRateColumnRow }>();

  baseRateColumnRow: BaseRateColumnRow = new BaseRateColumnRow(new BaseRateColumn());
  allBaseRateColumnRows: BaseRateColumnRow[] = [];
  rowlabelTemplate: string;
  readonly nameInputIdPrefix = 'base-rate-column-row-name-';
  readonly bodyDivIdPrefix = 'base-rate-column-row-body-';

  constructor(public transloco: TranslocoService) {
    this.rowlabelTemplate = this.transloco.translate('fieldDisplayNames.labEqRateTable.baseRate');
  }

  rowLabel(baseRateColumnRow: BaseRateColumnRow): string {
    let index = this.allBaseRateColumnRows.indexOf(baseRateColumnRow);
    if (index < 0) {
      index = 0;
    } else {
      index++;
    }

    let label = this.rowlabelTemplate.replace('[[index]]', index.toString());
    label += ' - ' + this.baseRateColumnRow.name;
    return label;
  }

  trashClicked() {
    if (this.rowDeleted) {
      this.rowDeleted.emit({ row: this.baseRateColumnRow });
    }
  }

  changedName() {
    const newName = this.baseRateColumnRow.nameLogic.value.trim();
    const oldValue = this.baseRateColumnRow.name;
    const dupName = this.allBaseRateColumnRows.find(
      (bcr) => bcr != this.baseRateColumnRow && bcr.name.toLowerCase() == newName.toLowerCase()
    );
    if (oldValue !== newName) {
      if (this.rowUpdated) {
        this.rowUpdated.emit({
          row: this.baseRateColumnRow,
          fieldName: FieldPath.nameof<BaseRateColumnRow>('name'),
          oldValue: oldValue,
        });
      }

      if (this.baseRateColumnRow.nameLogic.value !== newName) {
        this.baseRateColumnRow.nameLogic.value = newName;
      }
    }

    if (oldValue === newName && dupName) {
      this.baseRateColumnRow.nameLogic.errorCode = 'nameAlreadyExists2';
    }
  }
}
