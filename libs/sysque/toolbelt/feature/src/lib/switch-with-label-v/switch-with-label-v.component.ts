import { Component, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-switch-with-label-v',
  templateUrl: './switch-with-label-v.component.html',
  styleUrls: ['./switch-with-label-v.component.scss'],
})
export class SwitchWithLabelVComponent {
  @Input() label: string;
  @Input() value:boolean;

  switchClick(e:any){
  this.value = e.detail;  
 }
  
}
