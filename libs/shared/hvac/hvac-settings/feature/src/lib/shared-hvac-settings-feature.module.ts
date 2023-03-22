import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeasurementUnitsComponent } from './components/measurement-units/measurement-units.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
  ],
  declarations: [UserSettingsComponent, MeasurementUnitsComponent],
})
export class SharedHvacSettingsFeatureModule { }
