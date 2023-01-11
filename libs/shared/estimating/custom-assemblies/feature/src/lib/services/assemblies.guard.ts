import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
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
        const regions =  this.stateService.regionsIndustriesConfig.regions;
        const industries =  this.stateService.regionsIndustriesConfig.industries;
        const allIndustries = [industries, companySettings.selectedIndustries];
        //checked if selectedIndustries contains the industries accepted by the application
        const industriesResult = allIndustries.reduce((a, b) => a.filter(c => b.includes(c)));

        if (regions.some((x) => x === companySettings.region) && industriesResult.length > 0) {
          return of(true);
        }

        const redirectTo = next.data?.assembliesGuard?.redirectTo;
        return this.buildTree(redirectTo);
      })
    );
  }
}
