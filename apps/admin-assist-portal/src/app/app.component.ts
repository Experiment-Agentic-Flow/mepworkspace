import { ChangeDetectorRef, Component, HostListener, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { combineLatest, delay, filter, map, startWith } from 'rxjs';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import jwt_decode from 'jwt-decode';
import { UserCard } from './models/shared/user-card.model';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { SpinnerFacade } from './+state/spinner/spinner.facade';
import { ToastMessageConfig } from './models/shared/toast-message-config.model';
import { ToastMessageFacade } from './+state/toast-message/toast-message.facade';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import * as env from '../environments/environment';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/model';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit {
  title = 'Admin Assist Portal';
  showSpinner: boolean = false;
  showLayout: boolean = false;
  selectedPath: string = undefined;
  expanded: boolean = false;
  isProfileMenuOpen: boolean = false;
  adminAssistPortalRoutes = AdminAssistPortalRoutes;
  navBarItems = { mainMenu: true, user: false };
  userCard: UserCard = new UserCard();
  copyrightCurrentYear = new Date().getFullYear();
  infoModal: InfoModal | undefined = undefined;
  toastMessageConfig: ToastMessageConfig = undefined;

  constructor(
    private router: Router,
    private cd: ChangeDetectorRef,
    private route: ActivatedRoute,
    private spinnerFacade: SpinnerFacade,
    private translocoService: TranslocoService,
    private sharedApiService: SharedApiService,
    private toastMessageFacade: ToastMessageFacade,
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
        })
      )
      .subscribe((result) => {
        this.showLayout = result;
        this.spinnerFacade.hideSpinner();
      });
  }

  ngOnInit(): void {
    this.spinnerFacade.showSpinner$.subscribe((showSpinner) => {
      this.showSpinner = showSpinner;
      this.cd.detectChanges();
    });

    this.toastMessageFacade.toastMessage$.subscribe((toastMessage) => {
      this.toastMessageConfig = toastMessage;
      this.cd.detectChanges();

      setTimeout(() => {
        this.toastMessageFacade.resetToastMessageConfig();
      }, this.toastMessageConfig?.delay);
    });

    this.sharedApiService.infoModal$.subscribe((infoModal) => {
      this.infoModal = infoModal;
      this.cd.detectChanges();
    });

    this.authenticateApi.sessionToken$.subscribe((sessionToken: SessionToken | null) => {
      if (sessionToken) {
        const claims = jwt_decode<{ sub: string; exp: number }>(sessionToken.jwt) as any;
        if (claims) {
          //when the token is refreshed the claims.email is an string instead of an array.
          const email = Array.isArray(claims.email) ? claims.email[0] : claims.email;
          this.setUserCard(claims.picture, email, claims.name);
        }
      }
    });
  }

  comingSoonWarning() {
    let infoModal = new InfoModal();
    infoModal = {
      ...infoModal,
      title: this.translocoService.translate('infoModal.title'),
      subtitle: this.translocoService.translate('infoModal.subtitle'),
      primaryBtnText: this.translocoService.translate('infoModal.confirmBtn'),
      secondaryBtnText: undefined,
      useEvents: false,
    } as InfoModal;

    this.sharedApiService.showModal(infoModal);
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
    window.open(env.environment.myProfileUrl, '_blank');
  }

  onSignOutClick() {
    this.authenticateApi.logout(AdminAssistPortalRoutes.Transition);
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
