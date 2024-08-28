import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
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
import { AnnotationDetailsStyleCreator } from './components/annotation-details-style-creator/annotation-details-style-creator.component';
import { AnnotationDetailsComponent } from './components/annotation-details/annotation-details.component';
import { AnnotationFiltersPanelComponent } from './components/annotation-filters-panel/annotation-filters-panel.component';
import { AnnotationFlyoutComponent } from './components/annotation-flyout/annotation-flyout.component';
import { AnnotationPropertiesComponent } from './components/annotation-properties/annotation-properties.component';
import { AnnotationStyleInputsComponent } from './components/annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from './components/annotation-style/annotation-style.component';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { CanvasAlertComponent } from './components/canvas-alert/canvas-alert.component';
import { CreateWorkspacePopupComponent } from './components/create-workspace-popup/create-workspace-popup.component';
import { DebugToolsPanelComponent } from './components/debug-tools-panel/debug-tools-panel.component';
import { DeleteTakeOffPopupComponent } from './components/delete-takeoff-popup/delete-takeoff-popup.component';
import { QuantityPopupComponent } from './components/quantity-popup/quantity-popup.component';
import { ScaleChangeNotificationPopUpComponent } from './components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { featureScopeFactory } from './transloco.scope';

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
    TranslocoLocaleModule,
    DxPopupModule,
    FeatureToggleModule,
    DxScrollViewModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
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
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedLegacyUiModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceDirectivesModule,
    SharedEstimatingSymbolPointsFeatureModule,
  ],
  declarations: [
    CanvasAlertComponent,
    CalibrateDrawingPaneComponent,
    CreateWorkspacePopupComponent,
    AnnotationPropertiesComponent,
    AnnotationFiltersPanelComponent,
    AnnotationStyleComponent,
    AdderElevationPaneComponent,
    AnnotationDetailsComponent,
    QuantityPopupComponent,
    AnnotationAdderElevationComponent,
    DebugToolsPanelComponent,
    ScaleChangeNotificationPopUpComponent,
    AnnotationColorComponent,
    AnnotationStyleInputsComponent,
    AnnotationFlyoutComponent,
    AnnotationDetailsStyleCreator,
    DeleteTakeOffPopupComponent,
  ],
  exports: [
    CanvasAlertComponent,
    CalibrateDrawingPaneComponent,
    AdderElevationPaneComponent,
    AnnotationDetailsComponent,
    AnnotationStyleComponent,
    AnnotationColorComponent,
    AnnotationStyleInputsComponent,
    CreateWorkspacePopupComponent,
    DebugToolsPanelComponent,
    AnnotationFlyoutComponent,
    QuantityPopupComponent,
    ScaleChangeNotificationPopUpComponent,
    AnnotationPropertiesComponent,
    AnnotationFiltersPanelComponent,
    AnnotationDetailsStyleCreator,
    DeleteTakeOffPopupComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedAnnotationsFeatureModule {}
