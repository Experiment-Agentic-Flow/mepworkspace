import { Component, Input, OnInit } from '@angular/core';
import { SysqueCheckBoxVM } from '../../models/sysque-check-box-vm';

@Component({
  selector: 'sysque-check-box-options-line',
  templateUrl: './sysque-check-box-options-line.component.html',
  styleUrls: ['./sysque-check-box-options-line.component.scss'],
})
export class SysqueCheckboxOptionsLineComponent implements OnInit{
  @Input() label: string;
  @Input() checkboxItems: SysqueCheckBoxVM[];
  items: any[] = [];

  ngOnInit(): void {
      for(let value of this.checkboxItems){
        console.log(value);
        this.items.push({label: value.label, isChecked: value.isChecked});
      }
  }
}
