/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

export enum KEY {
  DOWN_ARROW = 'ArrowDown',
  UP_ARROW = 'ArrowUp',
  ENTER = 'Enter',
  TAB = 'Tab'
}

@Component({
  selector: 'hcworkspace-single-option-list',
  templateUrl: './single-option-list.component.html',
  styleUrls: ['./single-option-list.component.scss']
})
export class SingleOptionListComponent implements OnInit {
  @Input() label: string;
  @Input() objects: [];
  @Input() properties: string[];
  @Input() allItemsDisabled = false;
  @Input() emptyListPlaceholder: string;
  @Output() selectedIndexChange: EventEmitter<number> = new EventEmitter<number>();
  @Input() set selectedIndex(value: number) {
    this._selectedIndex = value;
    this.preselectedIndex = value;
  }

  get selectedIndex(): number {
    return this._selectedIndex;
  }

  selectedProperty: string[];
  private _selectedIndex: number;
  preselectedIndex = -1;

  constructor() {}

  ngOnInit() {}

  isSelected(index): boolean {
    return index === this.selectedIndex ? true : false;
  }

  isPreselected(index): boolean {
    return this.preselectedIndex !== -1 && this.preselectedIndex === index ? true : false;
  }

  isEmpty(): boolean {
    return this.objects === undefined || this.objects.length === 0;
  }

  onSelect(index): void {
    if (this.selectedIndex === index) {
      this.selectedIndex = -1;
      this.preselectedIndex = -1;
      this.selectedIndexChange.emit(this.selectedIndex);
    } else {
      this.selectedIndex = index;
      this.preselectedIndex = index;
      this.selectedIndexChange.emit(this.selectedIndex);
    }
  }

  onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KEY.DOWN_ARROW:
        if (this.preselectedIndex < this.objects.length - 1) {
          this.preselectedIndex++;
        }
        break;
      case KEY.UP_ARROW:
        if (this.preselectedIndex > -1) {
          this.preselectedIndex--;
        }
        break;
      case KEY.ENTER:
        this.selectedIndex = this.preselectedIndex;
        this.selectedIndexChange.emit(this.selectedIndex);
        break;
      case KEY.TAB:
        {
          this.preselectedIndex = -1;
        }
        break;
      default:
        break;
    }
  }

  onFocusLost(event: any) {
    this.preselectedIndex = -1;
    if (this.selectedIndex !== -1) {
      this.preselectedIndex = this.selectedIndex;
    }
  }
}
