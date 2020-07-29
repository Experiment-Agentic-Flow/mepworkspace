import { LicenseFacade } from '@hcworkspace/persist';

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/internal/operators/map';

@Injectable({
  providedIn: 'root'
})
export class FullscreenTakeoffGuard implements CanActivate {
  constructor(private licenseFacade: LicenseFacade, private router: Router) {}

  canActivate(): Observable<boolean> {
    return this.licenseFacade.featureNewTakeoff$.pipe(
      map(isFullscreenTakeoff => {
        if (isFullscreenTakeoff) {
          this.router.navigate(['estimate-takeoff']);
          return true;
        } else {
          return false;
        }
      })
    );
  }
}
