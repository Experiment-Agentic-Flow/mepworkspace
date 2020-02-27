import { Injectable } from '@angular/core';
import { UrlTree, CanActivate, Router } from '@angular/router';
import { Observable, observable } from 'rxjs';
import { Store, select } from '@ngrx/store';
import { filter, switchMap, take, map } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { MepFeatureService } from '@hcworkspace/mepfeature';

@Injectable({
  providedIn: 'root'
})

export class TwineFeatureGuard implements CanActivate {

  constructor(private mepFeatureAPI: MepFeatureService, private router: Router, private store: Store<{ auth: AuthState }>) {
  }

  waitForFlags(): Observable<boolean> {

    return this.store.pipe(select(state => state.auth), take(1), map((authState: AuthState) => {
      if (!authState.authenticated) {
        this.router.navigate(['login']);
        return false;
      } else {
        this.mepFeatureAPI.fetchFeatureFlags();
      }
      this.mepFeatureAPI.featureFlagsAcquired$.pipe(
        watch('wait for flags', 60),
        filter(acq => acq)
      );
      return true;
    }));
  }

  canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.waitForFlags();
  }

}
