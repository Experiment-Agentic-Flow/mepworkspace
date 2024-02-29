import { Component, EventEmitter, Input, Output } from '@angular/core';
@Component({
  selector: 'sysque-switch-with-label-v',
  templateUrl: './switch-with-label-v.component.html',
  styleUrls: ['./switch-with-label-v.component.scss'],
})
export class SwitchWithLabelVComponent {
  @Input() label: string;
  @Input() value: boolean;
  @Output() onProcessToggleChange= new EventEmitter();
  items: string[] = [];
  constructor() {}
  switchClick(e: any) {
    this.items = [];
    this.items.push(this.label, e.detail);
    this.onProcessToggleChange.emit(this.items);
  }
}
