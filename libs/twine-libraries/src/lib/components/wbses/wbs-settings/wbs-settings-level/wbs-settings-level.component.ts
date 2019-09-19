import { Component, OnInit, Input } from '@angular/core';
import { TextInputLogic } from '../../../../common/textinput/TextInputLogic';

@Component({
  selector: 'hcworkspace-wbssettingslevel',
  templateUrl: './wbs-settings-level.component.html',
  styleUrls: ['./wbs-settings-level.component.scss']
})
export class WbsSettingsLevelComponent implements OnInit {
  public hierarchyName = new TextInputLogic();
  @Input() hierarchyLevel;
  @Input() index: number;

  constructor() {
    this.hierarchyName = new TextInputLogic();
  }

  ngOnInit() {
    this.hierarchyName.setInitialValue(this.hierarchyLevel.name);
  }
}
