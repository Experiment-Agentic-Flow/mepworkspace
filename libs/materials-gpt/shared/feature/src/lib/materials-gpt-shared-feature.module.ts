import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  DxButtonModule,
  DxToastModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxDrawerModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { MaterialsGptSharedDataAccessModule } from '@hcworkspace/materials-gpt/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    DxDataGridModule,
    DxPopupModule,
    DxDropDownButtonModule,
    DxToastModule,
    RouterModule,
    SharedUserInterfaceMepSpinnerModule,
    DxDropDownBoxModule,
    DxDrawerModule,
    MaterialsGptSharedDataAccessModule
  ],
  declarations: [SidebarComponent, UserSettingsComponent],
  exports: [SidebarComponent, UserSettingsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptSharedFeatureModule {}
