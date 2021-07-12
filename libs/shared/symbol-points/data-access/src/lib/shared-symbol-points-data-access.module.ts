import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSymbolPoints from './+state/symbol-points/symbol-points.reducer';
import { SymbolPointsEffects } from './+state/symbol-points/symbol-points.effects';
import { SymbolPointsFacade } from './+state/symbol-points/symbol-points.facade';
import { SymbolPointsConfig } from '../config/symbolPointsConfig';
import { SymbolPointsService } from './symbol-points.service';
import { HttpClientModule } from '@angular/common/http';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSymbolPoints.SYMBOL_POINTS_FEATURE_KEY, fromSymbolPoints.reducer),
    HttpClientModule,
    EffectsModule.forFeature([SymbolPointsEffects])
  ],
  providers: [SymbolPointsFacade, SymbolPointsService],
})
export class SharedSymbolPointsDataAccessModule {
  static forRoot(config: SymbolPointsConfig): ModuleWithProviders<SharedSymbolPointsDataAccessModule> {
    return {
      ngModule: SharedSymbolPointsDataAccessModule,
      providers: [{ provide: SymbolPointsConfig, useValue: config }]
    };
  }
}
