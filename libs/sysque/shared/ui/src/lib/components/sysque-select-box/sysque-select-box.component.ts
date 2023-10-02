import { Component, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-sysque-select-box',
  templateUrl: './sysque-select-box.component.html',
  styleUrls: ['./sysque-select-box.component.scss'],
})
export class SysqueSelectBoxComponent {
  @Input() data: any[];
  @Input() disabled: boolean;
  @Input() key:string | null;
  @Input() showClearButton:boolean
  @Input() placeholder:string
  value: string;
  constructor() {
    if(this.key !== null && this.data && this.data.length > 0){
      this.value = this.data[this.key] 
    }
    console.log(`placeholer: ${this.placeholder}`)
  }
}
