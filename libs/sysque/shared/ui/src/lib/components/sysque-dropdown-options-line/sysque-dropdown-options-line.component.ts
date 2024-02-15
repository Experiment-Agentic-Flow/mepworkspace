import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-dropdown-options-line',
  templateUrl: './sysque-dropdown-options-line.component.html',
  styleUrls: ['./sysque-dropdown-options-line.component.scss'],
})
export class SysqueDropdownOptionsLineComponent {
  @Input() label: string;
  @Input() data: string[];
  @Input() disabled: boolean;
  @Input() showClearButton: boolean;
  @Input() placeholder: string;
  @Input() width: string;
  @Input() height: string;
  @Input() selectedValue: string;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  
  onValueChanged($event: any) {
    this.valueChanged.emit($event);
  }

}
