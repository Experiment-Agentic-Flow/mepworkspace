import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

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
  unit: EditingUnitRow;
  isExpanded: boolean = true;

  constructor(private unitsFacade: UnitsFacade) {}

  ngOnInit() {
    this.unitsFacade.allOppositeUnitSystemUnits$.subscribe(res => {
      if (res) {
        let units = res.map(dto => {
          const unit = new UnitVM();
          unit.loadFromDto(dto);
          return unit;
        });
        this.defaultConversionUnits = units;
      }
    });
    if (this.unit.unit) {
      this.unitsFacade.loadOppositeUnitSystemUnits(this.unit.unit.unitSystemId, this.unit.unit.unitTypeId);
    }
  }

  updateConversionValues() {
    this.onConversionValues.emit();
  }

  onSetConversionUnit(conversionUnitId: string, unit: EditingUnitRow){
    const patch = new JsonPatch();
    if (conversionUnitId) {
      patch.replace('defaultConversionUnitId', conversionUnitId);
    }
    if (patch.items.length > 0) {
      this.unitsFacade.editUnit(unit.toUnitVM().toDto(), patch);
    }
  }
}
