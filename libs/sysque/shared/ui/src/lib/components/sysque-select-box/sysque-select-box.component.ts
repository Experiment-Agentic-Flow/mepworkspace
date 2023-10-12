import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'hcworkspace-sysque-select-box',
  templateUrl: './sysque-select-box.component.html',
  styleUrls: ['./sysque-select-box.component.scss'],
})
export class SysqueSelectBoxComponent{
  @Input() data: any[];
  @Input() disabled: boolean;
  @Input() key:string | null;
  @Input() showClearButton:boolean = false
  @Input() placeholder:string
  @Input() width:string
  @Input() height:string
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  value: string;
  constructor() {
  }

 onValueChanged($event){
  this.valueChanged.emit($event);
 }


}
