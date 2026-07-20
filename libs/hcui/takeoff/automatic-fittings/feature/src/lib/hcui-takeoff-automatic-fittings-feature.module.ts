import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { HcuiAutomaticFittingsDataAccessModule } from '../../../data-access/src/lib/hcui-automatic-fittings-data-access.module';
import { TakeoffAutoFittingsToggleComponent } from './components/auto-fittings-toggle/auto-fittings-toggle.component';
import { featureScopeFactory } from './transloco.scope';
import { AutoFittingsComponent } from './components/auto-fittings/auto-fittings.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffAutoFittingsPreviewComponent } from './components/takeoff-auto-fittings-preview/takeoff-auto-fittings-preview.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@NgModule({
  imports: [
    CommonModule,
    SharedUserInterfaceToggleButtonModule,
    HcuiAutomaticFittingsDataAccessModule,
    TranslocoModule,
    HcuiSharedLegacyUiModule,
    HcuiTakeoffCoreFeatureModule,
    SharedUserInterfaceMepGridModule,
  ],
  declarations: [TakeoffAutoFittingsToggleComponent, AutoFittingsComponent, TakeoffAutoFittingsPreviewComponent],
  exports: [TakeoffAutoFittingsToggleComponent, AutoFittingsComponent, TakeoffAutoFittingsPreviewComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffAutomaticFittingsFeatureModule {}
