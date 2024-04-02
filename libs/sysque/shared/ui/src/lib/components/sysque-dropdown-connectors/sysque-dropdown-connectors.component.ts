/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SysqueDropdownConnectorsVM } from '../../models/sysque-dropdown-connectors-vm';

@Component({
  selector: 'sysque-dropdown-connectors',
  templateUrl: './sysque-dropdown-connectors.component.html',
  styleUrls: ['./sysque-dropdown-connectors.component.scss'],
})
export class SysqueDropdownConnectorsComponent implements OnInit {
  @Input() title: string;
  @Input() connectors: SysqueDropdownConnectorsVM[];
  @Output() valueChanged: EventEmitter<string> = new EventEmitter<string>();
  @Output() getLink = new EventEmitter<string>();
  items: SysqueDropdownConnectorsVM[] = [];
  dropDownOptions: unknown;

  ngOnInit(): void {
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

  onClick() {
    this.getLink.emit();
  }

  onValueChanged($event: string) {
    this.valueChanged.emit($event);
  }
}
