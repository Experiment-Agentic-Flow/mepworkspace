import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Injectable, Component } from '@angular/core';

@Injectable()
@Component({
  template: '',
  standalone: false
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
export class RedirectGuard  {
  public window = window;

  constructor() {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (route.params.externalUrl) {
      this.window.location.href = route.params.externalUrl;
    }
    return false;
  }
}
