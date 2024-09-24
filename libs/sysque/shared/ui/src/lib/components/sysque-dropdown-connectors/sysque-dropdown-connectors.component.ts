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

  private calculatedWidth: string = 'auto'; // Dynamically calculated width

  public ngOnInit(): void {
    this.hasTitle = this.title !== undefined && this.title !== ''; 
    for (const item of this.connectors) {
      this.calculatedWidth = this.getMaxContentWidth(item.data); 
      this.dropDownOptions = {
        width: this.calculatedWidth, 
        resizeEnabled: true,
        maxWidth: 500
      };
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

  private getMaxContentWidth(items: string[]): string {
    let maxWidth = 0;

    // Create a temporary element to measure text width
    const tempElement = document.createElement('div');
    tempElement.style.position = 'absolute';
    tempElement.style.visibility = 'hidden';
    tempElement.style.whiteSpace = 'nowrap';
    document.body.appendChild(tempElement);

    // Iterate through all items and calculate the widest one
    items.forEach(item => {
      tempElement.innerText = item;
      const itemWidth = tempElement.offsetWidth;
      if (itemWidth > maxWidth) {
        maxWidth = itemWidth;
      }
    });

    // Remove the temporary element after calculation
    document.body.removeChild(tempElement);

    // Return the maximum width with some padding
    return (maxWidth + 30).toString(); // Add padding if necessary
  }
}
