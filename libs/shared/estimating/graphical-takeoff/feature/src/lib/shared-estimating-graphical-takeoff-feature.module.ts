import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAutoRenameFeatureModule } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import {
  ConnectDrawingsDropdownFoldersComponent,
  DrawingFilterTextComponent,
  DrawingScaleSelectComponent,
  DrawingStatusSelectComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import {
  LinkEstimateWithoutProjectComponent,
  SharedEstimatingEstimatesFeatureModule,
} from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedEstimatingGraphicalTakeoffFeatureApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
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
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSplitModule } from 'angular-split';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxContextMenuModule, DxListModule, DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { SharedEstimatingGraphicalTakeoffFeatureApiService } from './api-services/shared-estimating-graphical-takeoff-feature.api-service';
import { AddEndpointComponent } from './components/add-endpoint/add-endpoint.component';
import { AddImageWithoutConnectComponent } from './components/add-image-without-connect/add-image-without-connect.component';
import { AddImageComponent } from './components/add-image/add-image.component';
import { AutoBranchingRouteSelectorComponent } from './components/auto-branching-route-selector/auto-branching-route-selector.component';
import { CalibrateScalePaneComponent } from './components/calibrate-scale/calibrate-scale.component';
import { CanvasContextMenuComponent } from './components/canvas-context-menu/canvas-context-menu.component';
import { CanvasLassoToolbarComponent } from './components/canvas-lasso-toolbar/canvas-lasso-toolbar.component';
import { CanvasNavigationToolbarComponent } from './components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasWorkflowToolbarComponent } from './components/canvas-workflow-toolbar/canvas-workflow-toolbar.component';
import { CanvasComponent } from './components/canvas/canvas.component';
import { CanvasLayoutComponent } from './components/canvas/layout/canvas-layout.component';
import { DetachedGraphicalTakeoffToolbarComponent } from './components/detached-graphical-takeoff-toolbar/detached-graphical-takeoff-toolbar.component';
import { DrawingsListPanelItemComponent } from './components/drawings-list-panel-item/drawings-list-panel-item.component';
import { DrawingsListPanelComponent } from './components/drawings-list-panel/drawings-list-panel.component';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { IsoQuantityPopupComponent } from './components/iso-quantity-popup/iso-quantity-pop.component';
import { KeyboardShortcutsComponent } from './components/keyboard-shortcuts/keyboard-shortcuts.component';
import { LinkToEstimatingComponent } from './components/link-to-estimating/link-to-estimating.component';
import { MainGraphicalTakeoffToolbarComponent } from './components/main-graphical-takeoff-toolbar/main-graphical-takeoff-toolbar.component';
import { SelectionRectangleButtonsManagerComponent } from './components/selection-rectangle-buttons-manager/selection-rectangle-buttons-manager.component';
import { SelectionRectangleButtonsComponent } from './components/selection-rectangle-buttons/selection-rectangle-buttons.component';
import { ToolbarButtonsComponent } from './components/toolbar-buttons/toolbar-buttons.component';
import { DetachedGraphicalTakeoffComponent } from './containers/detached-graphical-takeoff/detached-graphical-takeoff.component';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    AddEndpointComponent,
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
    SharedAnnotationsFeatureModule,
    SharedAutocountFeatureModule,
    SharedEstimatingSymbolPointsFeatureModule,
    SharedDrawingsFeatureModule,
    SharedEstimatingGraphicalTakeoffDataAccessModule,
    SharedLegacyUiModule,
    SharedLayersFeatureModule,
    StyleSelectorComponent,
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
    ConnectDrawingsDropdownFoldersComponent,
    DrawingFilterTextComponent,
    DrawingScaleSelectComponent,
    DrawingStatusSelectComponent,
    DrawingFullNamePipe,
    LinkEstimateWithoutProjectComponent,
    LinkToEstimatingComponent,
    AutoBranchingRouteSelectorComponent,
    IconButtonComponent,
  ],
  declarations: [
    AddImageComponent,
    AddImageWithoutConnectComponent,
    CalibrateScalePaneComponent,
    CanvasComponent,
    CanvasContextMenuComponent,
    CanvasLayoutComponent,
    CanvasNavigationToolbarComponent,
    CanvasWorkflowToolbarComponent,
    DetachedGraphicalTakeoffComponent,
    DetachedGraphicalTakeoffToolbarComponent,
    DrawingsListPanelComponent,
    HoverPanelComponent,
    SelectionRectangleButtonsComponent,
    SelectionRectangleButtonsManagerComponent,
    MainGraphicalTakeoffToolbarComponent,
    DrawingsListPanelItemComponent,
    KeyboardShortcutsComponent,
    ToolbarButtonsComponent,
    IsoQuantityPopupComponent,
    CanvasLassoToolbarComponent,
  ],
  exports: [
    AutoBranchingRouteSelectorComponent,
    DetachedGraphicalTakeoffComponent,
    CanvasLayoutComponent,
    DrawingsListPanelComponent,
    CalibrateScalePaneComponent,
    CanvasComponent,
    CanvasNavigationToolbarComponent,
    CanvasWorkflowToolbarComponent,
    HoverPanelComponent,
    SelectionRectangleButtonsComponent,
    SelectionRectangleButtonsManagerComponent,
    AddImageComponent,
    MainGraphicalTakeoffToolbarComponent,
    KeyboardShortcutsComponent,
    IsoQuantityPopupComponent,
    CanvasLassoToolbarComponent,
    LinkToEstimatingComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    {
      provide: SharedEstimatingGraphicalTakeoffFeatureApi,
      useExisting: SharedEstimatingGraphicalTakeoffFeatureApiService,
    },
  ],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
