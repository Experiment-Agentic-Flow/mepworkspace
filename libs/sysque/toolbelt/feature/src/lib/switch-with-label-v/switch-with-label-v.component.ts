
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BaseReceiveController } from '../receive-controllers/base-receive-controller';
import { GlobalConstants } from '../constants/global-constants';
import { SystemState } from '../models/system-state';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
​
@Component({
  selector: 'sysque-switch-with-label-v',
  templateUrl: './switch-with-label-v.component.html',
  styleUrls: ['./switch-with-label-v.component.scss'],
})
export class SwitchWithLabelVComponent {
  @Input() label: string;
  @Input() value:boolean;

  @Output() onProcessToggleChange: EventEmitter<any> = new EventEmitter<any>();
  items: string[] = [];
  constructor(public localStorageService: LocalStorageService,) {}
​
​
  switchClick(e:any, label:string){
    debugger;
    this.items=[];
 

  this.items.push(this.label, e.detail);   
  this.onProcessToggleChange.emit(this.items);

  
}
}
