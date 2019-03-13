import { Component, Renderer2, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, switchMapTo, mapTo, delay, tap, distinct, } from 'rxjs/operators';
import { NavigationEnd, Router, NavigationStart, NavigationCancel, NavigationError } from '@angular/router';
import { Observable, race, interval, merge, of } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData = null;
  showBusy$: Observable<boolean>

  constructor(
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>
  ) {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.showVerticalMenu = false;
      });
  }

  ngOnInit() {
    const routeStarted$ = this.router.events.pipe(
      filter(event => event instanceof NavigationStart),
      tap((val)=> console.log(`route started propagated ${val}`)),
    );
    const routeFinished$ = this.router.events.pipe(
      filter(event => (event instanceof NavigationEnd) || (event instanceof NavigationCancel) || (event instanceof NavigationError)),
      tap((val)=> console.log(`route finished propagated ${val}`)),
      mapTo(false)
    );

    // busy when navigation has started but does not complete within 250ms.
    this.showBusy$ = merge(routeStarted$.pipe(switchMapTo(race(of(true).pipe(delay(250)), routeFinished$))), routeFinished$).pipe(distinct());

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuData = [
      { text: 'Drawings', link: '/drawings', dataTest: 'drawings-link' },
      { text: 'Systems', link: '/picklist', dataTest: 'systems-link' },
      { text: 'Takeoff', link: '/takeoff', dataTest: 'takeoff-link' },
      { text: 'Ticksheet', link: '/ticksheet', dataTest: 'ticksheet-link' },
      { text: 'Summary', link: '/summary', dataTest: 'summary-link' },
      { text: 'Closeout', link: '/closeout', dataTest: 'closeout-link' },
    ];
  }

  onCurrentRouteChanged(route) {
    this.hideMenu = route === '/takeoff' ? true : false;
  }
}
