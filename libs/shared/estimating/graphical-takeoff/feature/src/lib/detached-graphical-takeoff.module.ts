import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
export const drawingRoutes: Route[] = [{ path: '', component: DetachedGraphicalTakeoffComponent }];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    NgxResizeObserverModule, // required by CanvasComponent for use of "onResize" directive
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(drawingRoutes),
  ],
})
export class DetachedGraphicalTakeoffModule {}
