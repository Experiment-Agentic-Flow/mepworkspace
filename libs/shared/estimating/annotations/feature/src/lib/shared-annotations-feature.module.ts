import { NgModule } from '@angular/core';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  DxPopupModule,
  DxScrollViewModule,
  DxTooltipModule,
  DxNumberBoxModule,
  DxDataGridModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxListModule,
} from 'devextreme-angular';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { CreateWorkspacePopupComponent } from './components/create-workspace-popup/create-workspace-popup.component';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';
import { CanvasAlertComponent } from './components/canvas-alert/canvas-alert.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DrawingViewToolbarComponent } from './components/drawing-view-toolbar/drawing-view-toolbar.component';
import { AnnotationPropertiesComponent } from './components/annotation-properties/annotation-properties.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { AnnotationFiltersPanelComponent } from './components/annotation-filters-panel/annotation-filters-panel.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { AdderElevationPaneComponent } from './components/adder-elevation-pane/adder-elevation-pane.component';
import { LinkTakeoffComponent } from './components/link-takeoff/link-takeoff.component';
import { AnnotationDetailsComponent } from './components/annotation-details/annotation-details.component';
import { AnnotationStyleComponent } from './components/annotation-style/annotation-style.component';
import { AnnotationPointTextComponent } from './components/annotation-point-text/annotation-point-text.component';
import { QuantityPopupComponent } from './components/quantity-popup/quantity-popup.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { AnnotationAdderElevationComponent } from './components/annotation-adder-elevation/annotation-adder-elevation.component';
import { CompareDrawingsBaseComponent } from './containers/compare-drawings-base/compare-drawings-base.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { DebugToolsPanelComponent } from './components/debug-tools-panel/debug-tools-panel.component';
import { ScaleChangeNotificationPopUpComponent } from './components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { DrawingViewerComponent } from './containers/drawing-viewer/drawing-viewer.component';
import { FiltersAndViewsPanelComponent } from './components/filters-and-views-panel/filters-and-views-panel.component';
import { AnnotationColorComponent } from './components/annotation-color/annotation-color.component';
import { AnnotationStyleInputsComponent } from './components/annotation-style-inputs/annotation-style-inputs.component';
import { ColorPickerModule } from 'ngx-color-picker';
import { DrawingViewCanvasToolbarComponent } from './components/drawing-view-canvas-toolbar/drawing-view-canvas-toolbar.component';
import { RenameDrawingComponent } from './components/rename-drawing/rename-drawing.component';
import { AnnotationFlyoutComponent } from './components/annotation-flyout/annotation-flyout.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DrawingCompareSidePanelComponent } from './components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';

@NgModule({
  imports: [
    CommonModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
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
  ],
  declarations: [
    DrawingsCanvasBaseComponent,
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
    SavedOverlaysComponent
  ],
  exports: [
    DrawingsCanvasBaseComponent,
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
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedAnnotationsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
