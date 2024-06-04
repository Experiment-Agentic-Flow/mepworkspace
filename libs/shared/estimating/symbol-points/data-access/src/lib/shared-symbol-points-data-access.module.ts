import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SymbolPointsEffects } from './+state/symbol-points.effects';
import * as fromSymbolPoints from './+state/symbol-points.reducer';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSymbolPoints.SYMBOL_POINTS_FEATURE_KEY, fromSymbolPoints.reducer),
    HttpClientModule,
    EffectsModule.forFeature([SymbolPointsEffects]),
  ],
})
export class SharedSymbolPointsDataAccessModule {}
