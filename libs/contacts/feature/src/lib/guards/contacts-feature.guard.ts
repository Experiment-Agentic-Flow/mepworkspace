import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class ContactsFeatureGuard implements CanActivate {
  constructor(private stateService: StateService, private router: Router){}

  buildTree(): Observable<UrlTree> {
    const url = 'estimates';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.stateService.featureContacts$.pipe(
      switchMap((hasFeature) => {
        return hasFeature ? of(true) : this.buildTree();
      })
    )
  }
  
}
