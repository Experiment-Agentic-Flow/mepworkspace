import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageViewComponent } from './components/manage-view/manage-view.component';
import { DxPopupModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NewViewComponent } from './components/new-view/new-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserSettingsDataAccessModule,
  ],
  declarations: [ManageViewComponent, NewViewComponent],
  exports: [ManageViewComponent],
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
export class LivecountMepGridViewsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
