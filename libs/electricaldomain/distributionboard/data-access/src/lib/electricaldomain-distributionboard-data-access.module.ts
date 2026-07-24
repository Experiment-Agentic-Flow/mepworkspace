import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromDistributionboard from './+state/distributionboard.reducer';
import { DistributionBoardEffects } from './+state/distributionboard.effects';
import { DistributionBoardFacade } from './+state/distributionboard.facade';
import { HttpClientModule } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { DbDataAccessConfig } from './config/db.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributionboard.DISTRIBUTIONBOARD_FEATURE_KEY,
      fromDistributionboard.distributionBoardReducer
    ),
    EffectsModule.forFeature([DistributionBoardEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [DistributionBoardFacade],
})
export class ElectricaldomainDistributionBoardDataAccessModule {
  static forRoot(config: DbDataAccessConfig): ModuleWithProviders<ElectricaldomainDistributionBoardDataAccessModule> {
    return {
      ngModule: ElectricaldomainDistributionBoardDataAccessModule,
      providers: [{ provide: DbDataAccessConfig, useValue: config }],
    };
  }
}
