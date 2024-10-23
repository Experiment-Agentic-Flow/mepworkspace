import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SupportComponent } from './containers/support/support.component';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { HelpComponent } from './components/help/help.component';
import { DxButtonModule } from 'devextreme-angular';
import { HelpTextBlockComponent } from './components/help/help-text-block/help-text-block.component';
import { HelpResourceComponent } from './components/help/help-resource/help-resource.component';

export const supportRoutes: Route[] = [
  {
    path: '',
    component: SupportComponent,
    children: [{ path: 'help', component: HelpComponent }],
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(supportRoutes),
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    Vendorweb3dSharedFeatureModule,
    Vendorweb3dHomePageFeatureModule,
    DxButtonModule,
  ],
  declarations: [SupportComponent, HelpComponent, HelpTextBlockComponent, HelpResourceComponent],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class Vendorweb3dSupportFeatureModule {}
