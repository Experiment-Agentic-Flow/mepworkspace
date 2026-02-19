import {
  Component,
  ChangeDetectionStrategy,
  inject,
  OnInit,
  input,
  effect,
  DestroyRef,
  Signal,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import {
  ProfileFacade,
  MY_TRIMBLE_PROFILE_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
} from '@hcworkspace/shared/profile-panel/data-access';
import { ProfileDisplayComponent } from '../../components/profile-display/profile-display.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { featureScopeFactory } from '../../transloco.scope';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

interface LegalLink {
  labelKey: string;
  url: string;
  icon?: string;
}

/**
 * Container component for the profile panel
 * Manages feature flag logic, state, and user interactions
 */
@Component({
  selector: 'mep-profile-panel',
  standalone: true,
  imports: [CommonModule, ProfileDisplayComponent, TranslocoModule, TranslocoDirective],
  templateUrl: './profile-panel.component.html',
  styleUrls: ['./profile-panel.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePanelComponent implements OnInit {
  private readonly profileFacade = inject(ProfileFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly authenticationApi = inject(AuthenticateApi);
  private readonly myTrimbleProfileUrl = inject(MY_TRIMBLE_PROFILE_URL);
  private readonly mepDialogService = inject(MepDialogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly privacyNoticeUrl = inject(TRIMBLE_PRIVACY_NOTICE_URL);
  private readonly termsOfUseUrl = inject(TRIMBLE_TERMS_OF_USE_URL);
  private readonly caNoticeUrl = inject(TRIMBLE_CA_NOTICE_URL);
  private readonly privacyChoicesUrl = inject(TRIMBLE_PRIVACY_CHOICES_URL);

  readonly isOpen = input.required<boolean>();

  readonly profile = this.profileFacade.profile;
  readonly error = this.profileFacade.error;
  readonly canSignOut: Signal<boolean> = this.authenticationApi.hasIdToken;
  readonly currentYear = new Date().getFullYear();
  readonly isLegalExpanded = signal(false);

  readonly legalLinks: LegalLink[] = [
    {
      labelKey: 'legal.privacyNotice',
      url: this.privacyNoticeUrl,
    },
    {
      labelKey: 'legal.termsOfUse',
      url: this.termsOfUseUrl,
    },
    {
      labelKey: 'legal.caNotice',
      url: this.caNoticeUrl,
    },
    {
      labelKey: 'legal.privacyChoices',
      url: this.privacyChoicesUrl,
      icon: '/assets/shared/images/privacy_icon.svg',
    },
  ];

  constructor() {
    effect(() => {
      if (this.isOpen() && this.error()) {
        const translatedError = this.translocoService.translate('profilePanel.profile.error');

        this.toastService.error(translatedError);
      }
    });
  }

  ngOnInit(): void {
    this.profileFacade.loadUserProfile();
  }

  handleManageTidClick(): void {
    window.open(this.myTrimbleProfileUrl, '_blank');
  }

  toggleLegal(): void {
    this.isLegalExpanded.update((value) => !value);
  }

  openLegalLink(url: string): void {
    window.open(url, '_blank');
  }

  logout() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('profilePanel.signOut.signOut'),
      message: this.translocoService.translate('profilePanel.signOut.confirm'),
      primaryButtonText: this.translocoService.translate('profilePanel.signOut.signOut'),
      secondaryButtonText: this.translocoService.translate('cancel'),
    });

    this.mepDialogService
      .customDialog(dialogOptions)
      .afterClosed$.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (confirmed) {
          this.authenticationApi.logout();
        }
      });
  }
}
