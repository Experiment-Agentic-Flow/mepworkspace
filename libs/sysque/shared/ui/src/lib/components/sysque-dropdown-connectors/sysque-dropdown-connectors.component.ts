/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SysqueDropdownConnectorsVM } from '../../models/sysque-dropdown-connectors-vm';
import { DropDownOptions } from '../../models/sysque-dropdown-vm';

@Component({
  selector: 'sysque-dropdown-connectors',
  templateUrl: './sysque-dropdown-connectors.component.html',
  styleUrls: ['./sysque-dropdown-connectors.component.scss'],
})
export class SysqueDropdownConnectorsComponent implements OnInit {
  @Input() title: string;
  @Input() connectors: SysqueDropdownConnectorsVM[];
  @Output() valueChanged: EventEmitter<{ value: string, label: string, index: number }> = new EventEmitter<{ value: string, label: string, index: number }>();
  @Output() getLink = new EventEmitter<string>();
  public items: SysqueDropdownConnectorsVM[] = [];
  public dropDownOptions: DropDownOptions;
  public hasTitle: boolean = false;

  public ngOnInit(): void {
    this.hasTitle = this.title !== undefined && this.title !== '';
    this.dropDownOptions = {
      width: 'auto',
    };
    for (const item of this.connectors) {
      let conn = {
        label: item.label,
        data: item.data,
        placeholder: item?.placeholder !== undefined ? item.placeholder : 'Connector',
        selectedValue: item?.selectedValue !== undefined ? item.selectedValue : item.data[0],
        width: item?.width !== undefined ? item.width : '100%',
        height: item?.height !== undefined ? item.height : '30px'

      }
      this.items.push(conn);
    }
  }

  public onClick(): void {
    this.getLink.emit();
  }

  public onValueChanged($event: string, label: string, index: number): void {
    this.valueChanged.emit({ value: $event, label: label, index: index });
  }
}
