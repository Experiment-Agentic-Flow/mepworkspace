import { Component, OnInit } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';

@Component({
  selector: 'hcworkspace-units-row-expanded',
  templateUrl: './units-row-expanded.component.html',
  styleUrls: ['./units-row-expanded.component.scss']
})
export class UnitsRowExpandedComponent implements OnInit {
  isExpanded: boolean = true;
  public convertfromName = new TextInputLogic();
  public convertToName = new TextInputLogic();
  public convertDisableValue = new TextInputLogic()

  constructor() {}

  ngOnInit() {
    this.convertfromName.setInitialValue('1');
    this.convertToName.setInitialValue('1');
    this.convertDisableValue.setInitialValue('Unit');
  }
}
