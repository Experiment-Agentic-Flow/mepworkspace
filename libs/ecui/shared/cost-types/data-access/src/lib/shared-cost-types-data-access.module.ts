import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CosttypesFacade } from './+state/costtypes.facade';
import { StoreModule } from '@ngrx/store';
import { initialCostTypeState, COSTTYPES_FEATURE_KEY, costtypesReducer } from './+state/costtypes.reducer';
import { EffectsModule } from '@ngrx/effects';
import { CosttypesEffects } from './+state/costtypes.effects';
import { CosttypeService } from './services/costtypes.service';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(COSTTYPES_FEATURE_KEY, costtypesReducer, { initialState: initialCostTypeState }),
    EffectsModule.forFeature([CosttypesEffects])
  ],
  providers: [CosttypesFacade, CosttypeService]

})
export class SharedCostTypesDataAccessModule {
  static forRoot(config: CostLibraryConfig): ModuleWithProviders<SharedCostTypesDataAccessModule> {
    return {
      ngModule: SharedCostTypesDataAccessModule,
      providers: [{ provide: CostLibraryConfig, useValue: config }]
    };
  }
}
