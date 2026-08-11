import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { EditingUnitRow } from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';

import { BsComboBoxComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-unit-row-expanded',
  templateUrl: './unit-row-expanded.component.html',
  styleUrls: ['./unit-row-expanded.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, BsComboBoxComponent, TextInputComponent, TranslocoPipe],
})
export class UnitRowExpandedComponent implements OnInit {
  @Input() unitRow: EditingUnitRow;
  @Input() isDisabled: boolean;
  @Input() noneUnitSystemId: string;
  @Input() defaultConversionUnits: UnitVM[];
  @Input() targetUnits: UnitVM[];

  @Output() fieldChanges = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {
    this.unitRow.sourceValueLogic.isFloatingPointThrowError = false;
    this.unitRow.sourceValueLogic.validateBlur = () => this.validateSourceValueBlur();
    this.unitRow.targetValueLogic.validateBlur = () => this.validateTargetValueBlur();
  }

  validateSourceValueBlur(): boolean {
    if (!this.unitRow.sourceValueLogic.hasValue) {
      this.unitRow.sourceValueLogic.setValueDirect(1);
    }

    const sourceValueWithParseFloat = this.unitRow.sourceValueLogic.floatingPointValue;

    if (this.unitRow.sourceValueLogic.hasValue && sourceValueWithParseFloat === 0) {
      this.unitRow.sourceValueLogic.setValueDirect(1);
    }

    return true;
  }

  validateTargetValueBlur(): boolean {
    if (!this.unitRow.targetValueLogic.hasValue) {
      this.unitRow.targetValueLogic.setValueDirect(1);
    }

    const targetValueWithParseFloat = this.unitRow.targetValueLogic.floatingPointValue;

    if (this.unitRow.targetValueLogic.hasValue && targetValueWithParseFloat === 0) {
      this.unitRow.targetValueLogic.setValueDirect(1);
    }

    return true;
  }

  updateConversionValues() {
    if (!this.unitRow.isNewUnit) {
      this.fieldChanges.emit();
    }
  }

  onSetConversionUnit(conversionUnitCode: string) {
    this.unitRow.defaultConversionUnitCode = conversionUnitCode;
    this.updateConversionValues();
  }

  onSetTargetUnit(targetUnitId: string) {
    this.unitRow.targetUnitID = targetUnitId;
    this.updateConversionValues();
  }
}
