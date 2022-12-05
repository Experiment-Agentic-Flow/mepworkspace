import { DxButtonModule, DxTooltipModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { SharedContentSearchDataAccessModule } from '@hcworkspace/shared/content-search/data-access';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { ContentHostDirective } from './directives/content-host.directive';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { SearchPanelComponent } from './components/content-panels/search-panel/search-panel.component';
import { FilterPanelComponent } from './components/content-panels/filter-panel/filter-panel.component';
import { BreadcrumbPanelComponent } from './components/content-panels/breadcrumb-panel/breadcrumb-panel.component';
import { ResultsPanelComponent } from './components/content-panels/results-panel/results-panel.component';
import { ActionPanelComponent } from './components/content-panels/action-panel/action-panel.component';
import { ContentSearchComponent } from './container/content-search/content-search.component';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { NgModule } from '@angular/core';
import { ResultFilterPanelComponent } from './components/content-panels/result-filter-panel/result-filter-panel.component';
import { AppliedResultFilterPanelComponent } from './components/content-panels/applied-result-filter-panel/applied-result-filter-panel.component';

import { AngularSplitModule } from 'angular-split';

@NgModule({
  imports: [
    SharedContentSearchDataAccessModule,
    CommonModule,
    DxButtonModule,
    TranslocoModule,
    SharedContentSearchUiModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiModule,
    DxTooltipModule,
    AngularSplitModule
  ],
  exports: [ContentSearchComponent, ContentHostDirective],
  declarations: [
    ContentSearchComponent,
    SearchPanelComponent,
    FilterPanelComponent,
    BreadcrumbPanelComponent,
    ResultsPanelComponent,
    ActionPanelComponent,
    ContentHostDirective,
    ResultFilterPanelComponent,
    AppliedResultFilterPanelComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedContentSearchFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
