import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxButtonModule, DxFormModule, DxValidationSummaryModule } from 'devextreme-angular';
import { DxiItemModule } from 'devextreme-angular/ui/nested';

import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';

import { RegionSelectionComponent } from './region-selection/region-selection.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    component: RegionSelectionComponent
  }
];

@NgModule({
  imports: [
    CommonModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    DxFormModule,
    DxiItemModule,
    DxButtonModule,
    DxValidationSummaryModule,
    UtilsCommonModule,
    SharedUiModule,
    SharedApplicationSettingsDataAccessModule,
    TranslocoModule,
    RouterModule.forChild(routes)
  ],
  // providers: [
  //   {
  //     provide: TRANSLOCO_SCOPE,
  //     useValue: {
  //       scope: scopeName,
  //       loader: scopeLoader
  //     },
  //     multi: true
  //   }
  // ],
  declarations: [RegionSelectionComponent],
})

export class SharedApplicationSettingsFeatureModule {
  // static overrideTranslations(translation: any) {
  //   overrideTranslations(translation);
  // }
}
