import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { PrimaryDrawingWindowComponent } from './containers/primary-drawing-window/primary-drawing-window.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from './shared-estimating-graphical-takeoff-feature.module';

export const primaryDrawingRoutes: Route[] = [{ path: '', component: PrimaryDrawingWindowComponent }];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedEstimatingGraphicalTakeoffDataAccessModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    NgxResizeObserverModule,
    RouterModule.forChild(primaryDrawingRoutes),
  ],
  declarations: [PrimaryDrawingWindowComponent],
  exports: [PrimaryDrawingWindowComponent],
})
export class PrimaryDrawingWindowModule {}
