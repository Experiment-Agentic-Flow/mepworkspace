import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
// this guard prevents users who do not have theron role from accessing the items editor.  you must be a trimble admin to 
// manage the New User's database

export class TheronGuard implements CanActivate {

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) { }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    return this.mepAuthenticateFacade.isTrimbleAdmin$;
  }
}
