import { Component, OnInit, Input } from '@angular/core';
import { TextInputLogic } from '../../../../../common/textinput/TextInputLogic';

@Component({
  selector: 'hcworkspace-wbssettingslevel',
  templateUrl: './wbssettingslevel.component.html',
  styleUrls: ['./wbssettingslevel.component.scss']
})
export class WbssettingslevelComponent implements OnInit {

  public hierarchyName = new TextInputLogic();
  @Input() hierarchyLevel;
  @Input() index;

  constructor() {
    this.hierarchyName = new TextInputLogic();
  }


  ngOnInit() {
    this.hierarchyName.setInitialValue(this.hierarchyLevel.name)
  }

}
