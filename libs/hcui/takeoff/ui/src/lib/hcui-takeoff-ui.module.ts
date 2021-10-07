import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { TakeoffAddCustomItemComponent } from './components/takeoff-add-custom-item/takeoff-add-custom-item.component';
import { TakeoffAddItemComponent } from './components/takeoff-add-item/takeoff-add-item.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyQuantityCellTemplateComponent } from './components/assembly-details/templates/assembly-quantity-cell-template.component';
import { DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailAttachmentsComponent } from './components/takeoff-audit-trail-attachments/takeoff-audit-trail-attachments.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    HcuiSharedUiModule,
    HcuiSharedFeatureModule,
    NgSelectModule,
    ReactiveFormsModule,
    DxDataGridModule,
    SharedUserInterfaceMepGridModule,
    HcuiWbsFeatureModule,
    SharedUserInterfaceMepSliderPanelModule
  ],
  declarations: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent,
    TakeoffAuditTrailAttachmentsComponent,
    AssemblyQuantityCellTemplateComponent,
  ],
  exports: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent,
    TakeoffAuditTrailAttachmentsComponent,
    AssemblyQuantityCellTemplateComponent,
  ],
})
export class HcuiTakeoffUiModule {}
