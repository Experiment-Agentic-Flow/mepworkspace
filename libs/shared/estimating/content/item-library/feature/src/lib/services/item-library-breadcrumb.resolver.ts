import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

/**
 * Provides the static top-level breadcrumb for the Item Library feature.
 * Keeps logic minimal; if future dynamic segments are needed, extend to combine additional translations.
 */
@Injectable({ providedIn: 'root' })
export class ItemLibraryBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(_route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.transloco.selectTranslate('itemLibraryBreadcrumb', {}, 'itemLibrary').pipe(
      take(1),
      map((label) => [<BreadcrumbData>{ path: '/mycontent/item-library', name: label }])
    );
  }
}
