import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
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

  constructor(private unitsFacade: UnitsFacade, private unitService: UnitService) { }

  ngOnInit() {
  }

  loadUnitsByUnitSystemAndUnitType() {
    if (this.unitSystemId && this.unitTypeId) {
      this.unitService
        .getOppositeUnitSystemUnits(this.unitSystemId, this.unitTypeId)
        .subscribe(result => {
          this.defaultConversionUnits = result.filter(u => u.id !== this.unit.unit.id).map(dto => {
            const units = new UnitVM();
            units.loadFromDto(dto);
            return units;
          });
        });
    }
  }

  loadUnitsByUnitType() {
    if (this.unitTypeId) {
      this.unitService
        .getUnitsByUnitType(this.unitTypeId)
        .subscribe(result => {
          this.targetUnits = result.filter(u => u.id !== this.unit.unit.id).map(dto => {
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
