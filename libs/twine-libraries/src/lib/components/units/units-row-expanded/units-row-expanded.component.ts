import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';

@Component({
  selector: 'hcworkspace-units-row-expanded',
  templateUrl: './units-row-expanded.component.html',
  styleUrls: ['./units-row-expanded.component.scss']
})
export class UnitsRowExpandedComponent implements OnInit {
  @Input('unit') set setUnit(value: EditingUnitRow) {
    if (value != null) {
      this.unit = value;
      this.convertDisableValue.setInitialValue(value.unitText);
    }
  }
  @Output() onConversionValues = new EventEmitter<any>();

  public convertDisableValue = new TextInputLogic();
  defaultConversionUnits: UnitVM[] = [];
  targetUnits: UnitVM[] = [];
  unit: EditingUnitRow;
  isExpanded: boolean = true;

  constructor(private unitsFacade: UnitsFacade, private unitService: UnitService) {}

  ngOnInit() {
    this.unitService
      .getOppositeUnitSystemUnits(this.unit.unit.unitSystemId, this.unit.unit.unitTypeId)
      .subscribe(result => {
        this.defaultConversionUnits = result.map(dto => {
          const units = new UnitVM();
          units.loadFromDto(dto);
          return units;
        });
      });

    this.unitService
      .getUnitsByUnitTypeAndSystem(this.unit.unit.unitSystemId, this.unit.unit.unitTypeId)
      .subscribe(result => {
        this.targetUnits = result.map(dto => {
          const units = new UnitVM();
          units.loadFromDto(dto);
          return units;
        });
      });
  }

  updateConversionValues() {
    this.onConversionValues.emit();
  }

  onSetConversionUnit(conversionUnitId: string, unit: EditingUnitRow) {
    const patch = new JsonPatch();
    if (conversionUnitId) {
      patch.replace('defaultConversionUnitId', conversionUnitId);
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }

  onSetTargetUnit(targetUnitId: string, unit: EditingUnitRow) {
    const patch = new JsonPatch();
    if (targetUnitId) {
      patch.replace('targetUnitId', targetUnitId);
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }
}
