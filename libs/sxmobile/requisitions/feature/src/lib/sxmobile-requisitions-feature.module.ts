import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { RequisitionsComponent } from "./containers/requisitions/requisitions.component";

export const requisitionsRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: RequisitionsComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(requisitionsRoutes),
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepCardModule,
  ],
  declarations: [
    RequisitionsComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SxmobileRequisitionsFeatureModule {}
