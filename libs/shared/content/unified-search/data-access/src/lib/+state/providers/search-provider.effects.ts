import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SearchAdapterResolverService } from '../../service/search-adapter-resolver.service';
import * as SearchProviderActions from './search-provider.actions';
import { map } from 'rxjs';

@Injectable()
export class SearchProviderEffects {
  constructor(
    private actions$: Actions,
    private searchAdapterResolverService: SearchAdapterResolverService
  ) {}

  addSearchProvider$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchProviderActions.addSearchProvider),
      map((action) => {
        this.searchAdapterResolverService.registerSearchAdapter(action.provider.id, action.provider.searchAdapter);
        return SearchProviderActions.searchProviderAdded({
          provider: { id: action.provider.id, name: action.provider.name, key: action.provider.key },
        });
      })
    )
  );

  removeSearchProviders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchProviderActions.removeSearchProviders),
      map(() => {
        this.searchAdapterResolverService.removeSearchAdapters();
        return { type: 'NO_ACTION' };
      })
    )
  );
}
