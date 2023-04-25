import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { CustomItemsTakeoffComponent } from './components/custom-items-takeoff/custom-items-takeoff.component';
export const takeoffCustomItemsFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: CustomItemsTakeoffComponent,
  },
];

@NgModule({
  imports: [CommonModule, RouterModule.forChild(takeoffCustomItemsFeatureRoutes)],
  declarations: [CustomItemsTakeoffComponent],
  exports: [CustomItemsTakeoffComponent],
})
export class HcuiTakeoffCustomItemsFeatureModule {}
