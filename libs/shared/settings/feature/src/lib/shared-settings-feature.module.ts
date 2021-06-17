import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route,RouterModule } from '@angular/router';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';

export const settingsRoutes: Route[] = [
  { path: '', component: SettingsManagementComponent  }
];

@NgModule({
  imports: [CommonModule],
  declarations: [SettingsManagementComponent],
  exports: [SettingsManagementComponent,RouterModule]
})
export class SharedSettingsFeatureModule {}
