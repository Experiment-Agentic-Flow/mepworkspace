/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DxSelectBoxComponent } from "devextreme-angular";
import { DropDownOptions } from '../../models/sysque-dropdown-vm';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

@Component({
  selector: 'sysque-select-box',
  templateUrl: './sysque-select-box.component.html',
  styleUrls: ['./sysque-select-box.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SysqueSelectBoxComponent implements OnInit{
  @Input() data: SystemInfo[];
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

  constructor(private cd: ChangeDetectorRef){}

  public ngOnInit(): void {
    console.log('sysque-select-box', this.data);
    
  }
  
  onValueChanged(event: any): void {
    this.valueChanged.emit(event);
  }

  onFocusOut(): void {
    this.dxSelectBox.instance.close();
  }
}
