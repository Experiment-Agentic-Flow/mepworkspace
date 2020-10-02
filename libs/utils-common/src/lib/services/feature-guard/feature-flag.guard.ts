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
    const featureFlag = next.data.featureFlag;
    if (featureFlag === 'TruEst_Hide_Systems') {
      return this.stateService.checkHideSystems().pipe(
        switchMap(hideSystems => {
          return hideSystems ? this.buildTree('estimates') : of(true);
        })
      );
    } else {
      return this.stateService.findFeatureFlag(featureFlag).pipe(
        switchMap(hasFeature => {
          return hasFeature ? of(true) : this.buildTree('estimates');
        })
      );
    }
  }
}
