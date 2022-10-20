import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxDataGridModule, DxTabPanelModule, DxNumberBoxModule } from 'devextreme-angular';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { CanvasSettingsComponent } from './components/canvas-settings/canvas-settings.component';
import { PolarSettingsComponent } from './components/polar-settings/polar-settings.component';
import { SharedScalesFeatureModule } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SymbolPointsManagementComponent } from './components/symbol-points-management/symbol-points-management.component';
import {
  DxListModule,
  DxSelectBoxModule,
  DxButtonModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxCheckBoxModule,
} from 'devextreme-angular';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { DefaultMeasurementUnitsComponent } from './components/default-measurement-units/default-measurement-units.component';
import { PerformanceSettingsComponent } from './components/performance-settings/performance-settings.component';
import { KeyboardShortcutsManagementComponent } from './components/keyboard-shortcuts-management/keyboard-shortcuts-management.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ColorPickerModule } from 'ngx-color-picker';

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
    TranslocoModule,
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
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedGraphicalTakeoffSettingsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
