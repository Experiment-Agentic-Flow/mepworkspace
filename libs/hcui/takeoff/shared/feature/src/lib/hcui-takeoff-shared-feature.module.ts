import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';

import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TakeoffPanelComponent } from './components/takeoff-panel/takeoff-panel.component';
import { HcuiTakeoffSharedDataAccessModule } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from './components/takeoff-measure/takeoff-measure.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffSharedDataAccessModule,
    DxNumberBoxModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
  ],
  declarations: [TakeoffPanelComponent, TakeoffMeasureComponent],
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
  exports: [TakeoffPanelComponent, TakeoffMeasureComponent],
})
export class HcuiTakeoffSharedFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
