import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeasurementUnitsComponent } from './components/measurement-units/measurement-units.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [UserSettingsComponent, MeasurementUnitsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedHvacSettingsFeatureModule { }
