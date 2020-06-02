import { NgModule } from '@angular/core';
import { DxButtonModule, DxDataGridModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { SearchPanelComponent } from './content-panels/search-panel/search-panel.component';
import { ResultsPanelComponent } from './content-panels/results-panel/results-panel.component';
import { ActionPanelComponent } from './content-panels/action-panel/action-panel.component';
import { ResultsComponent } from './components/results/results.component';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    DxDataGridModule
  ],
  exports: [
    ContentSearchComponent
  ],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    ResultsPanelComponent,
    ResultsComponent,
    ActionPanelComponent
  ]
})
export class SharedContentSearchFeatureModule {}
