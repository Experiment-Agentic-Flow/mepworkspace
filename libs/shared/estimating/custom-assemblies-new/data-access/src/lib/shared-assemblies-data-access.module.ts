import { Injectable, ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { AssembliesService } from './services/assemblies.service';
import { AssembliesConfig } from './config/assemblies.config';
import { AssembliesFacade } from './+state/assemblies.facade';
import { AssembliesEffects } from './+state/assemblies.effects';
import * as fromAssemblies from './+state/assemblies.reducer';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';
import { CONTENT_LIST_ITEM_RESOLVER, ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Observable, of } from 'rxjs';

@Injectable()
export class FavoritesListItemResolver implements ContentListItemResolver {
  scope = 'Assemblies';
  
  resolveItem(itemProvider: string, itemId: string): Observable<ResolvedListItem> {
    const item : ResolvedListItem = {
      description: 'itemDescription',
      sourceIdentifier: 'itemId',
      sourceName: 'sourceName',
      source: 'source',
      itemProps: {}
    };
    return of(item);
  }
}

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAssemblies.ASSEMBLIES_FEATURE_KEY, fromAssemblies.reducer, {
      initialState: fromAssemblies.initialState,
    }),
    EffectsModule.forFeature([AssembliesEffects]),
    SharedContentListManagementDataAccessModule, //TODO - maybe it is possible to use this directly in the effects?
  ],
  providers: [
    AssembliesService, 
    AssembliesFacade,
    {
      provide: CONTENT_LIST_ITEM_RESOLVER,
      useClass: FavoritesListItemResolver,
      multi: true,
    },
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
