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
import { FormsModule } from '@angular/forms';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EstimateTakeoffConfig } from 'libs/hcui/estimate-takeoff/data-access/src/lib/config/estimate-takeoff.config';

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
        data: { featureFlag: 'TruEst_NewTakeoff', redirectTo: 'estimates'  }
      },
      {
        path: 'search',
        children: [
          {
            path: '',
            component: TakeoffSearchComponent
          }
        ],
        data: { featureFlag: 'TruEst_NewTakeoff', redirectTo: 'estimates'  }
      },
      {
        path: 'audit-trail',
        children: [
          {
            path: '',
            component: TakeoffAuditTrailComponent
          }
        ],
        data: { featureFlag: 'TruEst_NewTakeoff', redirectTo: 'estimates'  }
      },
      {
        path: 'custom-item',
        children: [
          {
            path: '',
            component: TakeoffAddCustomItemComponent
          }
        ],
        data: { featureFlag: 'TruEst_NewTakeoff', redirectTo: 'estimates'  }
      }
    ],
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard],
    data: { featureFlag: 'TruEst_NewTakeoff' }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    HcuiEstimateTakeoffUiModule,
    SharedContentSearchFeatureModule,
    DxDataGridModule,
    NgSelectModule,
    FeatureToggleModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxButtonModule
  ],
  declarations: [
    EstimateTakeoffComponent,
    QuickTakeoffComponent,
    TakeoffSearchComponent,
    TakeoffAuditTrailComponent,
    TakeoffAddCustomItemComponent
  ]
})
export class HcuiEstimateTakeoffFeatureModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders {
    return {
      ngModule: HcuiEstimateTakeoffFeatureModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }]
    };
  }
}
