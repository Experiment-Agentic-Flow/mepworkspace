import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ContactsFeatureGuard implements CanActivate {
  constructor(private licenseFacade: LicenseFacade, private router: Router){}

  buildTree(): Observable<UrlTree> {
    const url = 'estimates';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.licenseFacade.featureContacts$.pipe(
      switchMap((hasFeature) => {
        return hasFeature ? of(true) : this.buildTree();
      })
    )
  }
  
}
