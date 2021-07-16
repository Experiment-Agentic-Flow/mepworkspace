import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScalesComponent } from './components/scales/scales.component';
import { DxDataGridModule } from 'devextreme-angular'; 
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [CommonModule, UtilsCommonModule, SharedUserInterfaceMepGridModule, SharedUserInterfaceMepToolbarModule, DxDataGridModule],
  declarations: [ScalesComponent],
  exports: [ScalesComponent]
})
export class SharedScalesFeatureModule {}
