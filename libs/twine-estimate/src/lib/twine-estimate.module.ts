import { Route } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { TwineCommonModule, CostLibraryWithCostCenterResolverService, UserAppDataResolverService, TwineLibrariesModule } from '@hcworkspace/twine-libraries'

import { EstimatesComponent } from './containers/estimates/estimates.component';
import { EstimateComponent } from './components/estimate/estimate.component';
import { CreateEstimateComponent } from './components/create/create-estimate.component';
import { AddEstimateItemComponent } from './components/add-estimate-item/add-estimate-item.component';
import { EstimateWbsItemRowComponent } from './components/add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateWbsItemContainerComponent } from './components/add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateClItemRowComponent } from './components/add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ModalUrlService } from '@hcworkspace/twine-libraries';
import { TakeoffItemsComponent } from './components/add-estimate-item/takeoff-items/takeoff-items.component';
// import { SpreadsheetComponent } from './components/estimate/spreadsheet.component';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';

import { WjInputModule } from '@grapecity/wijmo.angular2.input';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { InsertColumnComponent } from './components/estimate/insert-column/insert-column.component';
//import { FieldListComponent } from './components/estimate/field-list/field-list.component';
import { SystemWbsesResolverService } from '@hcworkspace/work-breakdown-structures';
import { TwineFeatureGuard } from 'apps/twineui/src/app/services/twine-feature.guard';
import { TeklaLicenseGuard, TeklaCustomerGuard } from '@hcworkspace/teklalicense';
//import { SearchPipe } from './components/estimate/pipes/search.pipe';
import { FormatGridValuePipe } from './components/estimate/spreadsheet/pipes/FormatGridValuePipe';
import { ViewManagerComponent } from './components/view-manager/view-manager.component';
import { ViewPopupComponent } from './components/view-popup/view-popup.component';
import { GroupSortPanelComponent } from './components/estimate/group-sort/group-sort-panel/group-sort-panel.component';
import { GroupSortRowComponent } from './components/estimate/group-sort/group-sort-row/group-sort-row.component';
import { EstimateCanDeactivateGuard } from './components/estimate/services/estimate-can-deactivate-guard';

const authGuards: any[] = [MepAuthGuard, TeklaLicenseGuard, TeklaCustomerGuard, TwineFeatureGuard];

export const estimatingRoutes: Route[] = [
    { path: '', component: EstimatesComponent, canActivate: [...authGuards] },
    { path: 'create', component: CreateEstimateComponent, canActivate: [...authGuards] },
    {
      path: ':estimateId', component: EstimateComponent, canActivate: [...authGuards], canDeactivate: [EstimateCanDeactivateGuard], resolve: {
      costLibrariesWithCostCenters: CostLibraryWithCostCenterResolverService,
      userAppData: UserAppDataResolverService,
      systemWbses: SystemWbsesResolverService
    }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    DragDropModule,
    TwineCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    TwineLibrariesModule
    ],
  declarations: [
    EstimatesComponent,
    EstimateComponent,
    CreateEstimateComponent,
    AddEstimateItemComponent,
    EstimateWbsItemRowComponent,
    EstimateWbsItemContainerComponent,
    EstimateClItemRowComponent,
    TakeoffItemsComponent,
    InsertColumnComponent,
    //FieldListComponent,
    //SearchPipe,
    FormatGridValuePipe,
    ViewManagerComponent,
    GroupSortPanelComponent,
    GroupSortRowComponent,
    ViewPopupComponent
    // SpreadsheetComponent
  ]
})
export class TwineEstimateModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["estimates/create"]);
  }
}
