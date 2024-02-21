import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class FavoritesListItemResolver implements ContentListItemResolver {
  scope = 'Favorites';

  constructor(private stateService: StateService) {}

  resolveItem(itemProvider: string, itemId: string): Observable<ResolvedListItem> {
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

            if (itemProvider === Catalog.Assemblies) {
              return {
                description: item.itemDescription,
                sourceIdentifier: item.itemId,
                source: provider.providerKey,
                itemProps: {
                  itemType: item.itemType,
                },
              } as ResolvedListItem;
            } else {
              const { catalogNumber, size, itemType, manufacturerName } = item.itemProps || {};
              return {
                description: item.itemDescription,
                sourceIdentifier: item.itemId,
                source: provider.providerKey,
                itemProps: {
                  catalogNumber,
                  size,
                  itemType,
                  manufacturerName,
                },
              } as ResolvedListItem;
            }
          })
        );
      })
    );
  }
}
