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
import { UNITS_FEATURE_KEY, initialStateUnits as unitsInitialState, unitsReducer } from './+state/units/units.reducer';
import { UnitsEffects } from './+state/units/units.effects';
import { UnitsFacade } from './+state/units/units.facade';
import {
  UNITTYPES_FEATURE_KEY,
  initialStateUnitType as unitTypeInitialState,
  unitTypeReducer
} from './+state/unittypes/unittypes.reducer';
import { UnittypesEffects } from './+state/unittypes/unittypes.effects';
import { UnittypesFacade } from './+state/unittypes/unittypes.facade';
import {
  UNITSYSTEMS_FEATURE_KEY,
  initialStateUnitSystems as unitSystemInitialState,
  unitSystemReducer
} from './+state/unitsystems/unitsystems.reducer';
import { UnitsystemsEffects } from './+state/unitsystems/unitsystems.effects';
import { UnitsystemsFacade } from './+state/unitsystems/unitsystems.facade';
import * as fromFeature from './+state/feature/feature.reducer';
import { FeatureEffects } from './+state/feature/feature.effects';
import { FeatureFacade } from './+state/feature/feature.facade';
import * as fromAppconfig from './+state/appconfig/appconfig.reducer';
import { AppconfigEffects } from './+state/appconfig/appconfig.effects';
import { AppconfigFacade } from './+state/appconfig/appconfig.facade';
import { EstimatesEffects } from './+state/estimates/estimates.effects';
import { EstimatesFacade } from './+state/estimates/estimates.facade';
import { EstimateItemsEffects } from './+state/estimate-items/estimate-items.effects';
import { EstimateItemsFacade } from './+state/estimate-items/estimate-items.facade';
import { ESTIMATES_FEATURE_KEY, estimatesReducer, initialEstimatesState } from './+state/estimates/estimates.reducer';
import { ESTIMATEITEMS_FEATURE_KEY, estimateItemsReducer, initialEstimateItemsState } from './+state/estimate-items/estimate-items.reducer';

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
    EffectsModule.forFeature([WbsItemsEffects]),
    StoreModule.forFeature(UNITS_FEATURE_KEY, unitsReducer, { initialState: unitsInitialState }),
    EffectsModule.forFeature([UnitsEffects]),
    StoreModule.forFeature(UNITTYPES_FEATURE_KEY, unitTypeReducer, { initialState: unitTypeInitialState }),
    EffectsModule.forFeature([UnittypesEffects]),
    StoreModule.forFeature(UNITSYSTEMS_FEATURE_KEY, unitSystemReducer, { initialState: unitSystemInitialState }),
    EffectsModule.forFeature([UnitsystemsEffects]),
    StoreModule.forFeature(fromFeature.FEATURE_FEATURE_KEY, fromFeature.featureReducer),
    EffectsModule.forFeature([FeatureEffects]),
    StoreModule.forFeature(fromAppconfig.APPCONFIG_FEATURE_KEY, fromAppconfig.reducer),
    EffectsModule.forFeature([AppconfigEffects]),
    EffectsModule.forFeature([EstimatesEffects]),
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, estimatesReducer, { initialState: initialEstimatesState }),
    EffectsModule.forFeature([EstimateItemsEffects]),
    StoreModule.forFeature(ESTIMATEITEMS_FEATURE_KEY, estimateItemsReducer, { initialState: initialEstimateItemsState })
  ],
  providers: [
    CostLibrariesFacade,
    CosttypesFacade,
    CosttypesettingsFacade,
    WbsItemsFacade,
    UnitsFacade,
    UnittypesFacade,
    UnitsystemsFacade,
    FeatureFacade,
    AppconfigFacade,
    EstimatesFacade,
    EstimateItemsFacade
  ]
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
