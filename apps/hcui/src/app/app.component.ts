import { Component, Renderer2, OnInit, HostListener } from '@angular/core';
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
  showTopNav = false;
  showVerticalMenu = false;
  clickedInside = false;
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
      filter(event => event instanceof NavigationStart)
    );
    const routeFinished$ = this.router.events.pipe(
      filter(event => (event instanceof NavigationEnd) || (event instanceof NavigationCancel) || (event instanceof NavigationError)),
      mapTo(false)
    );

    // start race for route to finish before 250ms, if it does not then busy will emit true. Route finished event will always cause an emission of false.
    const routeBusy$ = merge(race(of(true).pipe(delay(250)), routeFinished$), routeFinished$).pipe(distinct());
    this.showBusy$ = routeStarted$.pipe(switchMapTo(routeBusy$));

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuData = [
      { text: 'Drawings', link: '/drawings', dataTest : 'drawings-link' },
      { text: 'Systems', link: '/picklist', dataTest : 'systems-link'},
      { text: 'Takeoff', link: '/takeoff' , dataTest : 'takeoff-link' },
      { text: 'Summary', link: '/summary', dataTest :  'summary-link'   },
      { text: 'Closeout', link: '/closeout' , dataTest : 'closeout-link' }
    ];
  }

  onCurrentRouteChanged(route) {
    this.hideMenu = !(route === '/takeoff' || route === '/ticksheet');
    this.showTopNav = (route === '/drawings' || route === '/picklist' || route === '/summary' || route === '/closeout');
  }

  @HostListener("document:click", ["$event"])
    click(event){
      if(!this.clickedInside){
        this.showVerticalMenu = false;
      }
      this.clickedInside = false;
    }
}
