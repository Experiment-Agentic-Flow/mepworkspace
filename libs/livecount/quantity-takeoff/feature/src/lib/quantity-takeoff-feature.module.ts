import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { TakeoffManagerOverviewComponent } from './containers/takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from './components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ItemTypeCellTemplateComponent } from './components/takeoff-item-grid/templates/item-type-cell-template/item-type-cell-template.component';
import {
  DxDataGridModule,
  DxNumberBoxModule,
  DxDropDownBoxModule,
  DxListModule,
  DxSelectBoxModule,
  DxTemplateModule,
  DxPopupModule,
  DxTooltipModule,
  DxSpeedDialActionModule,
  DxTagBoxModule,
  DxDropDownButtonModule
} from 'devextreme-angular';
import { TakeoffPanelComponent } from './components/takeoff-panel/quantity-takeoff-panel.component';
import { AddTakeoffItemDetailsComponent } from './components/add-takeoff-item-details/add-takeoff-item-details.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularSplitModule } from 'angular-split';
import { TakeoffContainerComponent } from './containers/takeoff-container/quantity-takeoff-container.component';
import { CellValidationComponent } from './components/takeoff-item-grid/templates/cell-validation/cell-validation.component';
import { CellValidationEditTemplateComponent } from './components/takeoff-item-grid/templates/cell-validation-edit-template/cell-validation-edit-template.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { ConnectViewerFeatureModule } from '@hcworkspace/livecount/connect-viewer/feature';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LivecountMepGridViewsFeatureModule } from '@hcworkspace/livecount/mep-grid-views/feature';
import { SharedUserInterfaceMepDynamicFormModule } from '@hcworkspace/shared/user-interface/mep-dynamic-form';
import { QuantityTakeoffUiModule } from '@hcworkspace/livecount/quantity-takeoff/ui';
import { QuantityTakeoffDataAccessModule } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { TakeoffElementGridComponent } from './components/takeoff-item-grid/quantity-takeoff-element-grid/quantity-takeoff-element-grid.component';
import { CustomCellTemplateComponent } from './components/takeoff-item-grid/templates/custom-cell-template/custom-cell-template.component';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { DefineTakeoffItemsComponent } from './components/define-takeoff-items/define-takeoff-items.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';

export const takeoffRoutes: Route[] = [
  {
    path: '',
    component: TakeoffContainerComponent,
  },
];

@NgModule({
  imports: [
    DxSpeedDialActionModule,
    CommonModule,
    RouterModule.forChild(takeoffRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    DxDataGridModule,
    DxNumberBoxModule,
    DxDropDownBoxModule,
    DxListModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxTagBoxModule,
    DxDropDownButtonModule,
    DxTemplateModule,
    DxTooltipModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiSharedLegacyUiModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
    AngularSplitModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    SharedLegacyUiModule,
    SharedAnnotationsFeatureModule,
    ConnectViewerFeatureModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceMepSpinnerModule,
    LivecountMepGridViewsFeatureModule,
    SharedUserInterfaceMepDynamicFormModule,
    QuantityTakeoffUiModule,
    QuantityTakeoffDataAccessModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule,
    SharedUserInterfaceMepChipsModule
  ],
  declarations: [
    TakeoffManagerOverviewComponent,
    TakeoffItemGridComponent,
    ItemTypeCellTemplateComponent,
    TakeoffContainerComponent,
    TakeoffPanelComponent,
    AddTakeoffItemDetailsComponent,
    CellValidationComponent,
    CellValidationEditTemplateComponent,
    TakeoffElementGridComponent,
    DefineTakeoffItemsComponent,
    CustomCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffFeatureModule {}