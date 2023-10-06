import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-sysque-select-box',
  templateUrl: './sysque-select-box.component.html',
  styleUrls: ['./sysque-select-box.component.scss'],
})
export class SysqueSelectBoxComponent{
  @Input() data: any[];
  @Input() disabled: boolean;
  @Input() key:string | null;
  @Input() showClearButton:boolean
  @Input() placeholder:string
  value: string;
  constructor() {

  }

}
