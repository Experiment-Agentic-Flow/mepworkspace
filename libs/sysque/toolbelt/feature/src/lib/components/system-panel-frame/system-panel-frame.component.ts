import { Component, Input } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';

@Component({
  selector: 'hcworkspace-system-panel-frame',
  templateUrl: './system-panel-frame.component.html',
  styleUrls: ['./system-panel-frame.component.scss'],
})
export class SystemPanelFrameComponent {
  isPanelSystem = true;
  tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8'];
 showAddFittingBtn = false;
 @Input() addFittingMode: boolean ;

  //as sample data
  checkBoxConfigs: CheckBoxConfig[] = [
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('22', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
  ];

  onValueChanged(e: any) {
    this.isPanelSystem = !this.isPanelSystem;
    this.showAddFittingBtn = true;
  }
}
