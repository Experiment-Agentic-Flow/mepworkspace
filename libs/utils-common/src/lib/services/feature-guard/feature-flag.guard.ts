import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class FeatureFlagGuard implements CanActivate {
  constructor(private stateService: StateService, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const callbackFunction = next.data.callbackFunction != undefined ? next.data.callbackFunction : true;
    return this.stateService.featureFlagData$.pipe(
      switchMap(featureFlagData => {
        return featureFlagData[next.data.featureFlag] && callbackFunction ? of(true) : this.buildTree(next.data.redirectTo);
      })
    );
  }
}
