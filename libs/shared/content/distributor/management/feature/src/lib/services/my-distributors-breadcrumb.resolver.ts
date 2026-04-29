import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class MyDistributorsBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    // Dive to the deepest activated child so we know the leaf segment
    let leaf = route;
    while (leaf.firstChild) {
      leaf = leaf.firstChild;
    }
    const currentSegment = leaf.routeConfig?.path ?? '';

    const t = (key: string) =>
      this.transloco
        .selectTranslate(key, {}, 'distributorManagement')
        .pipe(take(1));

    const root$ = t('myDistributors').pipe(
      map(label => <BreadcrumbData>{ path: 'mydistributors', name: label })
    );

    switch (currentSegment) {
      case '':
      case 'mydistributors':
        return root$.pipe(map(root => [root]));

      case 'add':
        return combineLatest([root$, t('addDistributor')]).pipe(
          map(([root, add]) => [
            root,
            { path: 'mydistributors/add', name: add }
          ])
        );

      case 'recommendSupplier':
        return combineLatest([
          root$,
          t('addDistributor'),
          t('addDistributors.recommendSupplier')
        ]).pipe(
          map(([root, add, recommend]) => [
            root,
            { path: 'mydistributors/add', name: add },
            { name: recommend }
          ])
        );

      default:
        // Fallback: just show root; extend here for future segments
        return root$.pipe(map(root => [root]));
    }
  }
}
