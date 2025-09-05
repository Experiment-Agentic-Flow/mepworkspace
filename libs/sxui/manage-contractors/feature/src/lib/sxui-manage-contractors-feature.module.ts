import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContractorsListGridComponent } from './components/contractors-list-grid/contractors-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  DxAccordionModule,
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxDrawerModule,
  DxDropDownBoxModule,
  DxListModule,
  DxPopupModule,
  DxProgressBarModule,
  DxRadioGroupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTemplateModule,
  DxTextBoxModule,
  DxTooltipModule
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import {
  ContractorBranchCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-branch-cell-template.component';
import {
  ContractorNameCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-name-cell-template.component';
import {
  ContractorStatusCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-status-cell-template.component';
import {
  ContractorActionsCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-actions-cell-template.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import {
  ContractorStatusDateCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-status-date-cell-template.component';
import { RelationshipDetailsComponent } from './containers/relationship-details/relationship-details.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { AssignPointOfContactComponent } from './components/assign-point-of-contact/assign-point-of-contact.component';
import { DxTagBoxModule } from 'devextreme-angular/ui/tag-box';
import { PointOfContactListComponent } from './components/point-of-contact-list/point-of-contact-list.component';
import { UploadPriceFileComponent } from './components/upload-price-file/upload-price-file.component';
import { EditRelationshipComponent } from './components/edit-relationship/edit-relationship.component';
import { SxuiUtilsCommonModule } from 'libs/sxui/utils-common/src';
import {
  ContractorHeaderCustomCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-header-custom-cell-template';
import {
  ContractorCustomCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-custom-cell-template.component';
import {
  ContractorGroupHeaderCustomCellTemplateComponent
} from './components/contractors-list-grid/templates/contractor-group-header-cell-template.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  SharedUserInterfaceMepAppliedResultFilterModule
} from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { ContractorListGridResolverService } from './services/contractor-list-grid-resolver.service';
import { SxuiManageContractorsDataAccessModule } from '@hcworkspace/sxui/manage-contractors/data-access';

export const manageContractorsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContractorsListGridComponent,
    resolve: { data: ContractorListGridResolverService }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(manageContractorsFeatureRoutes),
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    TooltipModule,
    NgSelectModule,
    DxCheckBoxModule,
    SharedUserInterfaceMepGridModule,
    SharedLegacyUiModule,
    DxDrawerModule,
    DxAccordionModule,
    DxScrollViewModule,
    DxTemplateModule,
    SharedUserInterfaceMepChipsModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDropDownBoxModule,
    DxButtonModule,
    DxListModule,
    DxTagBoxModule,
    DxRadioGroupModule,
    DxProgressBarModule,
    DxDataGridModule,
    SxuiUtilsCommonModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepAppliedResultFilterModule,
    SxuiManageContractorsDataAccessModule
  ],
  declarations: [
    ContractorsListGridComponent,
    ContractorBranchCellTemplateComponent,
    ContractorNameCellTemplateComponent,
    ContractorStatusCellTemplateComponent,
    ContractorActionsCellTemplateComponent,
    ContractorStatusDateCellTemplateComponent,
    RelationshipDetailsComponent,
    AssignPointOfContactComponent,
    PointOfContactListComponent,
    EditRelationshipComponent,
    UploadPriceFileComponent,
    ContractorHeaderCustomCellTemplateComponent,
    ContractorCustomCellTemplateComponent,
    ContractorGroupHeaderCustomCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true
    }
  ]
})
export class SxuiManageContractorsFeatureModule {
}
