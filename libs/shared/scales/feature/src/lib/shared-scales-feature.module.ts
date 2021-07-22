import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxNumberBoxModule, DxPopupModule } from 'devextreme-angular'; 
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScalesSettingsComponent } from './components/scales-settings/scales-settings.component';
import { NewScaleComponent } from './components/new-scale/new-scale.component';
import { DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, DxCheckBoxModule} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  imports: [
    CommonModule, 
    UtilsCommonModule, 
    SharedUserInterfaceMepGridModule, 
    SharedUserInterfaceMepToolbarModule, 
    DxDataGridModule, 
    DxPopupModule,
    DxListModule, 
    DxSelectBoxModule, 
    DxButtonModule, 
    DxTextBoxModule, 
    DxTooltipModule, 
    DxCheckBoxModule,
    NgSelectModule,
    FormsModule, 
    ReactiveFormsModule,
    DxNumberBoxModule
  ],
  declarations: [ScalesSettingsComponent, NewScaleComponent],
  exports: [ScalesSettingsComponent, NewScaleComponent]
})
export class SharedScalesFeatureModule {}
