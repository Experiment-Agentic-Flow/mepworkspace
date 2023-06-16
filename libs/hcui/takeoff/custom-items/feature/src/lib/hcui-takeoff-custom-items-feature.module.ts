import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiTakeoffCustomItemsDataAccessModule } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { HcuiTakeoffSharedFeatureModule } from '@hcworkspace/hcui/takeoff/shared/feature';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffDetailComponent } from './components/custom-items-takeoff-detail/custom-items-takeoff-detail.component';
import { CustomItemsTakeoffPanelComponent } from './components/custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { CustomItemsTakeoffComponent } from './components/custom-items-takeoff/custom-items-takeoff.component';
import { featureScopeLoader, scopeName } from './transloco.scope';
import { CreateCustomItemPanelComponent } from './components/create-custom-item-panel/create-custom-item-panel.component';
import { CreateCustomItemDetailComponent } from './components/create-custom-item-detail/create-custom-item-detail.component';
import { HcuiTakeoffAutomaticFittingsFeatureModule } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { CreateCustomItemExtendedDetailComponent } from './components/create-custom-item-extended-detail/create-custom-item-extended-detail.component';

export const takeoffCustomItemsFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: CustomItemsTakeoffComponent,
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
    HcuiTakeoffSharedFeatureModule,
    HcuiTakeoffCustomItemsDataAccessModule,
    ReactiveFormsModule,
    SharedEstimatingUserInterfaceContentModule,
    TranslocoLocaleModule.forRoot(),
    RouterModule.forChild(takeoffCustomItemsFeatureRoutes),
    HcuiTakeoffAutomaticFittingsFeatureModule,
  ],
  declarations: [
    CustomItemsTakeoffComponent,
    CustomItemGridComponent,
    CustomItemsTakeoffPanelComponent,
    CreateCustomItemPanelComponent,
    CreateCustomItemDetailComponent,
    CustomItemsTakeoffDetailComponent,
    CreateCustomItemExtendedDetailComponent,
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
  exports: [CustomItemsTakeoffComponent, CustomItemGridComponent],
})
export class HcuiTakeoffCustomItemsFeatureModule {}
