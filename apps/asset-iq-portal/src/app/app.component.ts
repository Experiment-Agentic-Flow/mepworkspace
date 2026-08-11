import { Component, DestroyRef, HostListener, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIQPortalRoutes } from '../settings/asset-iq-portal-routes';
import { UserCard } from './models/user-card.model';
import * as env from '../environments/environment';

interface SessionTokenClaims {
  sub: string;
  exp: number;
  picture?: string;
  email?: string | string[];
  name?: string;
}

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit {
  showLayout = false;
  selectedPath: string = undefined;
  expanded = false;
  isProfileMenuOpen = false;
  assetIqPortalRoutes = AssetIQPortalRoutes;
  navBarItems = { mainMenu: true, user: false };
  userCard: UserCard = new UserCard();
  copyrightCurrentYear = new Date().getFullYear();

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authenticateApi: AuthenticateApi
  ) {
    const navigationEnd$ = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(this.router.url)
    );

    combineLatest([navigationEnd$, this.authenticateApi.isAuthenticated$])
      .pipe(
        map(([_, isAuthenticated]) => {
          this.selectedPath = this.router.url.split('/')[1];
          const isLayoutElementsHidden = this.isLayoutElementsHidden(this.route);
          return isAuthenticated && !isLayoutElementsHidden;
        }),
        takeUntilDestroyed()
      )
      .subscribe((result) => {
        this.showLayout = result;
      });
  }

  ngOnInit(): void {
    this.authenticateApi.sessionToken$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sessionToken: SessionToken | null) => {
        if (sessionToken) {
          const claims = jwt_decode<SessionTokenClaims>(sessionToken.jwt);
          if (claims) {
            const email = Array.isArray(claims.email) ? claims.email[0] : claims.email;
            this.setUserCard(claims.picture, email, claims.name);
          }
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
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  onMyTrimbleClick() {
    window.open(env.environment.myProfileUrl, '_blank', 'noopener,noreferrer');
  }

  onSignOutClick() {
    this.authenticateApi.logout(AssetIQPortalRoutes.Transition);
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(targetElement: any) {
    const clickedInside = targetElement.closest('#custom-user-menu') || targetElement.closest('.custom-user-icon');

    if (!clickedInside) {
      this.isProfileMenuOpen = false;
    }
  }

  private setUserCard(picture: string | undefined, email: string | undefined, name: string | undefined) {
    this.userCard.name = name;
    this.userCard.email = email;
    this.userCard.avatarSrc = picture?.includes('default_profile') ? undefined : picture;
    this.userCard.initials = this.getInitials(name);
  }

  private getInitials(name: string | undefined): string {
    if (!name) {
      return '';
    }

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }

  private isLayoutElementsHidden(route: ActivatedRoute): boolean {
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}
