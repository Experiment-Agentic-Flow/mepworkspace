import { Component, Renderer2, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData= null;

  constructor(private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>) {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
       this.showVerticalMenu = false;
      });
  }

  ngOnInit() {
    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuData = [
      { text: 'Drawings', link: '/drawings', dataTest : 'drawings-link' },
      { text: 'Systems', link: '/material', dataTest : 'systems-link'},
      { text: 'Picklist', link: '/picklist', dataTest : 'systems-link'},
      { text: 'Takeoff', link: '/takeoff' , dataTest : 'takeoff-link'},
      { text: 'Ticksheet', link: '/ticksheet' ,dataTest : 'ticksheet-link'},
      { text: 'Closeout', link: '/closeout' , dataTest : 'closeout-link'},
      // { text: "Account", link: "/account"  } 
    ];
  }

  onCurrentRouteChanged(route){
    this.hideMenu = route === '/takeoff'  ? true : false;
  }
}
