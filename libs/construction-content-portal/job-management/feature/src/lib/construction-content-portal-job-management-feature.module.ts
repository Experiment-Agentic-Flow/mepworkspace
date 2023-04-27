import { DxToastModule } from 'devextreme-angular/ui/toast';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  DxTooltipModule,
  DxTreeListModule,
  DxTemplateModule,
  DxButtonModule,
  DxPopoverModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDateBoxModule,
  DxTextAreaModule,
  DxDataGridModule,
  DxAccordionModule,
  DxDropDownButtonModule,
  DxRadioGroupModule
} from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

import { JobManagementSummaryGridComponent } from './components/job-management-summary-grid/job-management-summary-grid.component';
import { JobImportComponent } from './components/job-import/job-import.component';
import { DndDirective } from './directives/dnd.directive';
import { AddNewManufacturerComponent } from './components/add-new-manufacturer/add-new-manufacturer.component';
import { AddNewHeaderComponent } from './components/add-new-header/add-new-header.component';
import { JobConfigurationComponent } from './components/job-configuration/job-configuration.component';
import { JobConfigurationReviewComponent } from './components/job-configuration-review/job-configuration-review.component';
import { JobConfigurationGridComponent } from './components/job-configuration-grid/job-configuration-grid.component';
import { MappedToCellTemplateComponent } from './components/job-configuration-grid/templates/mapped-to-cell-template.component';
import { MappedToPropertyTemplateComponent } from './components/property-value-mapping/templates/mapped-to-property-template.component';
import { ImportedHeaderCellTemplateComponent } from './components/job-configuration-grid/templates/imported-header-cell-template.component';
import { NotesCellTemplateComponent } from './components/job-configuration-grid/templates/notes-cell-template.component';
import { ApprovalStatusCellTemplateComponent } from './components/job-configuration-grid/templates/approval-status-cell-template.component';
import { MapStatusCellTemplateComponent } from './components/job-configuration-grid/templates/map-status-cell-template.component';
import { BusinessRulesCellTemplateComponent } from './components/job-configuration-grid/templates/business-rules-cell-template.component';
import { JobTransformationComponent } from './components/job-transformation/job-transformation.component';
import { PropertyGroupTemplateComponent } from './components/job-configuration-grid/templates/property-group-template.component';
import { DerivedHeaderGridComponent } from './components/job-transformation/draggable-grid-components/derived-header-grid.component';
import { DerivedUomGridComponent } from './components/job-transformation/draggable-grid-components/derived-uom-grid.component';
import { DerivedValueGridComponent } from './components/job-transformation/draggable-grid-components/derived-value-grid.component';
import { JobConfigurationReworkComponent } from './components/job-configuration-rework/job-configuration-rework.component';
import { JobsPreviewGridComponent } from './components/jobs-preview-grid/jobs-preview-grid.component';
import { AttributeValueMappingComponent } from './components/attribute-value-mapping/attribute-value-mapping.component';
import { CoreValueMappingComponent } from './components/core-value-mapping/core-value-mapping.component';
import { PriceValueMappingComponent } from './components/price-value-mapping/price-value-mapping.component';
import { SpecificationValueMappingComponent } from './components/specification-value-mapping/specification-value-mapping.component';
import { PropertyValueMappingComponent } from './components/property-value-mapping/property-value-mapping.component';
import { AddNewHeaderMapComponent } from './components/add-new-header-map/add-new-header-map.component';
import { AddNewPropertyValueComponent } from './components/add-new-property-value/add-new-property-value.component';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { JobManagementActionsCellTemplateComponent } from './components/job-management-summary-grid/templates/job-management-actions-cell-template.component';
import { JobReviewPublishComponent } from './components/job-review-publish/job-review-publish.component';

export const jobManagementFeatureRoutes: Route[] = [
  {
    path: '',
    component: JobManagementSummaryGridComponent,
  },
  {
    path: 'jobConfiguration',
    component: JobConfigurationComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'jobConfigurationRework',
    component: JobConfigurationReworkComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'jobConfigurationReview',
    component: JobConfigurationReviewComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'jobTransformation',
    component: JobTransformationComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'attributeValueMapping',
    component: AttributeValueMappingComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'coreValueMapping',
    component: CoreValueMappingComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'specificationValueMapping',
    component: SpecificationValueMappingComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'priceValueMapping',
    component: PriceValueMappingComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'jobReviewPublish',
    component: JobReviewPublishComponent,
    canDeactivate: [CanDeactivateGuard]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(jobManagementFeatureRoutes),
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    NgSelectModule,
    DxTreeListModule,
    DxTemplateModule,
    DxButtonModule,
    DxPopupModule,
    DxPopoverModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    SharedUserInterfaceMepGridModule,
    DxDateBoxModule,
    DxTextAreaModule,
    DxRadioGroupModule,
    DxToastModule,
    DxDataGridModule,
    DxAccordionModule,
    DxDropDownButtonModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
  ],
  declarations: [
    JobManagementSummaryGridComponent,
    JobImportComponent,
    DndDirective,
    AddNewManufacturerComponent,
    JobConfigurationComponent,
    JobsPreviewGridComponent,
    JobConfigurationReviewComponent,
    JobTransformationComponent,
    JobConfigurationGridComponent,
    MappedToCellTemplateComponent,
    MappedToPropertyTemplateComponent,
    ImportedHeaderCellTemplateComponent,
    NotesCellTemplateComponent,
    PropertyGroupTemplateComponent,
    ApprovalStatusCellTemplateComponent,
    MapStatusCellTemplateComponent,
    BusinessRulesCellTemplateComponent,
    AddNewHeaderComponent,
    DerivedHeaderGridComponent,
    DerivedValueGridComponent,
    DerivedUomGridComponent,
    JobConfigurationReworkComponent,
    AttributeValueMappingComponent,
    CoreValueMappingComponent,
    PriceValueMappingComponent,
    SpecificationValueMappingComponent,
    PropertyValueMappingComponent,
    AddNewHeaderMapComponent,
    AddNewPropertyValueComponent,
    JobManagementActionsCellTemplateComponent,
    JobReviewPublishComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalJobManagementFeatureModule {}
