import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { DxButtonModule, DxDropDownBoxModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageTypicalsComponent } from './containers/manage-typicals/manage-typicals.component';
import { HcuitypicalsUiModule } from '@hcworkspace/hcui/typicals/ui';
import { FormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';

@NgModule({
  imports: [
    CommonModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxDropDownBoxModule,
    HcuitypicalsUiModule,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepChipsModule,
  ],
  declarations: [
    ManageTypicalsComponent,
  ],
  exports: [
    ManageTypicalsComponent,
  ],
})
export class HcuiTypicalsFeatureModule {}
