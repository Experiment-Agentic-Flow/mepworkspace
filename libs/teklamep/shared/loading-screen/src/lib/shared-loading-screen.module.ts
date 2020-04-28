/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListLoadingScreenComponent } from './list-loading-screen/list-loading-screen';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';
import { DataGridLoadingScreenComponent } from './data-grid-loading-screen/data-grid-loading-screen.component';
import { SharedUtilsPipesVirtualArrayModule } from '@contentselectorworkspacenew/shared/utils/pipes/virtual-array';

@NgModule({
  imports: [CommonModule, SharedUtilsPipesVirtualArrayModule],
  declarations: [
    ListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    DataGridLoadingScreenComponent
  ],
  exports: [
    ListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    DataGridLoadingScreenComponent
  ]
})
export class SharedLoadingScreenModule { }
