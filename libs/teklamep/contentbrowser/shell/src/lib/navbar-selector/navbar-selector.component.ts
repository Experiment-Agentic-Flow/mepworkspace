/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-navbar-selector',
  templateUrl: './navbar-selector.component.html',
  styleUrls: ['./navbar-selector.component.scss'],
})
export class NavbarSelectorComponent implements OnInit {
  @Input() breadcrumbs: Breadcrumb[] = [];
  @Output() selectedItem = new EventEmitter<number>();

  constructor() {}

  ngOnInit(): void {}

  selectedIndex(index: number) {
    this.selectedItem.emit(index);
  }
}
