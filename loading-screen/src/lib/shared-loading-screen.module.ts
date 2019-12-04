/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { TreeViewListLoadingScreenComponent } from './trew-view-simple-list-loading-screen/trew-view-simple-list-loading-screen';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';

@NgModule({
  imports: [],
  declarations: [
    TreeViewListLoadingScreenComponent,
    DropdownLoadingScreenComponent
  ],
  exports: [TreeViewListLoadingScreenComponent, DropdownLoadingScreenComponent]
})
export class SharedLoadingScreenModule {}
