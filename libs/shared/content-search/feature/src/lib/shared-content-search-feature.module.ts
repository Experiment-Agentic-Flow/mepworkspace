import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { SharedContentSearchDataAccessModule } from '@hcworkspace/shared/content-search/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContentHostDirective } from './components/content-panels/content-host.directive';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { SearchPanelComponent } from './components/content-panels/search-panel/search-panel.component';
import { ResultsPanelComponent } from './components/content-panels/results-panel/results-panel.component';
import { ActionPanelComponent } from './components/content-panels/action-panel/action-panel.component';

@NgModule({
  imports: [
    SharedContentSearchDataAccessModule,
    CommonModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedContentSearchUiModule
  ],
  exports: [
    ContentSearchComponent
  ],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    ResultsPanelComponent,
    ActionPanelComponent,
    ContentHostDirective
  ],
  entryComponents: []
})
export class SharedContentSearchFeatureModule {}
