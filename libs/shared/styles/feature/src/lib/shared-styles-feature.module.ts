import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StylesOverviewComponent } from './components/styles-overview/styles-overview.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUiModule } from '@hcworkspace/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxDataGridModule,
    SharedUiModule,
  ],
  declarations: [StylesOverviewComponent],
  exports: [StylesOverviewComponent],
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
export class SharedStylesFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
