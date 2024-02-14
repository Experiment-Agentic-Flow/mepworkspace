/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SysqueNumberBoxVM } from '../../models/sysque-number-box-vm';

@Component({
  selector: 'sysque-number-box-options-line',
  templateUrl: './sysque-number-box-options-line.component.html',
  styleUrls: ['./sysque-number-box-options-line.component.scss'],
})
export class SysqueNumberBoxOptionsLineComponent implements OnInit{
  @Input() label: string;
  @Input() numberBoxItems: SysqueNumberBoxVM[];
  @Input() showSpinButtons: boolean;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  items: any[] = [];
  ngOnInit(): void {
    for(let value of this.numberBoxItems){
      this.items.push({label: value.label, value: value.value, isMetric: value.isMetric, unit: value.isMetric? '0#mm' : '0#"'});
    }
  }

  onValueChanged($event: any, label: string) {
    this.valueChanged.emit({value: $event.value, label: label});
  }
}
