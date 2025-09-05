import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RequestLicenseComponent } from './containers/request-license/request-license.component';
import { RequestLicenseHeaderComponent } from './components/request-license-header/request-license-header.component';
import { RequestLicenseFormComponent } from './components/request-license-form/request-license-form.component';
import { RequestLicenseSuccessComponent } from './components/request-license-success/request-license-success.component';
import { DxButtonModule, DxTextBoxModule, DxTooltipModule } from 'devextreme-angular';
import { FormBlockTitleComponent } from './components/request-license-form/form-block-title/form-block-title.component';
import { FormLicenseBlockComponent } from './components/request-license-form/form-license-block/form-license-block.component';
import { IntegerOnlyDirective } from './directives/integer-only.directive';

export const requestLicenseRoutes: Route[] = [
  {
    path: '',
    component: RequestLicenseComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(requestLicenseRoutes),
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    DxButtonModule,
    DxTooltipModule,
    DxTextBoxModule,
  ],
  declarations: [
    RequestLicenseComponent,
    RequestLicenseHeaderComponent,
    RequestLicenseFormComponent,
    RequestLicenseSuccessComponent,
    FormBlockTitleComponent,
    FormLicenseBlockComponent,
    IntegerOnlyDirective,
  ],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Vendorweb3dRequestLicenseFeatureModule {}
