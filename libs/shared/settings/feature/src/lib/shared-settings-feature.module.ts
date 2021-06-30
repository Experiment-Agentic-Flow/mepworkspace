import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import {UtilsCommonModule} from '@hcworkspace/utils-common';
import {NgSelectModule} from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SettingsResolverService } from './services/settings-resolver.service';
import {DxDataGridModule, DxTabPanelModule} from 'devextreme-angular';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { ScaleSettingsComponent } from './components/scale-settings/scale-settings.component';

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
    TranslocoModule,
    UtilsCommonModule,
    DxDataGridModule,
    NgSelectModule
  ],
  declarations: [SettingsManagementComponent, UserSettingsComponent, ScaleSettingsComponent],
  exports: [SettingsManagementComponent, ScaleSettingsComponent, RouterModule],
  providers: [SettingsResolverService]
})
export class SharedSettingsFeatureModule { }
