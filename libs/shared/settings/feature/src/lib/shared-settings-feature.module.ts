import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SettingsResolverService } from './services/settings-resolver.service';
import { DxDataGridModule, DxTabPanelModule, DxNumberBoxModule } from 'devextreme-angular';
import { SettingsManagementComponent } from './containers/settings-management/settings-management.component';
import { CanvasSettingsComponent } from './components/canvas-settings/canvas-settings.component';
import { PolarSettingsComponent } from './components/polar-settings/polar-settings.component';
import { SharedScalesFeatureModule } from '@hcworkspace/shared/scales/feature';
import { SymbolPointsManagementComponent } from './components/symbol-points-management/symbol-points-management.component';
import { DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, DxCheckBoxModule } from 'devextreme-angular';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SettingsRoutingModule } from './settings-routing.module';

@NgModule({
  imports: [
    CommonModule,
    DxTabPanelModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule, 
    UtilsCommonModule,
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
    SharedScalesFeatureModule,
    SettingsRoutingModule
  ],
  declarations: [SettingsManagementComponent, CanvasSettingsComponent, PolarSettingsComponent, SymbolPointsManagementComponent],
  exports: [SettingsManagementComponent, RouterModule],
  providers: [SettingsResolverService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
})
export class SharedSettingsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
