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

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    HcuiSharedUiModule,
    HcuiSharedFeatureModule,
    NgSelectModule,
    ReactiveFormsModule
  ],
  declarations: [AssemblyDetailsComponent, TakeoffAddCustomItemComponent, TakeoffAddItemComponent],
  exports: [AssemblyDetailsComponent, TakeoffAddCustomItemComponent, TakeoffAddItemComponent],
})
export class HcuiTakeoffUiModule {}
