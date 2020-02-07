import { Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from "./common/twine-common.module";

import { AuthguardService } from '@hcworkspace/authenticate';

import { EstimatesComponent } from "./containers/estimates.component"
import { EstimateComponent } from "./containers/estimate/estimate.component"
import { CreateEstimateComponent } from "./components/estimates/create/create-estimate.component"
import { ModalUrlService } from './utils/modal-url-service';

export const estimatingRoutes: Route[] = [
  { path: '', component: EstimatesComponent, canActivate: [AuthguardService] },
  { path: 'create', component: CreateEstimateComponent, canActivate: [AuthguardService] },
  { path: ':estimateId', component: EstimateComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    TwineCommonModule
  ],
  declarations: [
    EstimatesComponent,
    EstimateComponent,
    CreateEstimateComponent
  ]
})
export class TwineEstimatingModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["estimates/create"]);
  }
}