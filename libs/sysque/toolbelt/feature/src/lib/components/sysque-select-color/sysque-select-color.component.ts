/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ColorVm } from './color-vm';

@Component({
  selector: 'sysque-select-color',
  templateUrl: './sysque-select-color.component.html',
  styleUrls: ['./sysque-select-color.component.scss'],
  standalone: false,
})
export class SysqueSelectColorComponent {
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  public data: ColorVm[] = [
    { name: 'Black', color: '#000000' },
    { name: 'White', color: '#FFFFFF' },
    { name: 'Blue', color: '#009AD9' },
    { name: 'Green', color: '#C5E251' },
    { name: 'Red', color: '#F37149' },
  ];

  public onValueChanged($event: any): void {
    this.valueChanged.emit($event);
  }
}
