import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { AuthFacade } from '@hcworkspace/persist';
import { switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';;
import { TermsOfServiceFacade } from '../+state/terms-of-service.facade';
@Injectable({
  providedIn: 'root'
})
export class TermsGuardService implements CanActivate {
  constructor(private authFacade: AuthFacade, private cookieService: CookieService, private router: Router, private termsOfServiceFacade: TermsOfServiceFacade) {}

  buildTree(): Observable<UrlTree> {
    const url = 'login';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate() {
    const eulaAccepted = this.cookieService.get('MEPEula') === 'yes' ? true : false;

    return combineLatest([this.authFacade.validAuthentication$, this.termsOfServiceFacade.isTermsAccepted$]).pipe(
      switchMap(([valid, isTermsAccepted]) => {
        if (isTermsAccepted) {
          return of(true);
        } else if (valid) {
          if (!eulaAccepted) {
            this.router.navigate(['eula']);
          }
          return of(eulaAccepted);
        } else {
          return this.buildTree();
        }
      })
    );
  }
}
