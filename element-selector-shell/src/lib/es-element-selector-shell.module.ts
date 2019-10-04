/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import {
  DxListModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule
} from 'devextreme-angular';

import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import {
  reducerFilters,
  reducerTreeView,
  reducerSelectableProperties,
  reducerTrimbleId
} from './+state/es-shell.reducer';
import { ESEffects } from './+state/es-shell.effects';
import { FiltersComponent } from './filters/filters.component';
import { PropertiesTableComponent } from './properties-table/properties-table.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { SharedDataAccessMsdsModule } from '@contentselectorworkspacenew/shared/data-access-msds';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import {
  UtilsService,
  EsUtilModule
} from '@contentselectorworkspacenew/es/util';

import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { SharedUiBreadcrumbsModule } from '@contentselectorworkspacenew/shared/ui-breadcrumbs';

/**
 * Https loader factory
 */
export function HttpLoaderFactory(httpClient: HttpClient) {
  return new TranslateHttpLoader(httpClient, './assets/i18n/', '.json');
}

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxListModule,
    DxTooltipModule,
    DxTextBoxModule,
    EsUtilModule,
    SharedButtonsModule,
    SharedLoadingScreenModule,
    EffectsModule.forFeature([ESEffects]),
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('TreeView', reducerTreeView),
    StoreModule.forFeature('SelectableProperties', reducerSelectableProperties),
    StoreModule.forFeature('TrimbleId', reducerTrimbleId),
    EffectsModule.forRoot([ESEffects]),
    SharedDataAccessMsdsModule,
    HttpClientModule,
    SharedUiBreadcrumbsModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  declarations: [
    ElementSelectorShellComponent,
    FiltersComponent,
    PropertiesTableComponent,
    TreeViewComponent
  ],
  providers: [
    ErrorHandlerService,
    UtilsService,
    { provide: ErrorHandler, useClass: ErrorHandlerService }
  ],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule {}
