import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import { StoreModule } from '@ngrx/store';
import { reducer } from './+state/es-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ESEffects } from './+state/es-shell.effects';
import { FiltersComponent } from './filters/filters.component';
import { PropertiesTableComponent } from './properties-table/properties-table.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { DxTreeViewModule, DxSelectBoxModule } from 'devextreme-angular';

import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { ErrorHandlerService } from './error-handler.service';

@NgModule({
  imports: [
    CommonModule,
    DxTreeViewModule,
    DxSelectBoxModule,
    SharedButtonsModule,
    StoreModule.forFeature('ElementSelector', reducer),
    EffectsModule.forRoot([ESEffects])
  ],
  declarations: [
    ElementSelectorShellComponent,
    FiltersComponent,
    PropertiesTableComponent,
    TreeViewComponent
  ],
  providers: [ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule { }
