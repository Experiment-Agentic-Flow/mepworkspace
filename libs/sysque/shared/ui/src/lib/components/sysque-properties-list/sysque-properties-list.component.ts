/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PropertiesListItemsVM } from '../../models/sysque-properties-list-vm';

@Component({
  selector: 'sysque-properties-list',
  templateUrl: './sysque-properties-list.component.html',
  styleUrls: ['./sysque-properties-list.component.scss'],
})
export class SysquePropertiesListComponent implements OnInit {
@Input() propertiesListItems: PropertiesListItemsVM[];
@Output() valueChanged: EventEmitter<{value: string, label: string}> = new EventEmitter<{value: string, label: string}>();

  items: any[] = [];
  public ngOnInit(): void {
    for(let item of this.propertiesListItems){
      this.items.push({label: item.label, value: item.value, isEditable: item.isEditable});
    }
    console.log(this.items);  
  }

  public onValueChanged($event: string, label: string): void {
    this.valueChanged.emit({value: $event, label: label});
  }
}
