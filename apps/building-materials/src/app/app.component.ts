import { Component, HostListener, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CommonModule } from '@angular/common';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [RouterModule, CommonModule],
})
export class AppComponent implements OnInit {
  title = 'Manufacturer Content Portal';
  showSpinner: boolean = false;
  showLayout: boolean = false;
  selectedPath: string = undefined;
  expanded: boolean = false;
  isProfileMenuOpen: boolean = false;
  AdminAssistPortalRoutes = {
    FileProcessing: 'file-processing',
  };
  userCard: { name: string; email: string; avatarSrc?: string; initials?: string } = {
    name: '',
    email: '',
  };

  navBarItems = { mainMenu: true, user: false };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
       this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed()).subscribe((sessionToken) => {
      if (sessionToken) {
        this.mepAuthenticateFacade.authenticatedLogin();
      }
    });
    const navigationEnd$ = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(this.router.url)
    );

    combineLatest([navigationEnd$, this.mepAuthenticateFacade.isAuthenticated$])
      .pipe(
        map(([_, isAuthenticated]) => {
          this.selectedPath = this.router.url.split('/')[1];

          const isLayoutElementsHidden = this.isLayoutElementsHidden(this.route);
          return isAuthenticated && !isLayoutElementsHidden;
        })
      )
      .subscribe((result) => {
        this.showLayout = result;
        console.log(this.showLayout);
      });
  }

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.subscribe((sessionToken) => {
      if (sessionToken) {
        const claims = jwt_decode<{ sub: string; exp: number }>(sessionToken.jwt) as any;
        this.setUserCard(claims.picture, claims.email[0], claims.name);
      }
    });
  }

  onSelectMenu(selectedPath: string) {
    this.selectedPath = selectedPath;
    this.router.navigate(['/', selectedPath]);
  }

  mainMenuOpenChange(isOpen: any) {
    this.expanded = isOpen.detail;
  }

  onExpandedChange(isExpanded: any) {
    this.expanded = isExpanded.detail;
  }

  toggleProfileUserMenu() {
    console.log('toggleProfileUserMenu');
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  onSignOutClick() {
    this.mepAuthenticateFacade.logout();
    localStorage.removeItem('isInternalUser');
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(targetElement: any) {
    const clickedInside = targetElement.closest('#custom-user-menu') || targetElement.closest('.custom-user-icon');

    if (!clickedInside) {
      this.isProfileMenuOpen = false;
    }
  }

  private setUserCard(picture: string, email: string, name: string) {
    this.userCard.name = name;
    this.userCard.email = email;
    this.userCard.avatarSrc = picture.includes('default_profile') ? undefined : picture;
    this.userCard.initials = name;
    console.log(this.userCard);
  }

  private isLayoutElementsHidden(route: ActivatedRoute): boolean {
    while (route.firstChild) route = route.firstChild;
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}
