/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FiltersComponent } from './filters/filters.component';
import { ProductListComponent } from './product-list/product-list.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { ValvesAdditionalFiltersComponent } from './valves-additional-filters/valves-additional-filters.component';
import { PumpAdditionalFiltersComponent } from './pump-additional-filters/pump-additional-filters.component';
import { ProductSelectorShellComponent } from './product-selector-shell/product-selector-shell.component';

@NgModule({
  imports: [CommonModule],
  declarations: [
    FiltersComponent,
    ProductListComponent,
    ProductDetailsComponent,
    ValvesAdditionalFiltersComponent,
    PumpAdditionalFiltersComponent,
    ProductSelectorShellComponent
  ],
  exports: [ProductSelectorShellComponent]
})
export class PsProductSelectorShellModule {}
