/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { HttpClientModule } from '@angular/common/http';

import { FiltersComponent } from './filters/filters.component';
import { ProductListComponent } from './product-list/product-list.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { ValvesAdditionalFiltersComponent } from './valves-additional-filters/valves-additional-filters.component';
import { PumpAdditionalFiltersComponent } from './pump-additional-filters/pump-additional-filters.component';
import { ProductSelectorShellComponent } from './product-selector-shell/product-selector-shell.component';
import { TeklamepSharedDataAccessMsdsModule } from '@hcworkspace/teklamep/shared/data-access-msds';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TeklamepSharedUserInfoModule } from '@hcworkspace/teklamep/shared/user-info';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDataGridModule,
  DxTagBoxModule,
  DxTabPanelModule,
  DxCheckBoxModule,
  DxTemplateModule,
  DxAutocompleteModule,
  DxScrollViewModule
} from 'devextreme-angular';
import { TeklamepProductselectorUtilModule } from '@hcworkspace/teklamep/productselector/util';
import { StoreModule } from '@ngrx/store';
import {
  reducerFilters,
  reducerProducts,
  reducerTrimbleId,
  reducerErrors
} from './+state/productselector-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ProductSelectorEffects } from './+state/productselector-shell.effects';
import { TeklamepSharedUtilsPipesMarkTextModule } from '@hcworkspace/teklamep/shared/utils/pipes/mark-text';
import { TeklamepProductselectorGainsightModule } from '@hcworkspace/teklamep/productselector/gainsight';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TeklamepProductselectorUtilModule,
    TeklamepSharedDataAccessMsdsModule,
    TeklamepSharedButtonsModule,
    TeklamepSharedLoadingScreenModule,
    TeklamepSharedUserInfoModule,
    TranslocoModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDataGridModule,
    DxTagBoxModule,
    DxTabPanelModule,
    DxCheckBoxModule,
    DxTemplateModule,
    DxScrollViewModule,
    DxAutocompleteModule,
    TeklamepSharedUtilsPipesMarkTextModule,
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('Products', reducerProducts),
    StoreModule.forFeature('TrimbleId', reducerTrimbleId),
    StoreModule.forFeature('Error', reducerErrors),
    EffectsModule.forRoot([ProductSelectorEffects]),
    EffectsModule.forFeature([ProductSelectorEffects]),
    TeklamepProductselectorGainsightModule,
    TeklamepSharedStateModule
  ],
  declarations: [
    FiltersComponent,
    ProductListComponent,
    ProductDetailsComponent,
    ValvesAdditionalFiltersComponent,
    PumpAdditionalFiltersComponent,
    ProductSelectorShellComponent
  ],
  providers: [ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [ProductSelectorShellComponent]
})
export class TeklamepProductselectorShellModule {}
