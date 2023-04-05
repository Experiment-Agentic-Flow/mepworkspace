import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { DrawingViewCanvasToolbarComponent } from './components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { DrawingsListPanelComponent } from './components/drawings-list-panel/drawings-list-panel.component';
import { FiltersAndViewsPanelComponent } from './components/filters-and-views-panel/filters-and-views-panel.component';
import { CompareDrawingsComponent } from './containers/compare-drawings/compare-drawings.component';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { DetachedGraphicalTakeoffStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';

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
    SharedUserInterfaceMepInfographicModule,
  ],
  declarations: [
    MainGraphicalTakeoffComponent,
    DetachedGraphicalTakeoffComponent,
    DrawingViewCanvasToolbarComponent,
    FiltersAndViewsPanelComponent,
    DrawingsListPanelComponent,
    CompareDrawingsComponent,
  ],
  exports: [MainGraphicalTakeoffComponent, DetachedGraphicalTakeoffComponent, CompareDrawingsComponent],
  providers: [DetachedGraphicalTakeoffStore],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
