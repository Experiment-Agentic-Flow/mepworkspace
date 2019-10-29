import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { EditingUnitRow } from 'apps/twineui/src/app/viewModel/unit';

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
  unit: EditingUnitRow;
  isExpanded: boolean = true;

  constructor() {}

  ngOnInit() {}

  updateConversionValues() {
    this.onConversionValues.emit();
  }
}
