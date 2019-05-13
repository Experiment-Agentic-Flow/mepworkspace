import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  SYSTEMWBSES_FEATURE_KEY,
  initialSystemWbsesState as systemwbsesInitialState,
  systemwbsesReducer
} from './+state/systemwbses/systemwbses.reducer';
import { SystemwbsesEffects } from './+state/systemwbses/systemwbses.effects';
import {
  COSTLIBRARIES_FEATURE_KEY,
  initialState as costlibrariesInitialState,
  costLibrariesReducer
} from './+state/costlibraries/costlibraries.reducer';
import { CostLibrariesEffects } from './+state/costlibraries/costlibraries.effects';
import { CostLibrariesFacade } from './+state/costlibraries/costlibraries.facade';
import {
  COSTLIBRARYITEMS_FEATURE_KEY,
  itemsInitialState as costLibraryItemsInitialState,
  costLibraryItemsReducer
} from './+state/cost-library-items/cost-library-items.reducer';
import { CostLibraryItemsEffects } from './+state/cost-library-items/cost-library-items.effects';
import { CostLibraryItemsFacade } from './+state/cost-library-items/cost-library-items.facade';
import {
  COSTTYPES_FEATURE_KEY,
  initialCostTypeState as costtypesInitialState,
  costtypesReducer
} from './+state/costtypes/costtypes.reducer';
import { CosttypesEffects } from './+state/costtypes/costtypes.effects';
import { CosttypesFacade } from './+state/costtypes/costtypes.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SYSTEMWBSES_FEATURE_KEY, systemwbsesReducer, { initialState: systemwbsesInitialState }),
    EffectsModule.forFeature([SystemwbsesEffects]),
    StoreModule.forFeature(COSTLIBRARIES_FEATURE_KEY, costLibrariesReducer, {
      initialState: costlibrariesInitialState
    }),
    EffectsModule.forFeature([CostLibrariesEffects]),
    StoreModule.forFeature(COSTLIBRARYITEMS_FEATURE_KEY, costLibraryItemsReducer, {
      initialState: costLibraryItemsInitialState
    }),
    EffectsModule.forFeature([CostLibraryItemsEffects])
    EffectsModule.forFeature([CostLibrariesEffects]),
    StoreModule.forFeature(COSTTYPES_FEATURE_KEY, costtypesReducer, { initialState: costtypesInitialState }),
    EffectsModule.forFeature([CosttypesEffects])
  ],
  providers: [CostLibrariesFacade, CosttypesFacade]
  providers: [CostLibrariesFacade, CostLibraryItemsFacade]
})
export class TwinePersistModule {}
