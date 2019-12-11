/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { HttpClientModule, HttpClient } from '@angular/common/http';

import { FiltersComponent } from './filters/filters.component';
import { ProductListComponent } from './product-list/product-list.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { ValvesAdditionalFiltersComponent } from './valves-additional-filters/valves-additional-filters.component';
import { PumpAdditionalFiltersComponent } from './pump-additional-filters/pump-additional-filters.component';
import { ProductSelectorShellComponent } from './product-selector-shell/product-selector-shell.component';
import { SharedDataAccessMsdsModule } from '@contentselectorworkspacenew/shared/data-access-msds';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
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
import { PsUtilModule } from '@contentselectorworkspacenew/ps/util';
import { StoreModule } from '@ngrx/store';
import {
  reducerFilters,
  reducerProducts,
  reducerTrimbleId,
  reducerErrors
} from './+state/ps-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { PSEffects } from './+state/ps-shell.effects';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { PropertyPipe } from './product-details/product-property.pipe';
import { SharedUtilsHelpersModule } from '@contentselectorworkspacenew/shared/utils/helpers';

export function HttpLoaderFactory(httpClient: HttpClient) {
  return new TranslateHttpLoader(httpClient, './assets/i18n/', '.json');
}

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    PsUtilModule,
    SharedDataAccessMsdsModule,
    SharedButtonsModule,
    SharedLoadingScreenModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDataGridModule,
    DxTagBoxModule,
    DxTabPanelModule,
    DxCheckBoxModule,
    DxTemplateModule,
    DxScrollViewModule,
    DxAutocompleteModule,
    SharedUtilsPipesMarkTextModule,
    SharedUtilsHelpersModule,
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('Products', reducerProducts),
    StoreModule.forFeature('TrimbleId', reducerTrimbleId),
    StoreModule.forFeature('Error', reducerErrors),
    EffectsModule.forRoot([PSEffects]),
    EffectsModule.forFeature([PSEffects])
  ],
  declarations: [
    FiltersComponent,
    ProductListComponent,
    ProductDetailsComponent,
    ValvesAdditionalFiltersComponent,
    PumpAdditionalFiltersComponent,
    ProductSelectorShellComponent,
    PropertyPipe
  ],
  providers: [
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService }
  ],
  exports: [ProductSelectorShellComponent]
})
export class PsProductSelectorShellModule {}
