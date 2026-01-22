import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { BranchSearchComponent } from './containers/branch-search.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { ReactiveFormsModule } from '@angular/forms';
import { BranchSearchGridComponent } from './components/branch-search-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ActionsCellTemplateComponent } from './components/templates/actions-cell-template.component';
import { StatusCellTemplateComponent } from './components/templates/status-cell-template.component';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';
import { TooltipCellTemplateComponent } from './components/templates/tooltip-cell-template.component';
import { AddressFormatPipe } from './pipes/address-format.pipe';
import { AddressCellTemplateComponent } from './components/templates/address-cell-template.component';
import { PhoneNumberFormatPipe } from './pipes/phone-number-format.pipe';
import { PhoneCellTemplateComponent } from './components/templates/phone-cell-template.component';
import { UserNameFormatPipe } from './pipes/user-name-format.pipe';
import { UserNameCellTemplateComponent } from './components/templates/user-name-cell-template.component';
import { EmailAddressCellTemplateComponent } from './components/templates/email-address-cell-template.component';

export const branchSearchFeatureRoutes: Routes = [
  {
    path: '',
    component: BranchSearchComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxSelectBoxModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSpinnerModule,
    AdminAssistPortalSharedFeatureModule,
    RouterModule.forChild(branchSearchFeatureRoutes)
  ],
  declarations: [
    //Components
    BranchSearchComponent, 
    BranchSearchGridComponent,
    //Grid Cell Templates
    StatusCellTemplateComponent,
    ActionsCellTemplateComponent,
    TooltipCellTemplateComponent,
    AddressCellTemplateComponent,
    PhoneCellTemplateComponent,
    UserNameCellTemplateComponent,
    EmailAddressCellTemplateComponent,
    //Pipes
    AddressFormatPipe,
    PhoneNumberFormatPipe,
    UserNameFormatPipe
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalBranchSearchFeatureModule {}