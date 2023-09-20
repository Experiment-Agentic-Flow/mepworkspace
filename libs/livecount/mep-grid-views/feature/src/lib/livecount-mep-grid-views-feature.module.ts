import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageViewComponent } from './components/manage-view/manage-view.component';
import { DxPopupModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CreateViewComponent } from './components/create-view/create-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedLegacyUiModule
  ],
  declarations: [ManageViewComponent, CreateViewComponent],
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
