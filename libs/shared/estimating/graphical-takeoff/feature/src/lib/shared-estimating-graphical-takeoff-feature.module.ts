import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { DrawingViewToolbarComponent } from './components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DrawingViewCanvasToolbarComponent } from './components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    SharedAnnotationsFeatureModule,
    SharedAutocountFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedDrawingsFeatureModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedViewsFeatureModule,
    SharedStylesFeatureModule,
    TranslocoModule,
    FeatureToggleModule
  ],
  declarations: [MainGraphicalTakeoffComponent, DetachedGraphicalTakeoffComponent, DrawingViewToolbarComponent, DrawingViewCanvasToolbarComponent],
  exports: [MainGraphicalTakeoffComponent, DetachedGraphicalTakeoffComponent ],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
