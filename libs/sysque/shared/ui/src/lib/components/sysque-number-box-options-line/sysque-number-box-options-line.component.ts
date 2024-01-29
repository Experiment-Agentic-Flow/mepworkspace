import { Component, Input, OnInit } from '@angular/core';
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

  items: any[] = [];
  ngOnInit(): void {
    for(let value of this.numberBoxItems){
      console.log(value);
      this.items.push({label: value.label, value: value.value, isMetric: value.isMetric, unit: value.isMetric? '#mm' : '#"'});
    }
  }
}
