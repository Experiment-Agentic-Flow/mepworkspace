import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { AssembliesService } from './services/assemblies.service';
import { AssembliesConfig } from './config/assemblies.config';
import { AssembliesFacade } from './+state/assemblies.facade';
import { AssembliesEffects } from './+state/assemblies.effects';
import * as fromAssemblies from './+state/assemblies.reducer';
import { ContentListManagerService } from './services/content-list-manager.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAssemblies.ASSEMBLIES_FEATURE_KEY, fromAssemblies.reducer, {
      initialState: fromAssemblies.initialState,
    }),
    EffectsModule.forFeature([AssembliesEffects]),
  ],
  providers: [
    AssembliesService, 
    AssembliesFacade,
    ContentListManagerService
  ],
})
export class SharedAssembliesDataAccessModule {
  static forRoot(config: AssembliesConfig): ModuleWithProviders<SharedAssembliesDataAccessModule> {
    return {
      ngModule: SharedAssembliesDataAccessModule,
      providers: [{ provide: AssembliesConfig, useValue: config }],
    };
  }
}
