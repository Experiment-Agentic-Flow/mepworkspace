import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyQuantityCellTemplateComponent } from './components/assembly-details/templates/assembly-quantity-cell-template.component';
import { DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailAttachmentsComponent } from './components/takeoff-audit-trail-attachments/takeoff-audit-trail-attachments.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AssemblyLengthCountDetailsComponent } from './components/assembly-length-count-details/assembly-length-count-details.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { AssemblyItemFrequencyCellTemplateComponent } from './components/assembly-details/templates/assembly-item-frequency-template.component';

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
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ],
  declarations: [
    AssemblyDetailsComponent,
    TakeoffAuditTrailAttachmentsComponent,
    AssemblyQuantityCellTemplateComponent,
    AssemblyItemFrequencyCellTemplateComponent,
    AssemblyLengthCountDetailsComponent,
  ],
  exports: [
    AssemblyDetailsComponent,
    TakeoffAuditTrailAttachmentsComponent,
    AssemblyQuantityCellTemplateComponent,
    AssemblyItemFrequencyCellTemplateComponent,
    AssemblyLengthCountDetailsComponent,
  ],
})
export class HcuiTakeoffUiModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }}
