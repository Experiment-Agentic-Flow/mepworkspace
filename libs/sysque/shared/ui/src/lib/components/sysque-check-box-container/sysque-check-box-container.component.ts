import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CheckBoxConfig } from '../../models/check-box-config';

@Component({
  selector: 'hcworkspace-check-box-container',
  templateUrl: './check-box-container.component.html',
  styleUrls: ['./check-box-container.component.scss'],
})
export class SysqueCheckBoxContainerComponent{

  @Input() data: CheckBoxConfig[];

  onCheckBoxClicked(config: CheckBoxConfig) {
    config.checked = !config.checked;
  }
}
