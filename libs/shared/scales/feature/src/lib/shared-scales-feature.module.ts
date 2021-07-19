import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular'; 
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScalesSettingsComponent } from './components/scales-settings/scales-settings.component';

@NgModule({
  imports: [CommonModule, UtilsCommonModule, SharedUserInterfaceMepGridModule, SharedUserInterfaceMepToolbarModule, DxDataGridModule],
  declarations: [ScalesSettingsComponent],
  exports: [ScalesSettingsComponent]
})
export class SharedScalesFeatureModule {}
