/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchBarComponent } from './search-bar/search-bar.component';
import { DropdownComponent } from './dropdown/dropdown.component';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';

@NgModule({
  imports: [CommonModule, TeklamepSharedLoadingScreenModule],
  declarations: [SearchBarComponent, DropdownComponent],
  exports: [SearchBarComponent],
})
export class TeklamepSharedSearchBarModule {}
