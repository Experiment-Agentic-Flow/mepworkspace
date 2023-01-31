import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { DrawingViewerComponent } from './containers/drawing-viewer/drawing-viewer.component';
import { DrawingViewerStore } from './containers/drawing-viewer/store/drawing-viewer.component.store';
import { SharedAnnotationsFeatureModule } from './shared-annotations-feature.module';
export const drawingRoutes: Route[] = [{ path: '', component: DrawingViewerComponent }];

@NgModule({
  imports: [CommonModule, SharedAnnotationsFeatureModule, RouterModule.forChild(drawingRoutes)],
  providers: [DrawingViewerStore],
})
export class DrawingViewerModule {}
