import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';

@Injectable()
export class FavoritesListItemResolver implements ContentListItemResolver {
  scope = FEATURE_SCOPE_IDENTIFIER;

  constructor(private stateService: StateService) {}

  resolveSearchItem(itemProvider: string, itemId: string): Observable<ResolvedListItem> {
    if (itemProvider === TOPAZ_ASSEMBLIES_PROVIDER_KEY || itemProvider === WORKBENCH_ASSEMBLIES_PROVIDER_KEY) {
      return this.stateService.assemblyProviders$.pipe(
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
      return this.stateService.componentProviders$.pipe(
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

              const { catalogNumber, size, itemType, manufacturerName } = item.itemProps || {};
              return {
                description: item.itemDescription,
                sourceIdentifier: item.itemId,
                source: provider.providerKey,
                itemProps: {
                  installationType: item.installationType,
                  material: item.material,
                  color: item.color,
                  finish: item.finish,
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
