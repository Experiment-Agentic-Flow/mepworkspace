import { Component, Renderer2, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData= null;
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

    this.showBusy$ = this.store.select(state => state.isBusy);

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuData = [
      { text: 'Drawings', link: '/drawings', dataTest : 'drawings-link' },
      { text: 'Systems', link: '/material', dataTest : 'systems-link'  },
      { text: 'Takeoff', link: '/takeoff' , dataTest : 'takeoff-link' },
      { text: 'Summary', link: '/summary', dataTest :  'summary-link'   },
      { text: 'Ticksheet', link: '/ticksheet' ,dataTest : 'ticksheet-link' },
      { text: 'Closeout', link: '/closeout' , dataTest : 'closeout-link' },
      { text: 'Picklist', link: '/picklist', dataTest : 'systems-link'},
      { text: 'UI Components', link: '/uicommon', dataTest : 'systems-link'},
    ];
  }

  onCurrentRouteChanged(route){
    this.hideMenu = route === '/takeoff'  ? true : false;
  }
}
