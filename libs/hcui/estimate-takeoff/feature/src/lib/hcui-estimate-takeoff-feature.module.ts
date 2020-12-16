import { TakeoffGridConfigFactory } from './components/takeoff-grid/common/takeoff-grid-config-factory';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { RouterModule, Route } from '@angular/router';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstimateTakeoffComponent } from './containers/estimate-takeoff/estimate-takeoff.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { QuickTakeoffComponent } from './components/quick-takeoff/quick-takeoff.component';
import { TakeoffSearchComponent } from './components/takeoff-search/takeoff-search.component';
import { TakeoffAuditTrailComponent } from './components/takeoff-audit-trail/takeoff-audit-trail.component';
import { TakeoffAddCustomItemComponent } from './components/takeoff-add-custom-item/takeoff-add-custom-item.component';
import { DxButtonModule, DxDataGridModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TakeoffAuditTrailBaseComponent } from './components/regional-grids/takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { TakeoffAuditTrailNorthAmericaElectricalComponent } from './components/regional-grids/takeoff-audit-trail-north-america-electrical/takeoff-audit-trail-north-america-electrical.component';
import { TakeoffAuditTrailNorthAmericaMechanicalComponent } from './components/regional-grids/takeoff-audit-trail-north-america-mechanical/takeoff-audit-trail-north-america-mechanical.component';
import { TakeoffAuditTrailUkComponent } from './components/regional-grids/takeoff-audit-trail-uk/takeoff-audit-trail-uk.component';
import { TakeoffAuditTrailSwissComponent } from './components/regional-grids/takeoff-audit-trail-swiss/takeoff-audit-trail-swiss.component';
import { DataGridConfigFactory } from './regional-grid-configurations/data-grid-config-factory';
import { CommonGridTemplatesComponent } from './components/regional-grids/shared/common-grid-templates/common-grid-templates.component';
import { EstimateTakeoffConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { TakeoffGridUkComponent } from './components/takeoff-grid/takeoff-grid-uk/takeoff-grid-uk.component';
import { TakeoffGridSwissComponent } from './components/takeoff-grid/takeoff-grid-swiss/takeoff-grid-swiss.component';
import { TakeoffGridComponent } from './components/takeoff-grid/takeoff-grid.component';
import { TakeoffGridNaMechanicalComponent } from './components/takeoff-grid/takeoff-grid-na-mechanical/takeoff-grid-na-mechanical.component';
import { TakeoffGridNaElectricalComponent } from './components/takeoff-grid/takeoff-grid-na-electrical/takeoff-grid-na-electrical.component';

export const estimateTakeoffRoutes: Route[] = [
  {
    path: '',
    component: EstimateTakeoffComponent,
    children: [
      {
        path: 'quick',
        children: [
          {
            path: '',
            component: QuickTakeoffComponent
          }
        ],
        data: { featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: 'estimates' }, estimatesGuard: { redirectTo: 'estimates' }}
      },
      {
        path: 'search',
        children: [
          {
            path: '',
            component: TakeoffSearchComponent
          }
        ],
        data: { featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: 'estimates' }, estimatesGuard: { redirectTo: 'estimates' }}
      },
      {
        path: 'audit-trail',
        children: [
          {
            path: '',
            component: TakeoffAuditTrailComponent
          }
        ],
        data: { featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: 'estimates' }, estimatesGuard: { redirectTo: 'estimates' }}
      },
      {
        path: 'custom-item',
        children: [
          {
            path: '',
            component: TakeoffAddCustomItemComponent
          }
        ],
        data: { featureFlagGuard: { name: 'TruEst_NewTakeoff', redirectTo: 'estimates' }, estimatesGuard: { redirectTo: 'estimates' }}
      }
    ],
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_NewTakeoff' }}
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    HcuiEstimateTakeoffUiModule.forRoot(),
    SharedContentSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxButtonModule,
    UiCommonModule,
    HcuiSharedUiModule
  ],
  declarations: [
    EstimateTakeoffComponent,
    QuickTakeoffComponent,
    TakeoffSearchComponent,
    TakeoffAuditTrailComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAuditTrailBaseComponent,
    TakeoffAuditTrailNorthAmericaElectricalComponent,
    TakeoffAuditTrailNorthAmericaMechanicalComponent,
    TakeoffAuditTrailUkComponent,
    TakeoffAuditTrailSwissComponent,
    CommonGridTemplatesComponent,
    CustomItemGridComponent,
    TakeoffGridUkComponent,
    TakeoffGridSwissComponent,
    TakeoffGridComponent,
    TakeoffGridNaMechanicalComponent,
    TakeoffGridNaElectricalComponent
  ],
  providers: [DataGridConfigFactory, CustomItemGridConfigFactory]
})
export class HcuiEstimateTakeoffFeatureModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders {
    return {
      ngModule: HcuiEstimateTakeoffFeatureModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }]
    };
  }
}
