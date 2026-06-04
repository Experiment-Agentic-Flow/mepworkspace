import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this class is not to block the access to any route, but to
 * store the projectid passed in as an argument to the load url (when the app is called from the desktop app browser)
 */
export class AgentNameGuard  {
  public window = window;
  constructor() {}

  canActivate(_route: ActivatedRouteSnapshot): boolean {
    return true;
  }
}