/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilsService } from './utils-service';
import { TreeViewDirective } from './app-tree-view.directive';
import { ListViewDirective } from './app-list-view.directive';

@NgModule({
  imports: [CommonModule],
  providers: [UtilsService],
  declarations: [TreeViewDirective, ListViewDirective],
  exports: [TreeViewDirective, ListViewDirective]
})
export class EsUtilModule {}
