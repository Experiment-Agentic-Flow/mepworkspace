import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementSelectorShellComponent } from './element-selector-shell/element-selector-shell.component';
import { StoreModule } from '@ngrx/store';
import { reducer } from './+state/es-shell.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ESEffects } from './+state/es-shell.effects';
import { FiltersComponent } from './filters/filters.component';
import { PropertiesTableComponent } from './properties-table/properties-table.component';
import { TreeViewComponent } from './tree-view/tree-view.component';
import { DxTreeViewModule } from 'devextreme-angular';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    DxTreeViewModule,
    StoreModule.forFeature('ElementSelector', reducer),
    EffectsModule.forRoot([ESEffects])
  ],
  declarations: [
    ElementSelectorShellComponent,
    FiltersComponent,
    PropertiesTableComponent,
    TreeViewComponent
  ],
  exports: [ElementSelectorShellComponent]
})
export class EsElementSelectorShellModule {}
