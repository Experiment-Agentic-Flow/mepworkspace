import { ActivatedRouteSnapshot, RouterStateSnapshot, CanActivate } from "@angular/router";
import { Injectable, Component } from "@angular/core";

@Injectable()
@Component({
  template: '',
  standalone: false
})
export class RedirectGuard implements CanActivate {

  constructor() {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
      if(route.params.externalUrl)
      {
        window.location.href = route.params.externalUrl;
      }
      return false;
  }
}