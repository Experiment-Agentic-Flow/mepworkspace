import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';
import { DrawingViewCanvasToolbarComponent } from './components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { FiltersAndViewsPanelComponent } from './components/filters-and-views-panel/filters-and-views-panel.component';
import { DrawingsListPanelComponent } from './components/drawings-list-panel/drawings-list-panel.component';
import { DetachedGraphicalTakeoffStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';

@NgModule({
  imports: [
    CommonModule,
    ScrollingModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    SharedAnnotationsFeatureModule,
    SharedAutocountFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedDrawingsFeatureModule,
    SharedEstimatingGraphicalTakeoffDataAccessModule,
    SharedLegacyUiModule,
    SharedStylesFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedViewsFeatureModule,
    TranslocoModule,
    SharedUserInterfaceMepInfographicModule
  ],
  declarations: [
    MainGraphicalTakeoffComponent,
    DetachedGraphicalTakeoffComponent,
    DrawingViewCanvasToolbarComponent,
    FiltersAndViewsPanelComponent,
    DrawingsListPanelComponent,
  ],
  exports: [MainGraphicalTakeoffComponent, DetachedGraphicalTakeoffComponent],
  providers: [
    DetachedGraphicalTakeoffStore,
  ],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
