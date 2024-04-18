import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { HcuiTakeoffEstimateDataAccessModule } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { DxSelectBoxModule } from 'devextreme-angular/ui/select-box';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TakeoffAuditTrailGridConfigFactory } from './components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridComponent } from './components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffReplaceItemComponent } from './components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import { TakeoffDuplicateAssemblyItemComponent } from './components/takeoff-duplicate-assembly-item/takeoff-duplicate-assembly-item.component';
import { TakeoffDuplicateItemComponent } from './components/takeoff-duplicate-item/takeoff-duplicate-item.component';
import { TakeoffItemToReplaceGridComponent } from './components/takeoff-item-to-replace-grid/takeoff-item-to-replace-grid.component';
import { TakeoffSelectedReplacementItemGridComponent } from './components/takeoff-selected-replacement-item-grid/takeoff-selected-replacement-item-grid.component';
import { CountLengthCellTemplateComponent } from './components/templates/count-length-cell-template/count-length-cell-template.component';
import { CountLengthEditCellTemplateComponent } from './components/templates/count-length-edit-cell-template/count-length-edit-cell-template.component';
import { ReplaceSizeCellTemplateComponent } from './components/templates/replace-size-cell-template/replace-size-cell-template.component';
import { ReplaceSizeEditCellTemplateComponent } from './components/templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { SourceCellTemplateComponent } from './components/templates/source-cell-template/source-cell-template.component';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { featureScopeFactory } from './transloco.scope';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { HcuiTakeoffFavoritesFeatureModule } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HcuiTakeoffHvacFeatureModule } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { UnableToEditAssemblyPopup } from './components/unable-to-edit-assembly-pop-up/unable-to-edit-assembly-pop-up.component';
import { HcuiTakeoffRecommendedFeatureModule } from '@hcworkspace/hcui/takeoff/recommended/feature';

export const estimateTakeoffRoutes = (menuType) => [
  {
    path: '',
    component: EstimateTakeoffComponent,
    children: [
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
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/favorites/feature').then((m) => m.HcuiTakeoffFavoritesFeatureModule),
        data: {
          breadcrumb: { skip: true },
          estimatesGuard: { redirectTo: 'estimates' },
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
      {
        path: 'estimate-assemblies',
        loadChildren: () =>
          import('@hcworkspace/hcui/takeoff/estimate-assemblies/feature').then((m) => m.HcuiTakeoffEstimateAssembliesFeatureModule),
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
    DxToolbarModule,
    HcuiTakeoffEstimateUiModule.forRoot(),
    SharedContentUnifiedSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    SharedLegacyUiCommonModule,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule,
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
    HcuiTakeoffEstimateDataAccessModule,
    SharedUserInterfaceMepDialogModule,
    DxSelectBoxModule,
    SharedUserInterfaceToggleButtonModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiTakeoffEstimateAssembliesFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    HcuiTakeoffFavoritesFeatureModule,
    HcuiTakeoffHvacFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    DxPopupModule,
    HcuiTakeoffRecommendedFeatureModule,
  ],
  declarations: [
    EstimateTakeoffComponent,
    TakeoffAuditTrailComponent,
    TakeoffAuditTrailGridComponent,
    TakeoffDuplicateItemComponent,
    TakeoffDuplicateAssemblyItemComponent,
    TakeoffReplaceItemComponent,
    TakeoffItemToReplaceGridComponent,
    TakeoffSelectedReplacementItemGridComponent,
    ReplaceSizeEditCellTemplateComponent,
    ReplaceSizeCellTemplateComponent,
    CountLengthCellTemplateComponent,
    CountLengthEditCellTemplateComponent,
    SourceCellTemplateComponent,
    TakeoffBottomPanelComponent,
    UnableToEditAssemblyPopup
  ],
  providers: [
    TakeoffAuditTrailGridConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  exports: [
    TakeoffAuditTrailComponent,
    TakeoffReplaceItemComponent,
    TakeoffBottomPanelComponent
  ],
})
export class HcuiTakeoffEstimateFeatureModule {

}
