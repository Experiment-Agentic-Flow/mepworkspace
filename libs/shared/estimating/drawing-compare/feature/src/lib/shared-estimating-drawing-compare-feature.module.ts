import { NgModule } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { featureScopeFactory } from './transloco.scope';
import { ExportOverlayPopupComponent } from './components/export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from './components/overlay-settings/overlay-settings.component';
import { SaveOverlayModalComponent } from './components/save-overlay-modal/save-overlay-modal.component';
import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DrawingCompareAlignContainerComponent } from './containers/drawing-compare-align/drawing-compare-align-container.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedEstimatingDrawingCompareDataAccessModule } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareSetupContainerComponent } from './containers/drawing-compare-setup/drawing-compare-setup-container.component';
import { ScaleChangeNotificationPopUpComponent } from './components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { DrawingCompareAlignV2ContainerComponent } from './containers/drawing-compare-align-v2/drawing-compare-align-v2-container.component';
import { OverlayCanvasControlsComponent } from './components/overlay-canvas-controls/overlay-canvas-controls.component';
import { ColorPickerInputComponent } from './components/color-picker-input/color-picker-input.component';
import { MepEditableFieldComponent } from '@hcworkspace/shared/user-interface/mep-editable-field';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ScrollingModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    DxPopupModule,
    DxListModule,
    DxContextMenuModule,
    DxTooltipModule,
    NgSelectModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedUserInterfaceMepInfographicModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceDirectivesModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedPlatformProjectFilesFeatureModule,
    SharedLegacyUiModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareDataAccessModule,
    DrawingFullNamePipe,
    DrawingFullNameCellTemplateComponent,
    OverlayCanvasControlsComponent,
    ColorPickerInputComponent,
    MepEditableFieldComponent,
  ],
  declarations: [
    ExportOverlayPopupComponent,
    OverlaySettingsComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
    DrawingCompareSidePanelComponent,
    CompareDrawingsListComponent,
    CompareDrawingsToolbarComponent,
    DrawingCompareAlignContainerComponent,
    DrawingCompareSetupContainerComponent,
    ScaleChangeNotificationPopUpComponent,
    DrawingCompareAlignV2ContainerComponent
  ],
  exports: [
    DrawingCompareAlignContainerComponent,
    DrawingCompareAlignV2ContainerComponent,
    DrawingCompareSetupContainerComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})

export class SharedEstimatingDrawingCompareFeatureModule {}
{}
