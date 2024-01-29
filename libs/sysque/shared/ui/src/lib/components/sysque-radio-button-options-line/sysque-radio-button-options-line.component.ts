import { Component, Input, OnInit } from '@angular/core';
import { SysqueRadioButtonVM } from '../../models/sysque-radio-button-vm';


@Component({
  selector: 'sysque-radio-button-options-line',
  templateUrl: './sysque-radio-button-options-line.component.html',
  styleUrls: ['./sysque-radio-button-options-line.component.scss'],
})
export class SysqueRadioButtonOptionsLineComponent implements OnInit{
  @Input() label: string;
  @Input() radioGroupItems: SysqueRadioButtonVM[]; 

  items: any[] = [];
  value: string = "";
  
  ngOnInit(): void {
    for(let value of this.radioGroupItems){
      console.log(value);
      this.items.push(value.label);
    }
    this.value = this.radioGroupItems.find(x => x.isChecked).label;
  }
}
