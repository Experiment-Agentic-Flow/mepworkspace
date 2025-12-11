import { Component, HostListener, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import jwt_decode from 'jwt-decode';
import { UserCard } from './models/user-card.model';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  @ViewChild('nav', { read: ElementRef }) navRef?: ElementRef;

  title = 'Admin Assist Portal';
  showLayout: boolean = false;
  selectedPath: string = undefined;
  expanded: boolean = false;
  isProfileMenuOpen: boolean = false;
  adminAssistPortalRoutes = AdminAssistPortalRoutes;
  navBarItems = { mainMenu: true, user: false };
  userCard: UserCard = new UserCard();
  copyrightCurrentYear = new Date().getFullYear();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private stateService: LoginOrchestrationStateService
  ) {
    const navigationEnd$ = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      startWith(this.router.url)
    );

    combineLatest([navigationEnd$, this.stateService.isAuthenticated$])
      .pipe(map(([_, isAuthenticated]) => {
          this.selectedPath = this.router.url.split('/')[1];

          const isLayoutElementsHidden = this.isLayoutElementsHidden(this.route);
          return isAuthenticated && !isLayoutElementsHidden;
        })
      )
      .subscribe((result) => {
        this.showLayout = result;
        if(this.showLayout) {
          setTimeout(() => { this.addIdToNavbar(); }, 10000);
        }
      });
  }

  addIdToNavbar(): void {
    try {
      const navEl: any = this.navRef?.nativeElement;
      const startSlot = navEl?.querySelector('[slot="start"]');
      const hamburgerButton = startSlot?.querySelector('modus-wc-button, button');

      if (hamburgerButton) {
        hamburgerButton.id = 'hamburgerMenu';
        return;
      }
    } catch (e) {
      console.warn('Could not set navbar button id', e);
    }
  }

  ngOnInit(): void {
    this.stateService.sessionToken$.subscribe((sessionToken) => {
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
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  onMyTrimbleClick() {
    window.open(this.stateService.myProfileUrl, '_blank');
  }

  onSignOutClick() {
    this.stateService.logout(AdminAssistPortalRoutes.Transition);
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
  }

  private isLayoutElementsHidden(route: ActivatedRoute): boolean {
    while (route.firstChild) route = route.firstChild;
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}
