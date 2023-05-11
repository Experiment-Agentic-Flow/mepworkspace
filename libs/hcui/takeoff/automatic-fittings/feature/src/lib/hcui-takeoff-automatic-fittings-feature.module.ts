import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { HcuiAutomaticFittingsDataAccessModule } from '../../../data-access/src/lib/hcui-automatic-fittings-data-access.module';
import { TakeoffAutoFittingsToggleComponent } from './components/auto-fittings-toggle/auto-fittings-toggle.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    SharedUserInterfaceToggleButtonModule,
    HcuiAutomaticFittingsDataAccessModule,
    TranslocoModule,
  ],
  declarations: [TakeoffAutoFittingsToggleComponent],
  exports: [TakeoffAutoFittingsToggleComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffAutomaticFittingsFeatureModule {}
