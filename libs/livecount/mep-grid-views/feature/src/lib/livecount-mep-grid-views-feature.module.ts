import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageViewComponent } from './components/manage-view/manage-view.component';
import { DxButtonModule, DxMenuModule, DxPopupModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CreateViewComponent } from './components/create-view/create-view.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ViewOptionsComponent } from './components/view-options/view-options.component';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxMenuModule,
    DxButtonModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedLegacyUiModule
  ],
    declarations: [ManageViewComponent, CreateViewComponent, ViewOptionsComponent],
  exports: [ManageViewComponent, ViewOptionsComponent],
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
