import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';;
import { TermsOfServiceFacade } from '../+state/terms-of-service.facade';
import { StateService } from '../application-services/state.service';
@Injectable({
  providedIn: 'root'
})
export class TermsGuardService implements CanActivate {
  constructor(private cookieService: CookieService, private router: Router, private termsOfServiceFacade: TermsOfServiceFacade, private stateService: StateService) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate() {
    const eulaAccepted = this.cookieService.get('MEPEula') === 'yes' ? true : false;

    return combineLatest([this.stateService.validAuthentication$, this.termsOfServiceFacade.isTermsAccepted$, this.stateService.featureTerms$]).pipe(
      switchMap(([valid, isTermsAccepted, featureTerms]) => {
        if (featureTerms) {
          if (isTermsAccepted) {
            return of(true);
          }
          this.stateService.logout();
          return of(false);
        } else if (valid) {
          if (!eulaAccepted) {
            return this.buildTree('eula');
          }
          return of(eulaAccepted);
        } else {
          return this.buildTree('login');
        }
      })
    );
  }
}
