import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { HideSystemsService } from '../hide-systems.service';

@Injectable({
  providedIn: 'root'
})
export class HideSystemsGuard implements CanActivate {
  constructor(private hideSystemsService: HideSystemsService, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(): Observable<boolean | UrlTree> {
    return this.hideSystemsService.checkHideSystems().pipe(
      switchMap(hideSystems => {
        return hideSystems ? this.buildTree('estimates') : of(true);
      })
    );
  }
}
