/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';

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

  selectedIndex: number;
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
      this.selectedIndex = undefined;
    } else {
      this.selectedIndex = i;
      this.preselectedIndex = i;
    }
  }

  onKeyDown(event: any) {
    switch (event.key) {
      case 'ArrowDown':
        if (this.preselectedIndex < this.objects.length - 1) {
          this.preselectedIndex++;
        }
        break;
      case 'ArrowUp':
        if (this.preselectedIndex > -1) {
          this.preselectedIndex--;
        }
        break;
      case 'Enter':
        this.selectedIndex = this.preselectedIndex;
        break;
      case 'Tab':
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
    if (this.selectedIndex !== undefined) {
      this.preselectedIndex = this.selectedIndex;
    }
  }
}
