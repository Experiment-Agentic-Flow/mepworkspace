import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TakeoffAutoFittingsToggleComponent } from './components/auto-fittings-toggle/auto-fittings-toggle.component';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { HcuiAutomaticFittingsDataAccessModule } from '../../../data-access/src/lib/hcui-automatic-fittings-data-access.module';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceToggleButtonModule, HcuiAutomaticFittingsDataAccessModule],
  declarations: [TakeoffAutoFittingsToggleComponent],
  exports: [TakeoffAutoFittingsToggleComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class HcuiTakeoffAutomaticFittingsFeatureModule {}
