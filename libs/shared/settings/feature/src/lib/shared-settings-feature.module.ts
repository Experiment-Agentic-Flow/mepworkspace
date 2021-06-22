import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SettingsResolverService } from './services/settings-resolver.service';
import { DxTabPanelModule } from 'devextreme-angular';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';


export const settingsRoutes: Route[] = [
  {
    path: '', component: SettingsManagementComponent,
    resolve: {
      SettingsResolverService
    }
  }
];

@NgModule({
  imports: [
    CommonModule,
    DxTabPanelModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule
  ],
  declarations: [SettingsManagementComponent, UserSettingsComponent],
  exports: [SettingsManagementComponent, RouterModule],
  providers: [SettingsResolverService]
})
export class SharedSettingsFeatureModule { }
