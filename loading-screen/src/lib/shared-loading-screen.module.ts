/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeViewListLoadingScreenComponent } from './trew-view-simple-list-loading-screen/trew-view-simple-list-loading-screen';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';
import { DataGridLoadingScreenComponent } from './data-grid-loading-screen/data-grid-loading-screen.component';

@NgModule({
  imports: [CommonModule],
  declarations: [
    TreeViewListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    DataGridLoadingScreenComponent
  ],
  exports: [
    TreeViewListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    DataGridLoadingScreenComponent
  ]
})
export class SharedLoadingScreenModule {}
