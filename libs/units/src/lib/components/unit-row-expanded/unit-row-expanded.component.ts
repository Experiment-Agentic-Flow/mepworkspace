import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Unit as UnitVM } from 'libs/units/src/lib/models/viewmodel/unit';
import { EditingUnitRow } from '../../models/units-model';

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
    this.unit.sourceValueLogic.isFloatingPointThrowError = false;
    this.unit.sourceValueLogic.validateBlur = () => this.validateSourceValueBlur();
    this.unit.targetValueLogic.validateBlur = () => this.validateTargetValueBlur();
  }

  validateSourceValueBlur(): boolean {
    if (!this.unit.sourceValueLogic.hasValue) {
      this.unit.sourceValueLogic.setValueDirect(1);
    }

    let sourceValueWithParseFloat = this.unit.sourceValueLogic.floatingPointValue;

    if (this.unit.sourceValueLogic.hasValue && sourceValueWithParseFloat === 0) {
      this.unit.sourceValueLogic.setValueDirect(1);
    }

    return true;
  }

  validateTargetValueBlur(): boolean {
    if (!this.unit.targetValueLogic.hasValue) {
      this.unit.targetValueLogic.setValueDirect(1);
    }

    let targetValueWithParseFloat = this.unit.targetValueLogic.floatingPointValue;

    if (this.unit.targetValueLogic.hasValue && targetValueWithParseFloat === 0) {
      this.unit.targetValueLogic.setValueDirect(1);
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
    var charCode = (event.which) ? event.which : event.keyCode;
    if (charCode != 46 && charCode > 31
      && (charCode < 48 || charCode > 57))
       return false;

    return true;
  }
}
