import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';

@Component({
  selector: 'hcworkspace-unit-row-expanded',
  templateUrl: './unit-row-expanded.component.html',
  styleUrls: ['./unit-row-expanded.component.scss']
})
export class UnitRowExpandedComponent implements OnInit {
  @Input('unit') unit: EditingUnitRow;
  @Input('isDisabled') isDisabled: boolean;
  @Input('noneUnitSystemId') noneUnitSystemId: string;
  @Input() defaultConversionUnits: UnitVM[];
  @Input() targetUnits: UnitVM[];

  @Output() onFieldChanges = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {
    if (!this.unit.sourceValueLogic.value) {
      this.unit.sourceValueLogic.value = '1';
    }
    if (!this.unit.targetValueLogic.value) {
      this.unit.targetValueLogic.value = '1';
    }

    this.unit.sourceValueLogic.validateBlur = () => this.validateSourceValueBlur();
    this.unit.targetValueLogic.validateBlur = () => this.validateTargetValueBlur();
  }

  validateSourceValueBlur(): boolean {
    if (!this.unit.sourceValueLogic.hasValue) {
      this.unit.sourceValueLogic.setValueDirect('1');
    }

    let sourceValueWithParseFloat = this.unit.sourceValueLogic.floatingPointValue;

    if (this.unit.sourceValueLogic.hasValue && sourceValueWithParseFloat === 0) {
      this.unit.sourceValueLogic.setValueDirect('1');
    }

    return true;
  }

  validateTargetValueBlur(): boolean {
    if (!this.unit.targetValueLogic.hasValue) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    let targetValueWithParseFloat = this.unit.targetValueLogic.floatingPointValue;

    if (this.unit.targetValueLogic.hasValue && targetValueWithParseFloat === 0) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    return true;
  }

  updateConversionValues() {
    if (!this.unit.isNewUnit) {
      this.onFieldChanges.emit();
    }
  }

  onSetConversionUnit(conversionUnitId: string) {
    this.unit.defaultConversionUnitID = conversionUnitId;
    this.updateConversionValues();
  }

  onSetTargetUnit(targetUnitId: string) {
    this.unit.targetUnitID = targetUnitId;
    this.updateConversionValues();
  }

  numericWithDecimalOnly(event): boolean {
    let patt = /^([0-9.])$/;
    let result = patt.test(event.key);
    return result;
  }
}
