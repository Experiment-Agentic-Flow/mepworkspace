import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { TakeoffItemToReplaceGridComponent } from './components/takeoff-item-to-replace-grid/takeoff-item-to-replace-grid.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { RouterModule } from '@angular/router';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { FavoritesTakeoffComponent } from './components/favorites-takeoff/favorites-takeoff.component';
import { TakeoffSearchComponent } from './components/takeoff-search/takeoff-search.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxNumberBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EstimateTakeoffConfig } from '@hcworkspace/takeoff/estimate/data-access';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffAuditTrailGridConfigFactory } from './components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-config-factory';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { HcuiTakeoffSharedUiModule } from '@hcworkspace/takeoff/shared/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TakeoffAssemblyItemSearchComponent } from './components/takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { TakeoffAddItemComponent } from './components/takeoff-add-item/takeoff-add-item.component';
import { TakeoffDuplicateItemComponent } from './components/takeoff-duplicate-item/takeoff-duplicate-item.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TakeoffCreateCustomItemComponent } from './components/takeoff-create-custom-item/takeoff-create-custom-item.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { CustomItemsOverviewComponent } from './components/custom-items-overview/custom-items-overview.component';
import { TakeoffReplaceItemComponent } from './components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffSelectedReplacementItemGridComponent } from './components/takeoff-selected-replacement-item-grid/takeoff-selected-replacement-item-grid.component';
import { ReplaceSizeEditCellTemplateComponent } from './components/templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { ReplaceSizeCellTemplateComponent } from './components/templates/replace-size-cell-template/replace-size-cell-template.component';
import { TakeoffAddAssemblyComponent } from './components/takeoff-add-assembly/takeoff-add-assembly.component';
import { CountLengthCellTemplateComponent } from './components/templates/count-length-cell-template/count-length-cell-template.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { AssemblyLengthCountDetailsComponent } from './components/assembly-length-count-details/assembly-length-count-details.component';
import { TakeoffDuplicateAssemblyItemComponent } from './components/takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';
import { CountLengthEditCellTemplateComponent } from './components/templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { AssembliesTakeoffComponent } from './components/assemblies-takeoff/assemblies-takeoff.component';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { HvacTakeoffComponent } from './components/hvac-takeoff/hvac-takeoff.component';
import { BreadcrumbTakeoffRoutingResolverService } from './services/breadcrumb-takeoff-resolver.service';

export const estimateTakeoffRoutes = (menuType) => [
  {
    path: '',
    component: EstimateTakeoffComponent,
    children: [
      {
        path: 'favorites',
        children: [
          {
            path: '',
            component: FavoritesTakeoffComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
        resolve: {
          breadcrumbData: BreadcrumbTakeoffRoutingResolverService,
        },
      },
      {
        path: 'search',
        children: [
          {
            path: '',
            component: TakeoffSearchComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
        resolve: {
          breadcrumbData: BreadcrumbTakeoffRoutingResolverService,
        },
      },
      {
        path: 'audit-trail',
        children: [
          {
            path: '',
            component: TakeoffAuditTrailComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
        resolve: {
          breadcrumbData: BreadcrumbTakeoffRoutingResolverService,
        },
      },
      {
        path: 'hvac',
        children: [
          {
            path: '',
            component: HvacTakeoffComponent,
          },
        ],
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'assemblies',
        children: [
          {
            path: '',
            component: AssembliesTakeoffComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
        resolve: {
          breadcrumbData: BreadcrumbTakeoffRoutingResolverService,
        },
      },
      {
        path: 'custom-item',
        children: [
          {
            path: '',
            component: CustomItemsOverviewComponent,
          },
        ],
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
        resolve: {
          breadcrumbData: BreadcrumbTakeoffRoutingResolverService,
        },
      },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    HcuiTakeoffEstimateUiModule.forRoot(),
    SharedContentSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    SharedLegacyUiCommonModule,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxButtonModule,
    HcuiWbsFeatureModule,
    HcuiTakeoffSharedUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSliderPanelModule,
    DxNumberBoxModule,
    SharedLegacyUiModule,
    SharedDrawingsFeatureModule,
    DxTooltipModule,
    DxCheckBoxModule,
    AngularSvgIconModule,
    NgbTooltipModule,
    HcuiSharedFeatureModule,
    SharedUserInterfaceMepDialogModule,
    DxSelectBoxModule,
  ],
  declarations: [
    EstimateTakeoffComponent,
    FavoritesTakeoffComponent,
    TakeoffSearchComponent,
    TakeoffAuditTrailComponent,
    CustomItemGridComponent,
    CustomItemsOverviewComponent,
    TakeoffAuditTrailGridComponent,
    TakeoffAssemblyItemSearchComponent,
    TakeoffAddItemComponent,
    TakeoffDuplicateItemComponent,
    TakeoffDuplicateAssemblyItemComponent,
    TakeoffCreateCustomItemComponent,
    TakeoffReplaceItemComponent,
    TakeoffItemToReplaceGridComponent,
    TakeoffSelectedReplacementItemGridComponent,
    ReplaceSizeEditCellTemplateComponent,
    ReplaceSizeCellTemplateComponent,
    TakeoffAddAssemblyComponent,
    CountLengthCellTemplateComponent,
    AssemblyLengthCountDetailsComponent,
    CountLengthEditCellTemplateComponent,
    AssembliesTakeoffComponent,
    HvacTakeoffComponent,
  ],
  providers: [
    CustomItemGridConfigFactory,
    TakeoffAuditTrailGridConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
  exports: [
    TakeoffAuditTrailComponent,
    CustomItemGridComponent,
    TakeoffAssemblyItemSearchComponent,
    TakeoffAddItemComponent,
    FavoritesTakeoffComponent,
    TakeoffSearchComponent,
    CustomItemsOverviewComponent,
    AssembliesTakeoffComponent,
    HvacTakeoffComponent,
  ],
})
export class HcuiTakeoffEstimateFeatureModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders<HcuiTakeoffEstimateFeatureModule> {
    return {
      ngModule: HcuiTakeoffEstimateFeatureModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }],
    };
  }

  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
