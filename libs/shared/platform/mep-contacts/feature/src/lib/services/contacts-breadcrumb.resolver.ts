import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';

/**
 * Static breadcrumb resolver for Contacts feature.
 * Keeps logic minimal; extend with additional entries if nested views are added later.
 */
@Injectable({ providedIn: 'root' })
export class ContactsBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(_route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.transloco
      .selectTranslate('breadcrumbContacts', {}, featureScopeName)
      .pipe(
        take(1),
        map((label) => [<BreadcrumbData>{ path: '/contacts', name: label }])
      );
  }
}
