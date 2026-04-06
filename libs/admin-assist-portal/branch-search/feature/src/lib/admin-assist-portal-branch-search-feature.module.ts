import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { BranchSearchComponent } from './containers/branch-search.component';
import { DxSelectBoxModule } from 'devextreme-angular';
import { ReactiveFormsModule } from '@angular/forms';
import { BranchSearchGridComponent } from './components/branch-search-grid/branch-search-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ActionsCellTemplateComponent } from './components/branch-search-grid/templates/actions-cell-template.component';
import { StatusCellTemplateComponent } from './components/branch-search-grid/templates/status-cell-template.component';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';
import { TooltipCellTemplateComponent } from './components/branch-search-grid/templates/tooltip-cell-template.component';
import { AddressCellTemplateComponent } from './components/branch-search-grid/templates/address-cell-template.component';
import { PhoneCellTemplateComponent } from './components/branch-search-grid/templates/phone-cell-template.component';
import { UserNameCellTemplateComponent } from './components/branch-search-grid/templates/user-name-cell-template.component';
import { EmailAddressCellTemplateComponent } from './components/branch-search-grid/templates/email-address-cell-template.component';
import { NewIntegrationModal } from './components/new-integration-modal/new-integration.modal';
import { UserRoleTypeDisplayPipe } from 'libs/admin-assist-portal/shared/feature/src/lib/pipes/user-role-type-display.pipe';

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
    //Modals
    NewIntegrationModal,
  ],
  providers: [
    UserRoleTypeDisplayPipe,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminAssistPortalBranchSearchFeatureModule {}
