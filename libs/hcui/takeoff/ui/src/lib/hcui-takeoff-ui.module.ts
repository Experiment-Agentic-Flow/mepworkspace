import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { TakeoffAddCustomItemComponent } from './components/takeoff-add-custom-item/takeoff-add-custom-item.component';
import { TakeoffAddItemComponent } from './components/takeoff-add-item/takeoff-add-item.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyQuantityCellTemplate } from './components/assembly-details/templates/assembly-quantity-cell-template';
import { DxDataGridModule } from 'devextreme-angular';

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
  ],
  declarations: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent,
    AssemblyQuantityCellTemplate,
  ],
  exports: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent,
    AssemblyQuantityCellTemplate,
  ],
})
export class HcuiTakeoffUiModule {}
