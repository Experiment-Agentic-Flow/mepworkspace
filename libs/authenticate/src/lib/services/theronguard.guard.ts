import { AuthFacade } from './../+ngstate/auth.facade';
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
// this guard prevents users who do not have theron role from accessing the items editor.  you must be a trimble admin to 
// manage the New User's database

export class TheronGuard implements CanActivate {

  constructor(private authService: AuthFacade) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {

      let isAdmin = false;
      this.authService.isTrimbleAdmin$.subscribe( data => {
        isAdmin = data;
      })

    return isAdmin;
  }
}
