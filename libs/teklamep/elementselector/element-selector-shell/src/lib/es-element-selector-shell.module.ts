/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientModule } from '@angular/common/http';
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
  reducerTrimbleId,
  reducerError,
  reducerEditComponent,
  reducerSelectedItem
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
import { SharedStateModule } from '@contentselectorworkspacenew/shared/state';
import { SharedUserInfoModule } from '@contentselectorworkspacenew/shared/user-info';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { EsGainsightModule } from '@contentselectorworkspacenew/es/gainsight';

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
    StoreModule.forFeature('Error', reducerError),
    StoreModule.forFeature('EditComponent', reducerEditComponent),
    StoreModule.forFeature('SelectedItem', reducerSelectedItem),
    EffectsModule.forRoot([ESEffects]),
    SharedDataAccessMsdsModule,
    EsGainsightModule,
    HttpClientModule,
    TranslocoModule,
    SharedStateModule,
    SharedUserInfoModule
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
