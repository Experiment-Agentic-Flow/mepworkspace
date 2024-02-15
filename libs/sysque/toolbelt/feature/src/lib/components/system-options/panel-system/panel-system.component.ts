import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CheckBoxConfig } from 'libs/sysque/shared/ui/src/lib/models/check-box-config';
import { PanelDetails } from '../../../models/panel-detail';

@Component({
  selector: 'sysque-panel-system',
  templateUrl: './panel-system.component.html',
  styleUrls: ['./panel-system.component.scss'],
})
export class PanelSystemComponent {
  @Input() checkBoxConfigs: CheckBoxConfig[];
  @Input() addFittingMode: boolean;
  @Input() panelsList: PanelDetails[];
  @Output() panelValueChanged: EventEmitter<any> = new EventEmitter<string[]>();
  @Output() checkedCircuit: EventEmitter<any> = new EventEmitter<string[]>();
  items: PanelDetails= new PanelDetails();

  onPanelValueChanged(e: any) {
    this.items.PanelName = e.value.panelName;
    this.items.ProjectName = e.value.projectName;
    this.addFittingMode = false;
    this.panelValueChanged.emit(this.items);
  }
  getUpdatedCircuit(e: any) {
    this.checkedCircuit.emit(e);
  }
}
