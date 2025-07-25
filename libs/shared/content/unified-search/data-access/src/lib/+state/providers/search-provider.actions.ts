import { createAction, props } from '@ngrx/store';
import { ContentSearchProvider } from '../../models/content-search-provider';

export const addSearchProvider = createAction(
  '[Content Search] ADD_SEARCH_PROVIDER',
  props<{ provider: Pick<ContentSearchProvider, 'id' | 'name' | 'key'> }>()
);

export const searchProviderAdded = createAction(
  '[Content Search] SEARCH_PROVIDER_ADDED',
  props<{ provider: Pick<ContentSearchProvider, 'id' | 'name' | 'key'> }>()
);

export const removeSearchProviders = createAction('[Content Search] REMOVE_SEARCH_PROVIDERS');

export const searchProviderSelected = createAction(
  '[Content Search] SEARCH_PROVIDER_SELECTED',
  props<{ providerId: string }>()
);
