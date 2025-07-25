import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SearchAdapterRegistryService } from '../../service/search-adapter-registry.service';
import * as SearchProviderActions from './search-provider.actions';
import { map } from 'rxjs';

@Injectable()
export class SearchProviderEffects {
  constructor(
    private actions$: Actions,
    private searchAdapterRegistryService: SearchAdapterRegistryService
  ) {}

  addSearchProvider$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchProviderActions.addSearchProvider),
      map((action) => {
        return SearchProviderActions.searchProviderAdded({
          provider: { id: action.provider.id, name: action.provider.name, key: action.provider.key },
        });
      })
    )
  );
}
