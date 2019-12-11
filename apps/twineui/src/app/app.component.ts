import { Component, Renderer2, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, takeWhile, withLatestFrom } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Key } from 'wijmo/wijmo';
import { CredentialService, AuthFacade } from '@hcworkspace/persist';
import { environment } from '../environments/environment';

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
  showBusy$: Observable<boolean>;

  isMenuExpanded = true;
  menuWidths = ['256px', '52px'];
  menuWidth = this.menuWidths[0];

  alive = true;

  userName: string;
  userEmail: string;

  clickMenuExpandCollapse() {
    //toggle menu width
    this.isMenuExpanded = !this.isMenuExpanded;

    if (this.isMenuExpanded)
      this.menuWidth = this.menuWidths[0];
    else
      this.menuWidth = this.menuWidths[1];
  }

  constructor(
    private authFacade: AuthFacade,
    private readonly credentialsService: CredentialService,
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
    // TODO: Remove when done
    console.log("ngOnInit", environment, this.credentialsService.logoutUrl)

    this.authFacade.sessionToken$.pipe(
      takeWhile(() => this.alive),
      filter(token => token !== null)
    ).subscribe(  (x) => {

        this.userName = x.name;
        this.userEmail = x.email;

        //register logged in user's name and email with gainsight
        if (window['aptrinsic']) {
          window['aptrinsic']('identify',
          {
            id: this.userEmail,  // Required for logged in app users
            email: this.userEmail,
            signupDate: 1516234662215,  //UTC in milliseconds
          },
          {
            id: 'Trimble - TWINE',  //Required
            name: 'Trimble - TWINE',
          });
        }
      }
    );

    this.showBusy$ = this.store.select(state => state.isBusy);

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuItems = [
      //{ text: 'Dashboard', link: '/dashboard', icon: 'projects', selected: false },
      //{ text: 'Projects', link: '/dashboard', icon: 'projects', selected: false },
      //{ text: 'Estimates', link: '/estimates', icon: 'projects', selected: false },
      { text: 'Cost Libraries', link: '/libraries', icon: 'monetization_on', selected: true },
      //{ text: 'Settings', link: '/dashboard', icon: 'projects', selected: false },
    ];

    this.menuData = [
      { text: 'Dashboard', link: '/dashboard', dataTest : 'dashboard-link' }
    ];
  }

  ngOnDestroy() {
    this.alive = false;
  }

  clickMenu(menuText) {
    let match = this.menuItems.firstOrDefault(mi => mi.text == menuText);

    if (match) {
      //de-select all
      this.menuItems.forEach(mi => mi.selected = false);

      //select this one
      match.selected = true;
    }
  }

  onKeyExpandCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.clickMenuExpandCollapse();
    }
  }

  onKeyMenu(event: KeyboardEvent, menuText: string, menuLink: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.clickMenu(menuText);
      this.router.navigate([menuLink]);
    }
  }

  isModal = false;

  // This module's modal paths
  private static modalPaths = ["libraries/costs/create", "libraries/wbs/create"];

  signOut() {
    this.router.navigate(['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]);
  }
}
