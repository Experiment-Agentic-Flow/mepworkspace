import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable()
export class AssembliesGuard implements CanActivate {
  constructor(private router: Router, private stateService: StateService) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.applicationSettings$.pipe(
      switchMap((companySettings) => {
        if (
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.selectedIndustries.some((x) => x === DiscriminatorIndustry.Electrical)
        ) {
          return of(true);
        }

        const redirectTo = next.data?.assembliesGuard?.redirectTo;
        return this.buildTree(redirectTo);
      })
    );
  }
}
