import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffManagerOverviewComponent } from './containers/takeoff-manager-overview/takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from './components/takeoff-item-grid/takeoff-item-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemTypeCellTemplateComponent } from './components/takeoff-item-grid/templates/item-type-cell-template/item-type-cell-template.component';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';

export const takeoffRoutes: Route[] = [
  {
    path: '',
    component: TakeoffManagerOverviewComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(takeoffRoutes),
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxTemplateModule,
    DxSelectBoxModule,
    SharedUserInterfaceMepGridModule,
  ],
  declarations: [TakeoffManagerOverviewComponent, TakeoffItemGridComponent, ItemTypeCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class ViconextQtyTakeoffFeatureModule {}
