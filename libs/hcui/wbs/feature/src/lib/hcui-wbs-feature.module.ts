import { WbsNodesResolverService } from './../../../../takeoff/estimate/feature/src/lib/services/wbs-nodes-resolver.service';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { DxButtonModule, DxDropDownBoxModule, DxTooltipModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { WbsExtendedSelectionComponent } from './components/wbs-extended-selection/wbs-extended-selection.component';
import { ManageExtendedWbsComponent } from './containers/manage-extended-wbs/manage-extended-wbs.component';
import { WbsExtendedGroupingCellTemplateComponent } from './components/templates/wbs-extended-grouping-cell-template/wbs-extended-grouping-cell-template.component';
import { WbsExtendedCellTemplateComponent } from './components/templates/wbs-extended-cell-template/wbs-extended-cell-template.component';
import { ManageExtendedGroupingCellTemplateComponent } from './components/templates/manage-extended-grouping-cell-template/manage-extended-grouping-cell-template.component';
import { HcuiWbsUiModule } from '@hcworkspace/hcui/wbs/ui';
import { WbsAuditTrailExtendedCellTemplateComponent } from './components/templates/wbs-audit-trail-extended-cell-template/wbs-audit-trail-extended-cell-template.component';
import { WbsExtendedEditCellTemplateComponent } from './components/templates/wbs-extended-edit-cell-template/wbs-extended-edit-cell-template.component';
import { ManageExtendedWbsCellTemplateComponent } from './components/templates/manage-extended-wbs-cell-template/manage-extended-wbs-cell-template.component';
import { FormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { Route } from '@angular/router';
import { CompanyWbsComponent } from './containers/company-wbs/company-wbs.component';
import { CompanyTagsComponent } from './containers/company-tags/company-tags.component';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import { CompanyWbsBreadcrumbResolver } from './services/company-wbs-breadcrumb.resolver';
import { AccessGuard } from '@hcworkspace/shared/application/guard/data-access';
import { CompanyWbsTagsResolver } from './services/company-wbs-tags.resolver';
import { EstimateWbsComponent } from './containers/estimate-wbs/estimate-wbs.component';
import { featureScopeFactory } from '@hcworkspace/shared/estimating/wbs/feature';
import { EstimateTagsComponent } from './containers/estimate-tags/estimate-tags.component';
import { EstimateWbsBreadcrumbResolver } from './services/estimate-wbs-breadcrumb.resolver';
import { EstimateWbsGuard } from './services/estimate-wbs.guard';

export const companyWbsRoutes: Route[] = [
  {
    path: '',
    component: CompanyWbsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_NewCompanyWBSPage',
        redirectTo: 'mycontent',
        useDefaultRedirect: false,
      },
      menuType: 'Home',
      menuItemIds: ['menuCompanyWBS'],
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        showBreadcrumb: true
      },
    },
    resolve: {
      breadcrumbData: CompanyWbsBreadcrumbResolver,
    },
  },
  {
    path: ':companyWbsCategory',
    component: CompanyTagsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_NewCompanyWBSPage',
        redirectTo: 'mycontent',
        useDefaultRedirect: false,
      },
      menuType: 'Home',
      menuItemIds: ['menuCompanyWBS'],
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
    },
    resolve: {
      CompanyWbsTagsResolver,
      breadcrumbData: CompanyWbsBreadcrumbResolver,
    },
  },
];

export const estimateWbsRoutes: Route[] = [
  {
    path: '',
    component: EstimateWbsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, EstimateWbsGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_EstimateLevelWBS',
        redirectTo: '/all-estimates',
        useDefaultRedirect: false,
      },
      estimateWbsGuard: {
        redirectTo: '/all-estimates',
        useDefaultRedirect: false,
      },
      menuType: 'Estimates',
      menuItemIds: ['menuEstimateWBS'],
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        showBreadcrumb: true,
      },
    },
    resolve: {
      breadcrumbData: EstimateWbsBreadcrumbResolver,
    },
  },
  {
    path: ':estimateWbsCategory',
    component: EstimateTagsComponent,
    pathMatch: 'full',
    canActivate: [MepAuthenticateGuard, AccessGuard, FeatureFlagGuard, EstimateWbsGuard],
    data: {
      featureFlagGuard: {
        name: 'TruEst_DEV_EstimateLevelWBS',
        redirectTo: '/all-estimates',
        useDefaultRedirect: false,
      },
      menuType: 'Estimates',
      menuItemIds: ['menuEstimateWBS'],
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
      },
    },
    resolve: {
      WbsNodesResolverService,
      breadcrumbData: EstimateWbsBreadcrumbResolver,
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxDropDownBoxModule,
    HcuiWbsUiModule,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepChipsModule,
  ],
  declarations: [
    WbsExtendedSelectionComponent,
    ManageExtendedWbsComponent,
    WbsExtendedGroupingCellTemplateComponent,
    WbsExtendedCellTemplateComponent,
    ManageExtendedGroupingCellTemplateComponent,
    WbsAuditTrailExtendedCellTemplateComponent,
    WbsExtendedEditCellTemplateComponent,
    ManageExtendedWbsCellTemplateComponent,
  ],
  exports: [
    WbsExtendedSelectionComponent,
    ManageExtendedWbsComponent,
    WbsExtendedCellTemplateComponent,
    WbsAuditTrailExtendedCellTemplateComponent,
    WbsExtendedEditCellTemplateComponent,
  ],
  providers: [
    EstimateWbsGuard,
    {
    provide: TRANSLOCO_SCOPE,
    useFactory: featureScopeFactory,
    multi: true,
  }]
})
export class HcuiWbsFeatureModule { }
