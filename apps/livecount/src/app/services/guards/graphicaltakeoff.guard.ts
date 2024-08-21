import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../../../../../../libs/shared/legacy/utils-common/src';


@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffGuard {
  constructor(
    private stateService: StateService,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    debugger
    return this.activateRoute(next);
  }

  canActivateChild(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    debugger
    return this.activateRoute(next);
  }

  activateRoute(next: ActivatedRouteSnapshot) {
    return this.stateService.featureFlagData$.pipe(
      switchMap((featureFlagData) => {
        if (featureFlagData[next.data?.graphicalTakeoffGuard?.name]) {
          // redirect to quantity takeoff path
          let redirect = '';
          const redirectTo = next.data?.graphicalTakeoffGuard?.redirectTo;
          const useDefaultRedirect = next.data?.graphicalTakeoffGuard?.useDefaultRedirect;
          if (useDefaultRedirect === false && redirectTo !== '') {
            redirect = redirectTo;
          }
          return this.buildTree(redirect);
        }
        else{
          return of(true);
        }
      })
    );
  }
}