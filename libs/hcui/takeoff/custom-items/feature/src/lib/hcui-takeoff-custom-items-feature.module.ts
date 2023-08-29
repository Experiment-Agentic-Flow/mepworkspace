import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffCustomItemsDataAccessModule } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffDetailComponent } from './components/custom-items-takeoff-detail/custom-items-takeoff-detail.component';
import { CustomItemsTakeoffPanelComponent } from './components/custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { CustomItemsTakeoffSearchComponent } from './components/containers/custom-items-takeoff-search/custom-items-takeoff-search.component';
import { featureScopeLoader, scopeName } from './transloco.scope';
import { CreateCustomItemPanelComponent } from './components/create-custom-item-panel/create-custom-item-panel.component';
import { CreateCustomItemDetailComponent } from './components/create-custom-item-detail/create-custom-item-detail.component';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';

export const takeoffCustomItemsFeatureRoutes: Route[] = [
  {
    path: 'customtakeoff',
    component: CustomItemsTakeoffSearchComponent,
    data: {
      breadcrumb: { skip: true },
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    DxDataGridModule,
    SharedUserInterfaceMepGridModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffCustomItemsDataAccessModule,
    ReactiveFormsModule,
    SharedEstimatingUserInterfaceContentModule,
    TranslocoLocaleModule.forRoot(),
    RouterModule.forChild(takeoffCustomItemsFeatureRoutes),
    HcuiTakeoffAutomaticFittingsFeatureModule,
    HcuiWbsFeatureModule,
  ],
  declarations: [
    CustomItemsTakeoffSearchComponent,
    CustomItemGridComponent,
    CustomItemsTakeoffPanelComponent,
    CreateCustomItemPanelComponent,
    CreateCustomItemDetailComponent,
    CustomItemsTakeoffDetailComponent,
  ],
  providers: [
    CustomItemGridConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  exports: [CustomItemsTakeoffSearchComponent, CustomItemGridComponent],
})
export class HcuiTakeoffCustomItemsFeatureModule {}
