import { Component, HostListener, OnInit, DestroyRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcAvatar,
  ModusWcCard,
  ModusWcIcon,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcNavbar,
  ModusWcSideNavigation,
  ModusWcTooltip,
} from '@trimble-oss/moduswebcomponents-angular';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    RouterModule,
    CommonModule,
    ModusWcAvatar,
    ModusWcCard,
    ModusWcIcon,
    ModusWcMenu,
    ModusWcMenuItem,
    ModusWcNavbar,
    ModusWcSideNavigation,
    ModusWcTooltip,
  ],
})
export class AppComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  title = 'Manufacturer Content Portal';
  showLayout: boolean = false;
  selectedPath: string = undefined;
  expanded: boolean = false;
  isProfileMenuOpen: boolean = false;
  BuildingMaterialsRoutes = {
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
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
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
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.showLayout = result;
      });
  }

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
      if (sessionToken) {
        const claims = jwt_decode<{ sub: string; exp: number }>(sessionToken.jwt) as any;
        this.setUserCard(claims.picture, sessionToken.email, sessionToken.name);
      }
    });
  }

  onSelectMenu(selectedPath: string): void {
    this.selectedPath = selectedPath;
    this.router.navigate(['/', selectedPath]);
  }

  mainMenuOpenChange(isOpen: CustomEvent<boolean>): void {
    this.expanded = isOpen.detail;
  }

  onExpandedChange(isExpanded: CustomEvent<boolean>): void {
    this.expanded = isExpanded.detail;
  }

  toggleProfileUserMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  onSignOutClick(): void {
    this.mepAuthenticateFacade.logout();
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(targetElement: HTMLElement): void {
    const clickedInside = targetElement.closest('.custom-user-menu') || targetElement.closest('.custom-user-icon');

    if (!clickedInside) {
      this.isProfileMenuOpen = false;
    }
  }

  private setUserCard(picture: string, email: string, name: string): void {
    this.userCard.name = name;
    this.userCard.email = email;
    this.userCard.avatarSrc = picture.includes('default_profile') ? undefined : picture;
    this.userCard.initials = name;
  }

  private isLayoutElementsHidden(route: ActivatedRoute): boolean {
    while (route.firstChild) route = route.firstChild;
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}
