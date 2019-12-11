/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListLoadingScreenComponent } from './list-loading-screen/list-loading-screen';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';
import { DataGridLoadingScreenComponent } from './data-grid-loading-screen/data-grid-loading-screen.component';

@NgModule({
  imports: [CommonModule],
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
export class SharedLoadingScreenModule {}
