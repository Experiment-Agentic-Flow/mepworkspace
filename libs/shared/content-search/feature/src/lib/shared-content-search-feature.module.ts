import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { SharedContentSearchDataAccessModule } from '@hcworkspace/shared/content-search/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContentHostDirective } from './directives/content-host.directive';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { SearchPanelComponent } from './components/content-panels/search-panel/search-panel.component';
import { FilterPanelComponent } from './components/content-panels/filter-panel/filter-panel.component';
import { BreadcrumbPanelComponent } from './components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { ResultsPanelComponent } from './components/content-panels/results-panel/results-panel.component';
import { ActionPanelComponent } from './components/content-panels/action-panel/action-panel.component';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ContentSearchTestDoubleComponent } from './doubles/content-search.test-double';

@NgModule({
  imports: [
    SharedContentSearchDataAccessModule,
    CommonModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedContentSearchUiModule,
    UtilsCommonModule
  ],
  exports: [ContentSearchComponent],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    FilterPanelComponent,
    BreadcrumbPanelComponent,
    ResultsPanelComponent,
    ActionPanelComponent,
    ContentHostDirective
  ],
  entryComponents: []
})
export class SharedContentSearchFeatureModule {}

@NgModule({
  exports: [ContentSearchTestDoubleComponent],
  declarations: [ContentSearchTestDoubleComponent]
})
export class SharedContentSearchTestDoublesModule {}
