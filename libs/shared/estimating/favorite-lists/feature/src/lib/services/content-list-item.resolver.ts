import { Injectable } from '@angular/core';
import { ContentListItemResolver, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable()
export class FavoritesContentListItemResolver implements ContentListItemResolver {
  scope = 'Favorites';

  constructor(private stateService: StateService) {
  }

  resolveItem(itemProvider: string, itemId: string): Observable<ResolvedListItem> {
    return this.stateService.contentProviders$.pipe(
      map((providers) => providers.find((p) => p.providerKey === itemProvider)),
      switchMap((provider) => {
        if (!provider) {
          throw new Error(
            `No provider matching key ${itemProvider} was found. Check the ContentProvider has been registered with the DI container`
          );
        }
        return provider.getContentDetails(itemId).pipe(
          map((item) => {
            return {
              description: item.itemDescription,
              sourceIdentifier: item.itemId,
              source: itemProvider,
              itemProps: item.itemProps,
            } as ResolvedListItem;
          })
        );
      })
    );
  }
}
