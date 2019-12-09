/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeViewListLoadingScreenComponent } from './trew-view-simple-list-loading-screen/trew-view-simple-list-loading-screen';
import { DropdownLoadingScreenComponent } from './dropdown-loading-screen/dropdown-loading-screen.component';
import { InfiniteScrollListLoadingScreenComponent } from './infinite-scroll-list-loading-screen/infinite-scroll-list-loading-screen.component';

@NgModule({
  imports: [CommonModule],
  declarations: [
    TreeViewListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    InfiniteScrollListLoadingScreenComponent
  ],
  exports: [
    TreeViewListLoadingScreenComponent,
    DropdownLoadingScreenComponent,
    InfiniteScrollListLoadingScreenComponent
  ]
})
export class SharedLoadingScreenModule {}
