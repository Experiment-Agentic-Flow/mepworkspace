import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import { StoreModule } from '@ngrx/store';
import { reducerFilters, reducerTreeView } from './+state/es-shell.reducer';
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
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen'
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { ErrorHandlerService } from './error-handler.service';
import { UtilsService } from './utils/utils-service';
import { InputDirective } from '../../../util/src/lib/input.directive';


@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxListModule,
    SharedButtonsModule,
    SharedLoadingScreenModule,
    EffectsModule.forFeature([ESEffects]),
    StoreModule.forFeature('Filters', reducerFilters),
    StoreModule.forFeature('TreeView', reducerTreeView),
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
