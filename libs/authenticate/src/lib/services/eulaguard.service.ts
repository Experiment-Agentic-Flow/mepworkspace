import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade } from '@hcworkspace/persist';
import { switchMap } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { Observable, of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class EulaGuardService implements CanActivate {

  constructor(private authFacade: AuthFacade, private cookieService: CookieService, private router: Router) { }

  buildTree() : Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    const eulaAccepted = this.cookieService.get('MEPEula') === 'yes' ? true : false;

    return this.authFacade.validAuthentication$.pipe(
      watch('authentication check', 60),
      switchMap( (valid) => {
        if (valid) {
          if(!eulaAccepted){
            this.router.navigate(['eula']);
          }
          return of(eulaAccepted);
        }
        else {
          return this.buildTree();
        }
      })
    )



  }
}
