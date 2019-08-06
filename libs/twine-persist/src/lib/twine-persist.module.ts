import { NgModule, ModuleWithProviders } from '@angular/core';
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
  COSTTYPES_FEATURE_KEY,
  initialCostTypeState as costtypesInitialState,
  costtypesReducer
} from './+state/costtypes/costtypes.reducer';
import { CosttypesEffects } from './+state/costtypes/costtypes.effects';
import { CosttypesFacade } from './+state/costtypes/costtypes.facade';

import { TwinePersistConfig } from './config/models/TwinePersistConfig';
import { TwinePersistConfigService } from './config/services/twine-persist-config.service';
import {
  COSTTYPESETTINGS_FEATURE_KEY,
  initialCosttypeSettingsState as costtypesettingsInitialState,
  costtypesettingsReducer
} from './+state/costtypesettings/costtypesettings.reducer';
import { CosttypesettingsEffects } from './+state/costtypesettings/costtypesettings.effects';
import { CosttypesettingsFacade } from './+state/costtypesettings/costtypesettings.facade';
import {
  WBSITEMS_FEATURE_KEY,
  initialStateWbsItems as wbsItemsInitialState,
  wbsItemsReducer
} from './+state/wbs-items/wbs-items.reducer';
import { WbsItemsEffects } from './+state/wbs-items/wbs-items.effects';
import { WbsItemsFacade } from './+state/wbs-items/wbs-items.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SYSTEMWBSES_FEATURE_KEY, systemwbsesReducer, { initialState: systemwbsesInitialState }),
    EffectsModule.forFeature([SystemwbsesEffects]),
    StoreModule.forFeature(COSTLIBRARIES_FEATURE_KEY, costLibrariesReducer, {
      initialState: costlibrariesInitialState
    }),
    EffectsModule.forFeature([CostLibrariesEffects]),
    StoreModule.forFeature(COSTTYPES_FEATURE_KEY, costtypesReducer, { initialState: costtypesInitialState }),
    EffectsModule.forFeature([CosttypesEffects]),
    StoreModule.forFeature(COSTTYPESETTINGS_FEATURE_KEY, costtypesettingsReducer, {
      initialState: costtypesettingsInitialState
    }),
    EffectsModule.forFeature([CosttypesettingsEffects]),
    StoreModule.forFeature(WBSITEMS_FEATURE_KEY, wbsItemsReducer, { initialState: wbsItemsInitialState }),
    EffectsModule.forFeature([WbsItemsEffects])
  ],
  providers: [CostLibrariesFacade, CosttypesFacade, CosttypesettingsFacade, WbsItemsFacade]
})
export class TwinePersistModule {
  public static forRoot(config: TwinePersistConfig): ModuleWithProviders {
    return {
      ngModule: TwinePersistModule,
      providers: [
        {
          provide: TwinePersistConfigService,
          useValue: config
        }
      ]
    };
  }
}
