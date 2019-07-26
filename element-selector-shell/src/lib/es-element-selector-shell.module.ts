import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import { StoreModule } from '@ngrx/store';
import {
  reducerFilters,
  reducerTreeView,
  reducerSelectableProperties
} from './+state/es-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ESEffects } from './+state/es-shell.effects';
import { FiltersComponent } from './filters/filters.component';
import { PropertiesTableComponent } from './properties-table/properties-table.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { HttpClientModule } from '@angular/common/http';
import {
  DxTreeViewModule,
  DxSelectBoxModule,
  DxListModule
} from 'devextreme-angular';
import { SharedDataAccessMsdsModule } from '@contentselectorworkspacenew/shared/data-access-msds';

import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { ErrorHandlerService } from './error-handler.service';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { InputDirective } from '@contentselectorworkspacenew/es/util';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxListModule,
    SharedButtonsModule,
    EffectsModule.forFeature([ESEffects]),
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('TreeView', reducerTreeView),
    StoreModule.forFeature('SelectableProperties', reducerSelectableProperties),
    EffectsModule.forRoot([ESEffects]),
    SharedDataAccessMsdsModule
  ],
  declarations: [
    ElementSelectorShellComponent,
    FiltersComponent,
    PropertiesTableComponent,
    TreeViewComponent,
    InputDirective
  ],
  providers: [
    ErrorHandlerService,
    UtilsService,
    { provide: ErrorHandler, useClass: ErrorHandlerService }
  ],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule {}
