/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HttpClientModule } from '@angular/common/http';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import {
  reducerFilters,
  reducerTreeView,
  reducerSelectableProperties,
  reducerTrimbleId,
  reducerError,
  reducerEditComponent,
  reducerSelectedItem,
  reducerCommonProperties
} from './+state/elementselector-shell.reducer';
import { ElementSelectorEffects } from './+state/elementselector-shell.effects';
import { FiltersComponent } from './filters/filters.component';
import { PropertiesTableComponent } from './properties-table/properties-table.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { UtilsService, TeklamepElementselectorUtilModule } from '@hcworkspace/teklamep/elementselector/util';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';
import { TeklamepSharedUserInfoModule } from '@hcworkspace/teklamep/shared/user-info';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TeklamepElementselectorGainsightModule } from '@hcworkspace/teklamep/elementselector/gainsight';
import { TeklamepSharedContentServiceModule } from '@hcworkspace/teklamep/shared/content-service';
import { TeklamepSharedGainsightModule } from '@hcworkspace/teklamep/shared/gainsight';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TeklamepSharedDevextremeImportsModule,
    TeklamepElementselectorUtilModule,
    TeklamepSharedButtonsModule,
    TeklamepSharedLoadingScreenModule,
    EffectsModule.forFeature([ElementSelectorEffects]),
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('TreeView', reducerTreeView),
    StoreModule.forFeature('SelectableProperties', reducerSelectableProperties),
    StoreModule.forFeature('TrimbleId', reducerTrimbleId),
    StoreModule.forFeature('Error', reducerError),
    StoreModule.forFeature('EditComponent', reducerEditComponent),
    StoreModule.forFeature('CommonProperties', reducerCommonProperties),
    StoreModule.forFeature('SelectedItem', reducerSelectedItem),
    EffectsModule.forRoot([ElementSelectorEffects]),
    TeklamepElementselectorGainsightModule,
    TeklamepSharedGainsightModule,
    TeklamepSharedContentServiceModule,
    HttpClientModule,
    TranslocoModule,
    TeklamepSharedStateModule,
    TeklamepSharedUserInfoModule,
  ],
  declarations: [ElementSelectorShellComponent, FiltersComponent, PropertiesTableComponent, TreeViewComponent],
  providers: [ErrorHandlerService, UtilsService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [ElementSelectorShellComponent],
})
export class TeklamepElementselectorShellModule {}
