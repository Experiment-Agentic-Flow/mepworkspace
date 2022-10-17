import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromScales from './+state/scales.reducer';
import { ScalesEffects } from './+state/scales.effects';
import { ScalesFacade } from './+state/scales.facade';
import { ScalesService } from './services/scales.service';
import { ScalesConfig } from './config/scalesConfig';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromScales.SCALES_FEATURE_KEY, fromScales.reducer),
    EffectsModule.forFeature([ScalesEffects]),
  ],
  providers: [ScalesFacade, ScalesService],
})
export class SharedScalesDataAccessModule {
  static forRoot(config: ScalesConfig): ModuleWithProviders<SharedScalesDataAccessModule> {
    return {
      ngModule: SharedScalesDataAccessModule,
      providers: [{ provide: ScalesConfig, useValue: config }],
    };
  }
}
