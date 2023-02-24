import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import {
  DxDataGridModule,
  DxListModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AdderElevationPaneComponent } from './components/adder-elevation-pane/adder-elevation-pane.component';
import { AnnotationAdderElevationComponent } from './components/annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from './components/annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from './components/annotation-details/annotation-details.component';
import { AnnotationFiltersPanelComponent } from './components/annotation-filters-panel/annotation-filters-panel.component';
import { AnnotationFlyoutComponent } from './components/annotation-flyout/annotation-flyout.component';
import { AnnotationPointTextComponent } from './components/annotation-point-text/annotation-point-text.component';
import { AnnotationPropertiesComponent } from './components/annotation-properties/annotation-properties.component';
import { AnnotationStyleInputsComponent } from './components/annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from './components/annotation-style/annotation-style.component';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { CanvasAlertComponent } from './components/canvas-alert/canvas-alert.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { DrawingCompareSidePanelComponent } from './components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CreateWorkspacePopupComponent } from './components/create-workspace-popup/create-workspace-popup.component';
import { DebugToolsPanelComponent } from './components/debug-tools-panel/debug-tools-panel.component';
import { DrawingViewCanvasToolbarComponent } from './components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { DrawingViewToolbarComponent } from './components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingsListPanelComponent } from './components/drawings-list-panel/drawings-list-panel.component';
import { FiltersAndViewsPanelComponent } from './components/filters-and-views-panel/filters-and-views-panel.component';
import { LinkTakeoffComponent } from './components/link-takeoff/link-takeoff.component';
import { QuantityPopupComponent } from './components/quantity-popup/quantity-popup.component';
import { RenameDrawingComponent } from './components/rename-drawing/rename-drawing.component';
import { SaveOverlayModalComponent } from './components/save-overlay-modal/save-overlay-modal.component';
import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';
import { ScaleChangeNotificationPopUpComponent } from './components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { CompareDrawingsBaseComponent } from './containers/compare-drawings-base/compare-drawings-base.component';
import { DrawingViewerComponent } from './containers/drawing-viewer/drawing-viewer.component';
import { DrawingViewerStore } from './containers/drawing-viewer/store/drawing-viewer.component.store';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';

@NgModule({
  imports: [
    CommonModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    ScrollingModule,
    SharedCanvasFrameworkFeatureModule,
    SharedDrawingsFeatureModule,
    TranslocoModule,
    DxPopupModule,
    FeatureToggleModule,
    DxScrollViewModule,
    NgbTooltipModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepGridModule,
    SharedViewsFeatureModule,
    SharedLayersFeatureModule,
    SharedAutocountFeatureModule,
    SharedStylesFeatureModule,
    DxTooltipModule,
    DxNumberBoxModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxListModule,
    SharedUserInterfaceMepInfographicModule,
    AngularSvgIconModule,
    SharedLegacyUiModule,
    SharedUserInterfaceToggleButtonModule
  ],
  declarations: [
    CanvasAlertComponent,
    CanvasToolbarComponent,
    CalibrateDrawingPaneComponent,
    CreateWorkspacePopupComponent,
    DrawingViewToolbarComponent,
    AnnotationPropertiesComponent,
    AnnotationFiltersPanelComponent,
    AnnotationStyleComponent,
    AdderElevationPaneComponent,
    LinkTakeoffComponent,
    AnnotationDetailsComponent,
    AnnotationPointTextComponent,
    CompareDrawingsListComponent,
    QuantityPopupComponent,
    CompareDrawingsToolbarComponent,
    AnnotationAdderElevationComponent,
    CompareDrawingsBaseComponent,
    DebugToolsPanelComponent,
    ScaleChangeNotificationPopUpComponent,
    DrawingViewerComponent,
    AnnotationColorComponent,
    FiltersAndViewsPanelComponent,
    DrawingViewCanvasToolbarComponent,
    AnnotationStyleInputsComponent,
    RenameDrawingComponent,
    AnnotationFlyoutComponent,
    DrawingCompareSidePanelComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
    DrawingsListPanelComponent,
  ],
  exports: [
    CompareDrawingsBaseComponent,
    CanvasToolbarComponent,
    CalibrateDrawingPaneComponent,
    DrawingViewerComponent,
    AdderElevationPaneComponent,
    AnnotationDetailsComponent,
    FiltersAndViewsPanelComponent,
    AnnotationStyleComponent,
    AnnotationColorComponent,
    AnnotationStyleInputsComponent,
    DrawingCompareSidePanelComponent,
    CreateWorkspacePopupComponent,
    LinkTakeoffComponent,
    DebugToolsPanelComponent,
    AnnotationFlyoutComponent,
    QuantityPopupComponent,
    ScaleChangeNotificationPopUpComponent,
    DrawingViewToolbarComponent,
    AnnotationPropertiesComponent,
    DrawingsListPanelComponent,
    AnnotationFiltersPanelComponent,
    CompareDrawingsListComponent,
    RenameDrawingComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
    DrawingViewerStore,
  ],
})
export class SharedAnnotationsFeatureModule {}
