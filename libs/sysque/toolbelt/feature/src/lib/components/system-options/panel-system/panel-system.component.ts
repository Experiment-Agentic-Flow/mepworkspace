import { Component, Input } from '@angular/core';
import { CheckBoxConfig } from 'libs/sysque/shared/ui/src/lib/models/check-box-config';

@Component({
  selector: 'hcworkspace-panel-system',
  templateUrl: './panel-system.component.html',
  styleUrls: ['./panel-system.component.scss'],
})
export class PanelSystemComponent {
  @Input() checkBoxConfigs: CheckBoxConfig[];
  @Input() addFittingMode: boolean;
  panelsList: string[] = ['Panel 1', 'Panel 2', 'Panel 3'];
}
