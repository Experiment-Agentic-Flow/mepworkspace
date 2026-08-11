import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  HostListener,
  inject,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { validateDevExtremeLicense } from 'devextreme-validator';
import jwt_decode from 'jwt-decode';
import { combineLatest, filter, map, startWith } from 'rxjs';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule],
})
export class AppComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);

  showLayout: boolean = false;
  isProfileMenuOpen: boolean = false;
  userCard: { name: string; email: string; avatarSrc?: string; initials?: string; avatarAlt: string } = {
    name: '',
    email: '',
    avatarAlt: '',
  };

  navBarItems = { mainMenu: false, user: false };

  constructor() {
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
          const isLayoutElementsHidden = this.isLayoutElementsHidden();
          return isAuthenticated && !isLayoutElementsHidden;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        this.showLayout = result;
      });
  }

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
      if (sessionToken) {
        const claims = jwt_decode<{
          sub: string;
          exp: number;
          picture?: string;
          email?: string[];
          name?: string;
        }>(sessionToken.jwt);
        this.setUserCard(claims.picture, claims.email?.[0], claims.name);
      }
    });
  }

  toggleProfileUserMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  onSignOutClick(): void {
    this.mepAuthenticateFacade.logout();
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(targetElement: HTMLElement): void {
    if (!this.isProfileMenuOpen) return;

    const clickedInside = targetElement.closest('.custom-user-menu') || targetElement.closest('.custom-user-icon');

    if (!clickedInside) {
      this.isProfileMenuOpen = false;
    }
  }

  private setUserCard(picture?: string, email?: string, name?: string): void {
    this.userCard.name = name ?? '';
    this.userCard.email = email ?? '';
    this.userCard.avatarSrc = picture?.includes('default_profile') ? undefined : picture;
    this.userCard.initials = name ?? '';
    this.userCard.avatarAlt = name ?? '';
  }

  private isLayoutElementsHidden(): boolean {
    let route = this.route;
    while (route.firstChild) route = route.firstChild;
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}
