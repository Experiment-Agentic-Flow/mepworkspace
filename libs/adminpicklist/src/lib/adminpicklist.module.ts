import { SearchItemComponent } from './components/search-item/search-item.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AdminpicklistComponent } from './containers/adminpicklist/adminpicklist.component';
import {
  DxFormModule,
  DxButtonModule,
  DxPopupModule,
  DxValidationSummaryModule,
  DxListModule,
  DxDataGridModule,
  DxSelectBoxModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { PicklistComponent } from './components/picklist/picklist.component';
import { PicklistUpdateComponent } from './components/picklist-update/picklist-update.component';
import { ShareModule } from '@hcworkspace/share';
import { PicklistPartComponent } from './components/picklist-part/picklist-part.component';
import { ManagePicklistComponent } from './components/manage-picklist/manage-picklist.component';
import { ManagePartsComponent } from './components/manage-parts/manage-parts.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';

export const adminpicklistRoutes: Route[] = [
  { path: '', component: AdminpicklistComponent, canActivate: [MepAuthenticateGuard] },
];

@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    RouterModule,
    DxFormModule,
    DxButtonModule,
    DxPopupModule,
    DxValidationSummaryModule,
    DxListModule,
    DxDataGridModule,
    DxSelectBoxModule,
    NgSelectModule,
    FormsModule,
    ShareModule,
    EstimateModelsModule,
    HcuiSharedUiModule
  ],
  declarations: [
    AdminpicklistComponent,
    PicklistComponent,
    PicklistUpdateComponent,
    PicklistPartComponent,
    ManagePicklistComponent,
    ManagePartsComponent,
    SearchItemComponent,
  ],
})
export class AdminpicklistModule {}
