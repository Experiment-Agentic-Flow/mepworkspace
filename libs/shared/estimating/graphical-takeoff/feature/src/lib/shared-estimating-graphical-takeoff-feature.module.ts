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
import { AngularSplitModule } from 'angular-split';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { AddImageWithoutConnectComponent } from './components/add-image-without-connect/add-image-without-connect.component';
import { AddImageComponent } from './components/add-image/add-image.component';
import { CanvasContextMenuComponent } from './components/canvas-context-menu/canvas-context-menu.component';
import { CanvasNavigationToolbarComponent } from './components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { CanvasComponent } from './components/canvas/canvas.component';
import { CanvasLayoutComponent } from './components/canvas/layout/canvas-layout.component';
import { DrawingCompareSidePanelComponent } from './components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from './components/compare-drawings-list/compare-drawings-list.component';
import { CompareDrawingsToolbarComponent } from './components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { DetachedGraphicalTakeoffToolbarComponent } from './components/detached-graphical-takeoff-toolbar/detached-graphical-takeoff-toolbar.component';
import { DrawingsListPanelComponent } from './components/drawings-list-panel/drawings-list-panel.component';
import { FiltersAndViewsPanelComponent } from './components/filters-and-views-panel/filters-and-views-panel.component';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { MainGraphicalTakeoffToolbarComponent } from './components/main-graphical-takeoff-toolbar/main-graphical-takeoff-toolbar.component';
import { RenameDrawingMenuComponent } from './components/rename-drawing-menu/rename-drawing-menu.component';
import { RenameDrawingComponent } from './components/rename-drawing/rename-drawing.component';
import { CompareDrawingsComponent } from './containers/compare-drawings/compare-drawings.component';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { DetachedGraphicalTakeoffStore } from './containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';
import { featureScopeFactory } from './transloco.scope';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedEstimatingGraphicalTakeoffFeatureApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedEstimatingGraphicalTakeoffFeatureApiService } from './api-services/shared-estimating-graphical-takeoff-feature.api-service';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ScrollingModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    AngularSplitModule,
    DxPopupModule,
    DxListModule,
    DxContextMenuModule,
    DxTooltipModule,
    NgSelectModule,
    SharedEstimatingDrawingCompareFeatureModule,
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
    AddImageComponent,
    AddImageWithoutConnectComponent,
    CanvasComponent,
    CanvasContextMenuComponent,
    CanvasLayoutComponent,
    CanvasNavigationToolbarComponent,
    CanvasToolbarComponent,
    CompareDrawingsComponent,
    CompareDrawingsListComponent,
    CompareDrawingsToolbarComponent,
    DetachedGraphicalTakeoffComponent,
    DetachedGraphicalTakeoffToolbarComponent,
    DrawingCompareSidePanelComponent,
    DrawingsListPanelComponent,
    FiltersAndViewsPanelComponent,
    HoverPanelComponent,
    MainGraphicalTakeoffComponent,
    MainGraphicalTakeoffToolbarComponent,
    RenameDrawingComponent,
    RenameDrawingMenuComponent,
  ],
  exports: [MainGraphicalTakeoffComponent, DetachedGraphicalTakeoffComponent, CompareDrawingsComponent],
  providers: [
    DetachedGraphicalTakeoffStore,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: SharedEstimatingGraphicalTakeoffFeatureApi, useExisting: SharedEstimatingGraphicalTakeoffFeatureApiService },
  ],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
