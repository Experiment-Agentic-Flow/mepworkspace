import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { DetachedGraphicalTakeoffStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
export const drawingRoutes: Route[] = [{ path: '', component: DetachedGraphicalTakeoffComponent }];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NgxResizeObserverModule, // required by CanvasComponent for use of "onResize" directive
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(drawingRoutes),
  ],
  providers: [DetachedGraphicalTakeoffStore],
})
export class DetachedGraphicalTakeoffModule {}
