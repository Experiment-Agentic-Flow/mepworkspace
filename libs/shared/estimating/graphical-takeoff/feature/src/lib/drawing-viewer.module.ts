import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { DrawingViewerStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
export const drawingRoutes: Route[] = [{ path: '', component: DetachedGraphicalTakeoffComponent }];

@NgModule({
  imports: [CommonModule, SharedAnnotationsFeatureModule, RouterModule.forChild(drawingRoutes)],
  providers: [DrawingViewerStore],
})
export class DrawingViewerModule {}
