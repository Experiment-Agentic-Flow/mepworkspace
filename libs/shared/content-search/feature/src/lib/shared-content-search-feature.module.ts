import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { SearchPanelComponent } from './content-panels/search-panel/search-panel.component';
import { ResultsPanelComponent } from './content-panels/results-panel/results-panel.component';
import { ActionPanelComponent } from './content-panels/action-panel/action-panel.component';
import { SharedContentSearchDataAccessModule } from '@hcworkspace/shared/content-search/data-access';

@NgModule({
  imports: [
    SharedContentSearchDataAccessModule,
    CommonModule,
    DxButtonModule
  ],
  exports: [
    ContentSearchComponent
  ],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    ResultsPanelComponent,
    ActionPanelComponent
  ]
})
export class SharedContentSearchFeatureModule {}
