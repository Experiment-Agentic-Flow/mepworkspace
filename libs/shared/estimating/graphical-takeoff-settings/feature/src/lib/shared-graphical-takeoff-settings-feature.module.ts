import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedScalesFeatureModule } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxListModule,
  DxNumberBoxModule,
  DxSelectBoxModule,
  DxTabPanelModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { CanvasSettingsComponent } from './components/canvas-settings/canvas-settings.component';
import { DefaultMeasurementUnitsComponent } from './components/default-measurement-units/default-measurement-units.component';
import { KeyboardShortcutsManagementComponent } from './components/keyboard-shortcuts-management/keyboard-shortcuts-management.component';
import { PerformanceSettingsComponent } from './components/performance-settings/performance-settings.component';
import { PolarSettingsComponent } from './components/polar-settings/polar-settings.component';
import { SymbolPointsManagementComponent } from './components/symbol-points-management/symbol-points-management.component';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';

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
    NgSelectModule,
    RouterModule.forChild(graphicalTakeoffSettingsRoute),
    SharedScalesFeatureModule,
    SharedStylesFeatureModule,
    SharedLegacyUiModule,
    ColorPickerModule,
    SharedCanvasFrameworkFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedUserInterfaceToggleButtonModule
  ],
  declarations: [
    SettingsManagementComponent,
    CanvasSettingsComponent,
    PolarSettingsComponent,
    SymbolPointsManagementComponent,
    DefaultMeasurementUnitsComponent,
    PerformanceSettingsComponent,
    KeyboardShortcutsManagementComponent,
  ],
  exports: [SettingsManagementComponent, RouterModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedGraphicalTakeoffSettingsFeatureModule {}
