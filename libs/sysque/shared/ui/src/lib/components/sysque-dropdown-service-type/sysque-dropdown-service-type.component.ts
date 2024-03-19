/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-dropdown-service-type',
  templateUrl: './sysque-dropdown-service-type.component.html',
  styleUrls: ['./sysque-dropdown-service-type.component.scss'],
})
export class SysqueDropdownServiceTypeComponent {
  @Input() data: string[];
  @Input() disabled: boolean;
  @Input() placeholder: string;
  @Input() width: string;
  @Input() height: string = '30px';
  @Input() serviceTypeName: string;
  @Output() getService = new EventEmitter<string>();
  @Output() valueChanged: EventEmitter<string> = new EventEmitter<string>();

  onClick() {
    this.getService.emit();
  }

  onValueChanged($event: string) {
    this.valueChanged.emit($event);
  }
}
