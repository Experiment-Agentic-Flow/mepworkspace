import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DxDataGridModule, DxNumberBoxModule, DxPopupModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { ScalesSettingsComponent } from './components/scales-settings/scales-settings.component';
import { NewScaleComponent } from './components/new-scale/new-scale.component';
import {
  DxListModule,
  DxSelectBoxModule,
  DxButtonModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxCheckBoxModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    SharedLegacyUiModule,
    DxDataGridModule,
    DxPopupModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    DxCheckBoxModule,
    NgSelectModule,
    ReactiveFormsModule,
    DxNumberBoxModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [ScalesSettingsComponent, NewScaleComponent],
  exports: [ScalesSettingsComponent, NewScaleComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedScalesFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
