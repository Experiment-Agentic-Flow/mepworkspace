import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedScalesFeatureModule } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxListModule,
  DxNumberBoxModule,
  DxSelectBoxModule,
  DxSliderModule,
  DxTabPanelModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { CanvasSettingsComponent } from './components/canvas-settings/canvas-settings.component';
import { KeyboardShortcutsManagementComponent } from './components/keyboard-shortcuts-management/keyboard-shortcuts-management.component';
import { MaximumZoomLevelComponent } from './components/maximum-zoom-level/maximum-zoom-level.component';
import { PerformanceSettingsComponent } from './components/performance-settings/performance-settings.component';
import { PolarSettingsComponent } from './components/polar-settings/polar-settings.component';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { SettingsToolbarComponent } from './containers/settings-toolbar/settings-toolbar.component';
import { KeyValueOriginalOrderPipe } from './pipes/key-value-original-order.pipe';
import { featureScopeFactory } from './transloco.scope';
import { CompanyDetailsComponent } from './components/company-details/company-details.component';

export const graphicalTakeoffSettingsRoute: Route[] = [
  {
    path: '',
    component: SettingsManagementComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DxTabPanelModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    DxDataGridModule,
    NgSelectModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    DxCheckBoxModule,
    DxNumberBoxModule,
    DxSliderModule,
    NgSelectModule,
    RouterModule.forChild(graphicalTakeoffSettingsRoute),
    SharedScalesFeatureModule,
    SharedStylesFeatureModule,
    SharedLayersFeatureModule,
    SharedLegacyUiModule,
    ColorPickerModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceToggleButtonModule,
    SharedEstimatingSymbolPointsFeatureModule,
    CompanyDetailsComponent
  ],
  declarations: [
    SettingsManagementComponent,
    CanvasSettingsComponent,
    SettingsToolbarComponent,
    PolarSettingsComponent,
    PerformanceSettingsComponent,
    KeyboardShortcutsManagementComponent,
    MaximumZoomLevelComponent,
    KeyValueOriginalOrderPipe,
  ],
  exports: [SettingsManagementComponent, RouterModule, KeyValueOriginalOrderPipe],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedGraphicalTakeoffSettingsFeatureModule {}
