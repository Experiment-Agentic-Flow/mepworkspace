import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { DrawingViewerComponent } from './containers/detached-graphical-takeoff/drawing-viewer.component';
import { DrawingViewerStore } from './containers/detached-graphical-takeoff/store/drawing-viewer.component.store';
export const drawingRoutes: Route[] = [{ path: '', component: DrawingViewerComponent }];

@NgModule({
  imports: [CommonModule, SharedAnnotationsFeatureModule, RouterModule.forChild(drawingRoutes)],
  providers: [DrawingViewerStore],
})
export class DrawingViewerModule {}
