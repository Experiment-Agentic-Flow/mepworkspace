import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromStyles from './+state/styles.reducer';
import { StylesEffects } from './+state/styles.effects';
import { StylesFacade } from './+state/styles.facade';
import { StylesService } from './services/styles.service';
import { EffectsModule } from '@ngrx/effects';
import { StylesConfig } from './config/stylesConfig';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromStyles.STYLES_FEATURE_KEY, fromStyles.reducer),
    EffectsModule.forFeature([StylesEffects]),
  ],
  providers: [StylesFacade, StylesService],
})
export class SharedStylesDataAccessModule {
  static forRoot(config: StylesConfig): ModuleWithProviders<SharedStylesDataAccessModule> {
    return {
      ngModule: SharedStylesDataAccessModule,
      providers: [{ provide: StylesConfig, useValue: config }],
    };
  }
}
