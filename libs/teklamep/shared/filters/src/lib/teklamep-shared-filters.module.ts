/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { DropdownComponent } from './filters/components/dropdown/dropdown.component';
import { SliderComponent } from './filters/components/slider/slider.component';
import { FiltersComponent } from './filters/filters.component';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [CommonModule, TeklamepSharedDevextremeImportsModule, TranslocoModule, TeklamepSharedLoadingScreenModule],
  declarations: [DropdownComponent, SliderComponent, FiltersComponent],
  exports: [FiltersComponent],
})
export class TeklamepSharedFiltersModule {}
