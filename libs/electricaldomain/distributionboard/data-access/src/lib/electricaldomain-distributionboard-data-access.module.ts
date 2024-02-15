import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromDistributionboard from './+state/distributionboard.reducer';
import { DistributionboardEffects } from './+state/distributionboard.effects';
import { DistributionboardFacade } from './+state/distributionboard.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributionboard.DISTRIBUTIONBOARD_FEATURE_KEY,
      fromDistributionboard.distributionboardReducer
    ),
    EffectsModule.forFeature([DistributionboardEffects]),
  ],
  providers: [DistributionboardFacade],
})
export class ElectricaldomainDistributionboardDataAccessModule {}
