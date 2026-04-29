import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

/**
 * Provides the static top-level breadcrumb for the Favorite Lists feature.
 * Mirrors the simple pattern used by ItemLibraryBreadcrumbResolver for consistency.
 */
@Injectable({ providedIn: 'root' })
export class FavoriteListsBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(_route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.transloco.selectTranslate('breadcrumbFavoritesLists', {}, 'favoriteListsFeature').pipe(
      take(1),
      map((label) => [<BreadcrumbData>{ path: '/mycontent/favorite-lists', name: label }])
    );
  }
}
