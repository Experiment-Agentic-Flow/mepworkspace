import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CheckBoxConfig } from 'libs/sysque/shared/ui/src/lib/models/check-box-config';
import { PanelDetails } from '../../../models/panel-detail';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';

@Component({
  selector: 'sysque-panel-system',
  templateUrl: './panel-system.component.html',
  styleUrls: ['./panel-system.component.scss'],
})
export class PanelSystemComponent implements OnInit{
  ngOnInit(): void {
  
  }
  @Input() checkBoxConfigs: CheckBoxConfig[];
  @Input() addFittingMode: boolean;
  @Input() panelsList: PanelDetails[];
  @Output() panelValueChanged: EventEmitter<any> = new EventEmitter<string[]>();
  @Output() checkedCircuit: EventEmitter<any> = new EventEmitter<string[]>();
items: any[] = [];
 
  onPanelValueChanged(e: any) {
    this.items[0]=e.value.panelName;
    this.items[1]=e.value.projectName;
    this.addFittingMode=false;
   this.panelValueChanged.emit(this.items);
  }
  getUpdatedCircuit(e: any) {
    this.checkedCircuit.emit(e);
  }
}
