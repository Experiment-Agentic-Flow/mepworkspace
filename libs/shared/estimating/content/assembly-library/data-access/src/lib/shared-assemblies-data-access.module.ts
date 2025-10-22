import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { AssembliesService } from './services/assemblies.service';
import { AssembliesFacade } from './+state/assemblies.facade';
import { AssembliesEffects } from './+state/assemblies.effects';
import * as fromAssemblies from './+state/assemblies.reducer';
import { ContentListManagerService } from './services/content-list-manager.service';
import { ItemConverterFactoryService } from './services/item-converter-factory.service';
import { ItemLibraryConverterService } from './services/item-library-converter.service';
import { TopazLibraryConverterService } from './services/topaz-library-converter.service';
import { TopazAssemblyItemConverterService } from './services/topaz-assembly-item-converter.service';
import { AssembliesContentSearchProviders } from './services/assemblies-content-search-providers';
import { WorkbenchAssemblyItemConverterService } from './services/workbbench-assembly-item-converter.service';
import { AssembliesOrchestratorEffects } from './+state/assemblies-orchestrator.effects';
import { SignalREffects } from 'ngrx-signalr-core';
import { AiDesignationsFacade } from './+state/ai-designations/ai-designations.facade';
import { AiDesignationsOrchestratorEffects } from './+state/ai-designations/ai-designations-orchestrator.effects';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAssemblies.ASSEMBLIES_FEATURE_KEY, fromAssemblies.reducer, {
      initialState: fromAssemblies.initialState,
    }),
    EffectsModule.forFeature([
      AssembliesEffects,
      AssembliesOrchestratorEffects,
      SignalREffects,
      AiDesignationsOrchestratorEffects,
    ]),
  ],
  providers: [
    AssembliesService,
    AssembliesFacade,
    AiDesignationsFacade,
    ContentListManagerService,
    ItemConverterFactoryService,
    ItemLibraryConverterService,
    TopazLibraryConverterService,
    TopazAssemblyItemConverterService,
    WorkbenchAssemblyItemConverterService,
    AssembliesContentSearchProviders,
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
  ],
})
export class SharedAssembliesDataAccessModule {}
