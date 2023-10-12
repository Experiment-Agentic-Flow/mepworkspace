import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule } from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { HcuiTakeoffCoreDataAccessModule } from '@hcworkspace/hcui/takeoff/core/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NgSelectModule } from '@ng-select/ng-select';
import { TakeoffMeasureComponent } from './components/takeoff-measure/takeoff-measure.component';
import { TakeoffPanelComponent } from './components/takeoff-panel/takeoff-panel.component';
import { MEPFormTemplateDirective } from './directives/mep-form-template.directive';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffPricingComponent } from './components/takeoff-pricing/takeoff-pricing.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { TakeoffLaborComponent } from './components/takeoff-labor/takeoff-labor.component';
import { TakeoffPricingAndLaborComponent } from './components/takeoff-pricing-and-labor/takeoff-pricing-and-labor.component';
import { TakeoffSearchComponent } from './components/takeoff-search/takeoff-search.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffCoreDataAccessModule,
    DxNumberBoxModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NgSelectModule,
    SharedUserInterfaceMepGridModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedLegacyUiModule,
    HcuiSharedLegacyUiModule,
  ],
  declarations: [
    TakeoffPanelComponent,
    TakeoffMeasureComponent,
    MEPFormTemplateDirective,
    TakeoffPricingComponent,
    TakeoffLaborComponent,
    TakeoffPricingAndLaborComponent,
    TakeoffSearchComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [
    TakeoffPanelComponent,
    TakeoffMeasureComponent,
    MEPFormTemplateDirective,
    TakeoffPricingComponent,
    TakeoffLaborComponent,
    TakeoffPricingAndLaborComponent,
    TakeoffSearchComponent
  ],
})
export class HcuiTakeoffCoreFeatureModule {}
