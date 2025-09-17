import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { ConnectViewerFeatureModule } from '@hcworkspace/livecount/connect-viewer/feature';
import { LivecountMepGridViewsFeatureModule } from '@hcworkspace/livecount/mep-grid-views/feature';
import { QuantityTakeoffDataAccessModule } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffUiModule } from '@hcworkspace/livecount/quantity-takeoff/ui';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SharedUserInterfaceMepDynamicFormModule } from '@hcworkspace/shared/user-interface/mep-dynamic-form';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSplitModule } from 'angular-split';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxDataGridModule,
  DxDropDownBoxModule,
  DxDropDownButtonModule,
  DxListModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxSpeedDialActionModule,
  DxTagBoxModule,
  DxTemplateModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { AddTakeoffItemDetailsComponent } from './components/add-takeoff-item-details/add-takeoff-item-details.component';
import { DefineTakeoffItemsComponent } from './components/define-takeoff-items/define-takeoff-items.component';
import { TakeoffElementGridComponent } from './components/takeoff-item-grid/quantity-takeoff-element-grid/quantity-takeoff-element-grid.component';
import { TakeoffItemGridComponent } from './components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { CellValidationEditTemplateComponent } from './components/takeoff-item-grid/templates/cell-validation-edit-template/cell-validation-edit-template.component';
import { CellValidationComponent } from './components/takeoff-item-grid/templates/cell-validation/cell-validation.component';
import { CustomCellTemplateComponent } from './components/takeoff-item-grid/templates/custom-cell-template/custom-cell-template.component';
import { ItemTypeCellTemplateComponent } from './components/takeoff-item-grid/templates/item-type-cell-template/item-type-cell-template.component';
import { TakeoffPanelComponent } from './components/takeoff-panel/quantity-takeoff-panel.component';
import { TakeoffContainerComponent } from './containers/takeoff-container/quantity-takeoff-container.component';
import { TakeoffManagerOverviewComponent } from './containers/takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { featureScopeFactory } from './transloco.scope';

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
    SharedUserInterfaceMepChipsModule,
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
    CustomCellTemplateComponent,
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
