import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Route, RouterModule } from '@angular/router';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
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
  DxRadioGroupModule,
} from 'devextreme-angular';

import { ContentLifecycleRequestComponent } from './components/content-lifecycle-request/content-lifecycle-request.component';
import { ManufacturerRequestComponent } from './components/manufacturer-request/manufacturer-request.component';
import { PropertyHeaderRequestComponent } from './components/property-header-request/property-header-request.component';
import { PropertyValueRequestComponent } from './components/property-value-request/property-value-request.component';
import { ClassificationRequestComponent } from './components/classification-request/classification-request.component';
import { ComponentRequestComponent } from './components/component-request/component-request.component';

export const contentEnhancementRequestFeatureRoutes: Route[] = [
  {
    path: 'contentLifeCycleRequest',
    component: ContentLifecycleRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuContentLifecycleRequest']
    }
  },
  {
    path: 'manufacturerRequest',
    component: ManufacturerRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuManufactureRequest']
    }
  },
  {
    path: 'propertyHeaderRequest',
    component: PropertyHeaderRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuPropertyHeaderRequest']
    }
  },
  {
    path: 'propertyValueRequest',
    component: PropertyValueRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuPropertyValueRequest']
    }
  },
  {
    path: 'classificationRequest',
    component: ClassificationRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data:{
      menuType: "Home",
      menuItemIds: ['menuClassificationRequest']
    }
  },
  {
    path: 'componentRequest',
    component: ComponentRequestComponent,
    canDeactivate: [CanDeactivateGuard],
    data: {
      menuType: 'Home',
      menuItemIds: ['menuEditComponentRequest'],
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contentEnhancementRequestFeatureRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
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
    DxRadioGroupModule,
    DxRadioGroupModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
  ],
  declarations: [
    ContentLifecycleRequestComponent,
    ManufacturerRequestComponent,
    PropertyHeaderRequestComponent,
    PropertyValueRequestComponent,
    ClassificationRequestComponent,
    ComponentRequestComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class ConstructionContentPortalContentEnhancementRequestFeatureModule {}
