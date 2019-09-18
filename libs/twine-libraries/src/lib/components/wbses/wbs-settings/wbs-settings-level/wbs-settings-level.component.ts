import { Component, OnInit, Input } from '@angular/core';
import { TextInputLogic } from '../../../../common/textinput/TextInputLogic';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';

@Component({
  selector: 'hcworkspace-wbssettingslevel',
  templateUrl: './wbs-settings-level.component.html',
  styleUrls: ['./wbs-settings-level.component.scss']
})
export class WbsSettingsLevelComponent implements OnInit {
  public hierarchyName = new TextInputLogic();
  @Input() hierarchyLevel;
  @Input() index: number;

  constructor(private systemWbsesFacade: SystemwbsesFacade) {
    this.hierarchyName = new TextInputLogic();
  }

  ngOnInit() {
    this.hierarchyName.setInitialValue(this.hierarchyLevel.name);
  }

  changeHierarchyName() {
    if (this.hierarchyName.hasChanges) {
      const patch = new JsonPatch();
      patch.replace('/name', this.hierarchyName.value.trim());
      this.systemWbsesFacade.updateWbsType(this.hierarchyLevel.id, patch);
    }
  }
}
