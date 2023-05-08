import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { DetachedGraphicalTakeoffStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
export const drawingRoutes: Route[] = [{ path: '', component: DetachedGraphicalTakeoffComponent }];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(drawingRoutes),
  ],
  providers: [
    DetachedGraphicalTakeoffStore,
  ],
})
export class DetachedGraphicalTakeoffModule {}
