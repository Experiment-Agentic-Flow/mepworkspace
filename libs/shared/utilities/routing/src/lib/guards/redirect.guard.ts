import { ActivatedRouteSnapshot, RouterStateSnapshot, CanActivate } from '@angular/router';
import { Injectable, Component } from '@angular/core';

@Injectable()
@Component({
  template: '',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
export class RedirectGuard implements CanActivate {
  public window = window;

  constructor() {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (route.params.externalUrl) {
      this.window.location.href = route.params.externalUrl;
    }
    return false;
  }
}
