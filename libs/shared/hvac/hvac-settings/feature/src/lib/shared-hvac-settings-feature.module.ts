import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeasurementUnitsComponent } from './components/measurement-units/measurement-units.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';

@NgModule({
  imports: [CommonModule],
  declarations: [UserSettingsComponent, MeasurementUnitsComponent],
})
export class SharedHvacSettingsFeatureModule {}
