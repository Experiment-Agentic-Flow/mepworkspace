import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';

@Component({
  selector: 'hcworkspace-units-row-expanded',
  templateUrl: './units-row-expanded.component.html',
  styleUrls: ['./units-row-expanded.component.scss']
})
export class UnitsRowExpandedComponent implements OnInit {
  @Input('unit') unit: EditingUnitRow;
  @Input('isDisabled') isDisabled: boolean;

  @Input('unitSystemId') set setUnitSystemId(value: string) {
    if (value) {
      this.unitSystemId = value;
      this.loadUnitsByUnitSystemAndUnitType();
    }
  }

  @Input('unitTypeId') set setUnitTypeId(value: string) {
    if (value) {
      this.unitTypeId = value;
      this.loadUnitsByUnitType();
      this.loadUnitsByUnitSystemAndUnitType();
    }
  }

  @Output() onFieldChanges = new EventEmitter<any>();

  defaultConversionUnits: UnitVM[] = [];
  targetUnits: UnitVM[] = [];
  unitSystemId: string;
  unitTypeId: string;

  constructor(private unitService: UnitService) {}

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

    let sourceValueWithParseFloat = parseFloat(this.unit.sourceValueLogic.value);

    if (this.unit.sourceValueLogic.hasValue && sourceValueWithParseFloat === 0) {
      this.unit.sourceValueLogic.setValueDirect('1');
    }

    return true;
  }

  validateTargetValueBlur(): boolean {
    if (!this.unit.targetValueLogic.hasValue) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    let targetValueWithParseFloat = parseFloat(this.unit.targetValueLogic.value);

    if (this.unit.targetValueLogic.hasValue && targetValueWithParseFloat === 0) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    return true;
  }

  loadUnitsByUnitSystemAndUnitType() {
    if (this.unitSystemId && this.unitTypeId) {
      this.unitService.getOppositeUnitSystemUnits(this.unitSystemId, this.unitTypeId).subscribe(result => {
        this.defaultConversionUnits = result
          .filter(u => u.id !== this.unit.unit.id)
          .map(dto => {
            const units = new UnitVM();
            units.loadFromDto(dto);
            return units;
          });
      });
    }
  }

  loadUnitsByUnitType() {
    if (this.unitTypeId) {
      this.unitService.getUnitsByUnitType(this.unitTypeId).subscribe(result => {
        this.targetUnits = result
          .filter(u => u.id !== this.unit.unit.id)
          .map(dto => {
            const units = new UnitVM();
            units.loadFromDto(dto);
            return units;
          });
      });
    }
  }

  updateConversionValues() {
    this.onFieldChanges.emit();
  }

  onSetConversionUnit(conversionUnitId: string) {
    this.unit.defaultConversionUnitID = conversionUnitId;
    this.onFieldChanges.emit();
  }

  onSetTargetUnit(targetUnitId: string) {
    this.unit.targetUnitID = targetUnitId;
    this.onFieldChanges.emit();
  }

  numericWithDecimalOnly(event): boolean {
    let patt = /^([0-9.])$/;
    let result = patt.test(event.key);
    return result;
  }
}
