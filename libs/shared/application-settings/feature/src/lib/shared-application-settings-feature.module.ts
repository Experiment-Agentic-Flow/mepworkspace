import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxButtonModule, DxFormModule, DxValidationSummaryModule } from 'devextreme-angular';
import { DxiItemModule } from 'devextreme-angular/ui/nested';

import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';

import { RouterModule, Routes } from '@angular/router';
import { RegionSelectionComponent } from './region-selection/region-selection.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

const routes: Routes = [
  {
    path: '',
    component: RegionSelectionComponent,
  },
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
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiModule,
    SharedApplicationSettingsDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    RouterModule.forChild(routes),
    SharedUserInterfaceMepSpinnerModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  declarations: [RegionSelectionComponent],
})
export class SharedApplicationSettingsFeatureModule {}
