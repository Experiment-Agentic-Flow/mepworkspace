import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EcuiGraphicalTakeoffComponent } from './containers/graphical-takeoff/ecui-graphical-takeoff.component';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: EcuiGraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [CommonModule,
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
  ],
  declarations: [EcuiGraphicalTakeoffComponent],
  exports: [RouterModule],
})
export class EcuiGraphicalTakeoffFeatureModule {}
