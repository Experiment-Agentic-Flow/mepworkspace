/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataGridLoadingScreenComponent } from './data-grid-loading-screen/data-grid-loading-screen.component';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';
import { ListLoadingScreenComponent } from './list-loading-screen/list-loading-screen.component';
import { TeklamepSharedUtilsPipesVirtualArrayModule } from '@hcworkspace/teklamep/shared/utils/pipes/virtual-array';

@NgModule({
  imports: [CommonModule, TeklamepSharedUtilsPipesVirtualArrayModule],
  declarations: [DataGridLoadingScreenComponent, DropdownLoadingScreenComponent, ListLoadingScreenComponent],
  exports: [ListLoadingScreenComponent, DropdownLoadingScreenComponent, DataGridLoadingScreenComponent]
})
export class TeklamepSharedLoadingScreenModule {}
