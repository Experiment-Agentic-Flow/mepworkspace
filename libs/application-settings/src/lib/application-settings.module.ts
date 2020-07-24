import { NgModule, ModuleWithProviders } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import * as fromAppSettings from './+state/application-settings.reducer';
import { StoreModule } from '@ngrx/store';
import { ApplicationSettingsFacade } from './+state/application-settings.facade';
import { EffectsModule } from '@ngrx/effects';
import { ApplicationSettingsEffects } from './+state/application-settings.effects';
import { DataPersistence } from '@nrwl/angular';
import { ApplicationSettingsConfigService } from './config/application-settings-config.service';
import { ApplicationSettingsConfig } from './config/application-settings.config';
import { RegionSelectionComponent } from './containers/region-selection/region-selection.component';
import { DxFormModule, DxValidationSummaryModule, DxButtonModule } from 'devextreme-angular';
import { DxiItemModule } from 'devextreme-angular/ui/nested';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { CompanySettingsComponent } from './containers/company-settings/company-settings.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    DxFormModule,
    DxiItemModule,
    DxButtonModule,
    DxValidationSummaryModule,
    UtilsCommonModule,
    TranslocoModule,
    StoreModule.forFeature(
      fromAppSettings.APPLICATION_SETTINGS_FEATURE_KEY,
      fromAppSettings.applicationSettingsReducer,
      {
        initialState: fromAppSettings.initialStateAppSettings
      }
    ),
    EffectsModule.forFeature([ApplicationSettingsEffects]),
    EffectsModule.forRoot([DataPersistence])
  ],
  declarations: [RegionSelectionComponent, CompanySettingsComponent],
  providers: [ApplicationSettingsFacade]
})
export class ApplicationSettingsModule {
  static forRoot(config: ApplicationSettingsConfig): ModuleWithProviders {
    return {
      ngModule: ApplicationSettingsModule,
      providers: [{ provide: ApplicationSettingsConfigService, useValue: config }]
    };
  }
}
