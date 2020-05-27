import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { SearchPanelComponent } from './content-panels/search-panel/search-panel.component';
import { ResultsPanelComponent } from './content-panels/results-panel/results-panel.component';

@NgModule({
  imports: [
    CommonModule
  ],
  exports: [
    ContentSearchComponent
  ],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    ResultsPanelComponent
  ]
})
export class SharedContentSearchFeatureModule {}
