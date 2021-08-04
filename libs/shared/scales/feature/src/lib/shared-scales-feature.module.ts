import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScalesSettingsComponent } from './components/scales-settings/scales-settings.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxDataGridModule
  ],
  declarations: [ScalesSettingsComponent],
  exports: [ScalesSettingsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ]
})
export class SharedScalesFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
