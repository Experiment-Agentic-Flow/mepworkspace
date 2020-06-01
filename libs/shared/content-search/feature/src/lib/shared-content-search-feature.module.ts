import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { ActionPanelComponent } from './components/content-panels/action-panel/action-panel.component';
import { SearchPanelComponent } from './components/content-panels/search-panel/search-panel.component';
import { ResultsPanelComponent } from './components/content-panels/results-panel/results-panel.component';
import { SearchBarComponent } from './components/default-components/search-bar/search-bar.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContentHostDirective } from './components/content-panels/content-host.directive';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
  ],
  exports: [
    ContentSearchComponent
  ],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    ResultsPanelComponent,
    ActionPanelComponent,
    SearchBarComponent,
    ContentHostDirective
  ],
  entryComponents: [SearchBarComponent]
})
export class SharedContentSearchFeatureModule {}
