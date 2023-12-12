/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { GetTreeViewRootDirectory, InitializeRootPath } from '../../+state/toolbelt.actions';

@Component({
  selector: 'hcworkspace-add-fitting-tab',
  templateUrl: './add-fitting-tab.component.html',
  styleUrls: ['./add-fitting-tab.component.scss'],
})
export class AddFittingTabComponent implements OnInit {
  constructor(private store: Store) {}
  ngOnInit(): void {
    this.store.dispatch(InitializeRootPath());
    this.store.dispatch(GetTreeViewRootDirectory());
  }
  activeTab = 'Curate Search';
  tabs = [
    {
      id: 'Curate Search',
      active: true,
      label: 'Curate Search',
    },
    {
      id: 'Tree View',
      label: 'Tree View',
      active: false,
    },
  ];

  onTabChange(e: any) {
    this.activeTab = e.detail;
  }
}
