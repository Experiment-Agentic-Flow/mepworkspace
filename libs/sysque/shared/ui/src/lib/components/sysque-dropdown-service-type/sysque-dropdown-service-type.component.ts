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
  @Output() openContextMenu = new EventEmitter<string>();
  @Output() valueChanged: EventEmitter<string> = new EventEmitter<string>();

  public calculatedWidth: string = 'auto'; // Dynamically calculated width

  public ngOnInit(): void {
    this.calculatedWidth = this.getMaxContentWidth(this.data);
  }

  public handleContextMenu(item: string): void{
    this.openContextMenu.emit(item);
  }

  public onValueChanged($event: string): void {
    this.calculatedWidth = this.getMaxContentWidth(this.data)
    this.valueChanged.emit($event);
  }

  public getMaxContentWidth(items: string[]): string {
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
