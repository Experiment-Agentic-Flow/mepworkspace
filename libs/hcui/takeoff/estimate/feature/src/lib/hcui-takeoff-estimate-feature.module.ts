import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { EstimateTakeoffConfig } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxNumberBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AssembliesTakeoffComponent } from './components/assemblies-takeoff/assemblies-takeoff.component';
import { AssemblyLengthCountDetailsComponent } from './components/assembly-length-count-details/assembly-length-count-details.component';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { CustomItemsOverviewComponent } from './components/custom-items-overview/custom-items-overview.component';
import { FavoritesTakeoffComponent } from './components/favorites-takeoff/favorites-takeoff.component';
import { TakeoffAddAssemblyComponent } from './components/takeoff-add-assembly/takeoff-add-assembly.component';
import { TakeoffAddItemComponent } from './components/takeoff-add-item/takeoff-add-item.component';
import { TakeoffAssemblyItemSearchComponent } from './components/takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { TakeoffAuditTrailGridConfigFactory } from './components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffReplaceItemComponent } from './components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import { TakeoffCreateCustomItemComponent } from './components/takeoff-create-custom-item/takeoff-create-custom-item.component';
import { TakeoffDuplicateAssemblyItemComponent } from './components/takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';
import { TakeoffDuplicateItemComponent } from './components/takeoff-duplicate-item/takeoff-duplicate-item.component';
import { TakeoffItemToReplaceGridComponent } from './components/takeoff-item-to-replace-grid/takeoff-item-to-replace-grid.component';
import { TakeoffSearchComponent } from './components/takeoff-search/takeoff-search.component';
import { TakeoffSelectedReplacementItemGridComponent } from './components/takeoff-selected-replacement-item-grid/takeoff-selected-replacement-item-grid.component';
import { CountLengthCellTemplateComponent } from './components/templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from './components/templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { ReplaceSizeCellTemplateComponent } from './components/templates/replace-size-cell-template/replace-size-cell-template.component';
import { SourceCellTemplateComponent } from './components/templates/source-cell-template/source-cell-template.component';
import { ReplaceSizeEditCellTemplateComponent } from './components/templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { overrideTranslations, scopeLoader } from './transloco.scope';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { scopeName } from '../translocoFeatureScope';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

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
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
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
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'library',
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/library/feature').then((m) => m.HcuiTakeoffLibraryFeatureModule),
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'favorite',
        canActivate: [FeatureFlagGuard],
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/favorites/feature').then((m) => m.HcuiTakeoffFavoritesFeatureModule),
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          featureFlagGuard: { name: 'TruEst_RefactorFavoriteTakeoff' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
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
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'hvac',
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/hvac/feature').then((m) => m.HcuiTakeoffHvacFeatureModule),
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'assembly',
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/assemblies/feature').then((m) => m.HcuiTakeoffAssembliesFeatureModule),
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
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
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
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
        },
      },
      {
        path: 'custom-items',
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/custom-items/feature').then((m) => m.HcuiTakeoffCustomItemsFeatureModule),
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
          menuType: menuType.estimates,
          menuItemIds: ['menuEstimateTakeoff'],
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
    SharedContentUnifiedSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    SharedLegacyUiCommonModule,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxButtonModule,
    HcuiWbsFeatureModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSliderPanelModule,
    DxNumberBoxModule,
    SharedLegacyUiModule,
    SharedDrawingsFeatureModule,
    DxTooltipModule,
    DxCheckBoxModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    NgbTooltipModule,
    HcuiSharedFeatureModule,
    SharedUserInterfaceMepDialogModule,
    DxSelectBoxModule,
    SharedUserInterfaceToggleButtonModule,
    HcuiTakeoffCustomItemsFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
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
    SourceCellTemplateComponent,
    AssembliesTakeoffComponent,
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
    TakeoffReplaceItemComponent,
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
