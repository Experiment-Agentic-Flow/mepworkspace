import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssemblyBuilderGuard  {
  constructor(private router: Router, private assembliesFacade: AssembliesFacade) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return of(true);
  }
}
