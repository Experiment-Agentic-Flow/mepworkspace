import { Component, Renderer2, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss', './app.component.css']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData= null;
  menuItems: any[]= null;
  showBusy$: Observable<boolean>

  constructor(
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>
    ) {

      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe((event: NavigationEnd) => {
        this.showVerticalMenu = false;
        this.isModal = false;
        AppComponent.modalPaths.forEach(path => {
          if (event.url.indexOf(path) !== -1) {
              this.isModal = true;
              return;
          }
        });
      });
  }

  ngOnInit() {

    this.showBusy$ = this.store.select(state => state.isBusy);

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuItems = [
      { text: 'Dashboard', link: '/dashboard', dataTest: 'drawings-link' },
      { text: 'Projects', link: '/dashboard', dataTest: 'systems-link' },
      { text: 'Estimates', link: '/estimates', dataTest: 'takeoff-link' },
      { text: 'Libraries', link: '/libraries', dataTest: 'ticksheet-link' },
      { text: 'Settings', link: '/dashboard', dataTest: 'summary-link' }
    ];

    this.menuData = [
      { text: 'Dashboard', link: '/dashboard', dataTest : 'dashboard-link' }
    ];
  }

  isModal = false;

  // This module's modal paths
  private static modalPaths = ["libraries/costs/create", "libraries/wbs/create", "estimates/create"];
}
