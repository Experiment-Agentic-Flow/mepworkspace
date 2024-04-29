// import { NgModule } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ScrollingModule } from '@angular/cdk/scrolling';
// import { HttpClient } from '@angular/common/http';
// import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { RouterModule } from '@angular/router';
// import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
// import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
// import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
// import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
// import { SharedEstimatingAutoRenameFeatureModule } from '@hcworkspace/shared/estimating/auto-rename/feature';
// import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
// import { SharedEstimatingAutomateTakeoffFeatureModule } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
// import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
// import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
// import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
// import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
// import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
// import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
// import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
// import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
// import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
// import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
// import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
// import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
// import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
// import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
// import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
// import { NgSelectModule } from '@ng-select/ng-select';
// import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
// import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
// import { ColorPickerModule } from 'ngx-color-picker';
// import { NgxResizeObserverModule } from 'ngx-resize-observer';
// import { ExportOverlayPopupComponent } from './components/export-overlay-popup/export-overlay-popup.component';
// import { OverlaySettingsComponent } from './components/overlay-settings/overlay-settings.component';
// import { SaveOverlayModalComponent } from './components/save-overlay-modal/save-overlay-modal.component';
// import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';
// import { featureScopeFactory } from './transloco.scope';
// @NgModule({
//   imports: [
//     CommonModule,
//     RouterModule,
//     ScrollingModule,
//     ColorPickerModule,
//     FormsModule,
//     ReactiveFormsModule,
//     DxPopupModule,
//     DxListModule,
//     DxContextMenuModule,
//     DxTooltipModule,
//     NgSelectModule,
//     SharedAnnotationsFeatureModule,
//     SharedAutocountFeatureModule,
//     SharedEstimatingAutomateTakeoffFeatureModule,
//     SharedEstimatingSymbolPointsFeatureModule,
//     SharedCanvasFrameworkFeatureModule,
//     SharedDrawingsFeatureModule,
//     SharedEstimatingGraphicalTakeoffDataAccessModule,
//     SharedLegacyUiModule,
//     SharedLayersFeatureModule,
//     SharedStylesFeatureModule,
//     SharedUserInterfaceMepGridModule,
//     SharedUserInterfaceMepSliderPanelModule,
//     SharedUserInterfaceMepSnackbarModule,
//     SharedViewsFeatureModule,
//     SharedEstimatingEstimatesFeatureModule,
//     TranslocoModule,
//     TranslocoLocaleModule,
//     AngularSvgIconModule.forRoot({
//       loader: {
//         provide: SvgLoader,
//         useClass: SvgCustomLoader,
//         deps: [HttpClient],
//       },
//     }),
//     NgxResizeObserverModule, // required by CanvasComponent for use of "onResize" directive
//     SharedUserInterfaceMepInfographicModule,
//     SharedUserInterfaceToggleButtonModule,
//     SharedUserInterfaceDirectivesModule,
//     SharedEstimatingAutoRenameFeatureModule,
//     SharedUserInterfaceMepSpinnerModule,
//     SharedPlatformProjectFilesFeatureModule,
//   ],
//   declarations: [
//     ExportOverlayPopupComponent,
//     OverlaySettingsComponent,
//     SavedOverlaysComponent,
//     SaveOverlayModalComponent,
//   ],
//   exports: [ 
//     ExportOverlayPopupComponent,
//     OverlaySettingsComponent,
//     SavedOverlaysComponent,
//     SaveOverlayModalComponent,
//   ],
//   providers: [
//     {
//       provide: TRANSLOCO_SCOPE,
//       useFactory: featureScopeFactory,
//       multi: true,
//     },
//   ],
// })

import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAutoRenameFeatureModule } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedEstimatingAutomateTakeoffFeatureModule } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { featureScopeFactory } from './transloco.scope';
import { ExportOverlayPopupComponent } from './components/export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from './components/overlay-settings/overlay-settings.component';
import { SaveOverlayModalComponent } from './components/save-overlay-modal/save-overlay-modal.component';
import { SavedOverlaysComponent } from './components/saved-overlays/saved-overlays.component';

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
    SharedAnnotationsFeatureModule,
    SharedAutocountFeatureModule,
    SharedEstimatingAutomateTakeoffFeatureModule,
    SharedEstimatingSymbolPointsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedDrawingsFeatureModule,
    SharedEstimatingGraphicalTakeoffDataAccessModule,
    SharedLegacyUiModule,
    SharedLayersFeatureModule,
    SharedStylesFeatureModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedViewsFeatureModule,
    SharedEstimatingEstimatesFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    NgxResizeObserverModule, // required by CanvasComponent for use of "onResize" directive
    SharedUserInterfaceMepInfographicModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceDirectivesModule,
    SharedEstimatingAutoRenameFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedPlatformProjectFilesFeatureModule,
  ],
  declarations: [
    ExportOverlayPopupComponent,
    OverlaySettingsComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
  ],
  exports: [ 
    ExportOverlayPopupComponent,
    OverlaySettingsComponent,
    SavedOverlaysComponent,
    SaveOverlayModalComponent,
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
