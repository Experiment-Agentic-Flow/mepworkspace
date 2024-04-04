/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DxSelectBoxComponent } from "devextreme-angular";
import { DropDownOptions } from '../../models/sysque-dropdown-vm';

@Component({
  selector: 'sysque-select-box',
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
  @Input() dropDownOptions: DropDownOptions;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('dxSelectBox') dxSelectBox: DxSelectBoxComponent;

  onValueChanged(event: any): void {
    this.valueChanged.emit(event);
  }

  onFocusOut(): void {
    this.dxSelectBox.instance.close();
  }
}
