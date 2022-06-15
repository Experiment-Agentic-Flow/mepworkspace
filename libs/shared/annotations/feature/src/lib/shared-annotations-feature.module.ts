import { NgModule } from '@angular/core';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/styles/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/views/feature';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxPopupModule, DxScrollViewModule, DxTooltipModule, DxNumberBoxModule, DxDataGridModule, DxSelectBoxModule  } from 'devextreme-angular';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { CreateWorkspacePopupComponent } from './components/create-workspace-popup/create-workspace-popup.component';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';
import { CanvasAlertComponent } from './components/canvas-alert/canvas-alert.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DrawingViewToolbarComponent } from './components/drawing-view-toolbar/drawing-view-toolbar.component';
import { AnnotationPropertiesComponent } from './components/annotation-properties/annotation-properties.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/layers/feature';
import { AnnotationFiltersPanelComponent } from './components/annotation-filters-panel/annotation-filters-panel.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/autocount/feature';
import { AdderElevationPaneComponent } from './components/adder-elevation-pane/adder-elevation-pane.component';
import { LinkTakeoffComponent } from './components/link-takeoff/link-takeoff.component';
import { AnnotationDetailsComponent } from './components/annotation-details/annotation-details.component';
import { AnnotationStyleComponent } from './components/annotation-style/annotation-style.component';
import { AnnotationPointTextComponent } from './components/annotation-point-text/annotation-point-text.component';
import { AnnotationMergeToastComponent } from './components/annotation-merge-toast/annotation-merge-toast.component';
import { QuantityPopupComponent } from './components/quantity-popup/quantity-popup.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { AnnotationAdderElevationComponent } from './components/annotation-adder-elevation/annotation-adder-elevation.component';
import { MultiPageRunToastComponent } from './components/multi-page-run-toast/multi-page-run-toast.component';
import { CompareDrawingsBaseComponent } from './containers/compare-drawings-base/compare-drawings-base.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { DebugToolsPanelComponent } from './components/debug-tools-panel/debug-tools-panel.component';
import { ManualAlignToastComponent } from './components/manual-align-toast/manual-align-toast.component';
import { AnnotationSplitToastComponent } from './components/annotation-split-toast/annotation-split-toast.component';
import { AlignmentSuccessToastComponent } from './components/alignment-success-toast/alignment-success-toast.component';
import { LinkTakeoffToastComponent } from './components/link-takeoff-toast/link-takeoff-toast.component';
import { ScaleChangeNotificationPopUpComponent } from './components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { DrawingViewerComponent } from './containers/drawing-viewer/drawing-viewer.component';
import { LinkedViewToastComponent } from './components/linked-view-toast/linked-view-toast.component';

@NgModule({
  imports: [
    CommonModule,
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
    SharedUserInterfaceMepToastModule,
    SharedUserInterfaceMepGridModule,
    SharedViewsFeatureModule,
    SharedLayersFeatureModule,
    SharedAutocountFeatureModule,
    SharedStylesFeatureModule,
    DxTooltipModule,
    DxNumberBoxModule,
    DxDataGridModule,
    DxSelectBoxModule,
    SharedUserInterfaceMepInfographicModule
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
    AnnotationMergeToastComponent,
    CompareDrawingsListComponent,
    QuantityPopupComponent,
    CompareDrawingsToolbarComponent,
    AnnotationAdderElevationComponent,
    AlignmentSuccessToastComponent,
    CompareDrawingsBaseComponent,
    MultiPageRunToastComponent,
    DebugToolsPanelComponent,
    ManualAlignToastComponent,
    AnnotationSplitToastComponent,
    LinkTakeoffToastComponent,
    ScaleChangeNotificationPopUpComponent,
    LinkedViewToastComponent,
    DrawingViewerComponent
  ],
  exports: [
    DrawingsCanvasBaseComponent,
    CompareDrawingsBaseComponent,
    CanvasToolbarComponent,
    CalibrateDrawingPaneComponent,
    DrawingViewerComponent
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
