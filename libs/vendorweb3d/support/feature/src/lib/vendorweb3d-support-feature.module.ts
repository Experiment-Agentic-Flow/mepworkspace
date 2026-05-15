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
import { SupportComponent } from './containers/support/support.component';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { HelpComponent } from './components/help/help.component';
import {
  DxAccordionModule,
  DxButtonModule,
  DxDropDownBoxModule,
  DxListModule,
  DxSelectBoxModule,
  DxTextAreaModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { ContactUsComponent } from './components/contact-us/contact-us.component';
import { ContactUsBlockComponent } from './components/contact-us/contact-us-block/contact-us-block.component';
import { ContactUsFormComponent } from './components/contact-us/contact-us-form/contact-us-form.component';
import { LetterListPipe } from './pipes/letter-list.pipe';
import { ConnectApplicationsComponent } from './components/connect-applications/connect-applications.component';
import { 
  ConnectApplicationsItemComponent 
} from './components/connect-applications/connect-applications-item/connect-applications-item.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ConnectApplicationsGuard } from './guards/connect-applications.guard';

export const supportRoutes: Route[] = [
  {
    path: '',
    component: SupportComponent,
    children: [
      { path: 'help', component: HelpComponent },
      { path: 'contact-us', component: ContactUsComponent },
      // redirect user to hopage is case they try to access connect applications because this feature should not be available in PROD environment
      { path: 'connect-applications', redirectTo: '/homepage', pathMatch: 'full' },
    ],
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(supportRoutes),
    DxTextBoxModule,
    DxTextAreaModule,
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
    DxAccordionModule,
    DxSelectBoxModule,
    DxDropDownBoxModule,
    DxListModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    SupportComponent,
    HelpComponent,
    ContactUsComponent,
    ContactUsBlockComponent,
    ContactUsFormComponent,
    LetterListPipe,
    ConnectApplicationsComponent,
    ConnectApplicationsItemComponent,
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
export class Vendorweb3dSupportFeatureModule {}
