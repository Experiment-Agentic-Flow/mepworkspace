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
    return this.assembliesFacade.isCreatorInitialized$.pipe(
      switchMap((isCreatorInitialized) => {
        if (isCreatorInitialized) {
          return of(true);
        }

        const redirectTo = route.data?.assemblyBuilderGuard?.redirectTo;
        return this.buildTree(redirectTo);
      })
    );
  }

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
