import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'hcworkspace-sysque-select-box',
  templateUrl: './sysque-select-box.component.html',
  styleUrls: ['./sysque-select-box.component.scss'],
})
export class SysqueSelectBoxComponent {
  @Input() data: any[];
  @Input() disabled: boolean;
  @Input() key: string | null;
  @Input() showClearButton: boolean;
  @Input() placeholder: string;
  @Input() width: string;
  @Input!() cssClass: string = "";
  @Input() height: string;
  @Input() value: string;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  onValueChanged($event: any) {
    this.valueChanged.emit($event);
  }
}
