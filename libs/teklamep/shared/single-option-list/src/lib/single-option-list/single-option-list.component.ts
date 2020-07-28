/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';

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
  selectedProperty: string[];

  selectedIndex = -1;
  preselectedIndex = -1;

  constructor() {}

  ngOnInit() {}

  isSelected(i): boolean {
    return i === this.selectedIndex ? true : false;
  }

  isPreselected(i): boolean {
    return this.preselectedIndex !== -1 && this.preselectedIndex === i ? true : false;
  }

  onSelect(i): void {
    if (this.selectedIndex === i) {
      this.selectedIndex = -1;
    } else {
      this.selectedIndex = i;
      this.preselectedIndex = i;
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
