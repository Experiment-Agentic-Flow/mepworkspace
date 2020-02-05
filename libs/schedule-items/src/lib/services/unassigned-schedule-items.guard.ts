import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap, filter, take } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
import { ScheduleItemsFacade } from '../+state/schedule-items/schedule-items.facade';

@Injectable({
  providedIn: 'root'
})

export class UnassignedScheduleItemsGuard implements CanActivate {

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private router: Router) {}

  buildTree() : Observable<UrlTree> {
    const url = 'estimate-setup/systems';
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  determineRoute() : Observable<boolean | UrlTree> {
    return this.scheduleItemsFacade.unassignedScheduleItems$.pipe(
      watch('determine route', 60),
      switchMap( (unassignedScheduleItems) => {
        // if there are unassigned schedule items, force user to /estimate-setup/systems
        return unassignedScheduleItems.length > 0 ? this.buildTree() : of(true);
      })
    )
  }

  waitForUnassignedScheduleItems() : Observable<boolean> {
    return this.scheduleItemsFacade.unassignedScheduleItemsLoaded$.pipe(
      watch('wait for unassigned schedule items', 60),
      filter(loaded => loaded),
      switchMap( () => of(true) )
    )
  }

  canActivate(): Observable<boolean | UrlTree>  {
    return this.scheduleItemsFacade.unassignedScheduleItemsLoaded$.pipe(
      watch('can activate: check unassigned schedule items loaded', 60),
      switchMap( (itemsLoaded) => {
        if ( itemsLoaded ) { return this.determineRoute(); }
        // Else: need to load
        this.scheduleItemsFacade.loadUnassignedScheduleItems();
        return this.waitForUnassignedScheduleItems().pipe(
          switchMap( () => this.determineRoute() )
        )
      })
    )
  }
}