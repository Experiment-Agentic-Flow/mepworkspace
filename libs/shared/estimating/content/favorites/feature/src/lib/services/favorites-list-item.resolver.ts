import { Inject, Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Assembly, Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import {
  FAVORITE_LIST_ASSEMBLY_PROVIDERS,
  FAVORITE_LIST_COMPONENT_PROVIDERS,
} from '../tokens/favorite-list-content-provider.tokens';

@Injectable()
export class FavoritesListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;

  constructor(  
    @Inject(FAVORITE_LIST_ASSEMBLY_PROVIDERS)
    private assemblyProviders$: Observable<ContentProvider<Assembly>[]>,
    @Inject(FAVORITE_LIST_COMPONENT_PROVIDERS)
    private componentProviders$: Observable<ContentProvider<Component>[]>
  ) {}

  resolveSearchItem(itemProvider: string, itemId: string): Observable<ResolvedListItem> {
    if (itemProvider === TOPAZ_ASSEMBLIES_PROVIDER_KEY || itemProvider === WORKBENCH_ASSEMBLIES_PROVIDER_KEY) {
      return this.assemblyProviders$.pipe(
        map((providers) => providers.find((p) => p.providerKey === itemProvider)),
        switchMap((provider) => {
          return provider.getContentDetails(itemId).pipe(
            map((item) => {
              if (!item) return null;

              const { itemType } = item.itemProps || {};
              return {
                description: item.itemDescription,
                sourceIdentifier: item.itemId,
                source: provider.providerKey,
                itemProps: {
                  itemType,
                },
              } as ResolvedListItem;
            })
          );
        })
      );
    } else {
      return this.componentProviders$.pipe(
        map((providers) => providers.find((p) => p.providerKey === itemProvider)),
        switchMap((provider) => {
          if (!provider) {
            throw new Error(
              `No provider matching key ${itemProvider} was found. Check the ContentProvider has been registered with the DI container`
            );
          }
          return provider.getContentDetails(itemId).pipe(
            map((item) => {
              if (!item) return null;

              const { catalogNumber, size, itemType, manufacturerName, material, color, finish, installationType } =
                item.itemProps || {};

              return {
                description: item.itemDescription,
                sourceIdentifier: item.itemId,
                source: provider.providerKey,
                itemProps: {
                  installationType,
                  material,
                  color,
                  finish,
                  catalogNumber,
                  size,
                  itemType,
                  manufacturerName,
                },
              } as ResolvedListItem;
            })
          );
        })
      );
    }
  }
}
