import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MY_TRIMBLE_PROFILE_URL, UserProfileFacade } from '@hcworkspace/shared/user-profile/data-access';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LegalDetailsComponent } from '../../components/legal-details/legal-details.component';
import { UserProfileDetailsComponent } from '../../components/user-profile-details/user-profile-details.component';
import { UserProfileLinksComponent } from '../../components/user-profile-links/user-profile-links.component';
import { UserProfileFeatureConfigService } from '../../config/user-profile-feature.config';
import { featureScopeFactory } from '../../transloco.scope';
/**
 * Container component for the profile panel
 * Manages feature flag logic, state, and user interactions
 */
@Component({
  selector: 'mep-user-profile-panel',
  standalone: true,
  imports: [
    CommonModule,
    UserProfileDetailsComponent,
    UserProfileLinksComponent,
    LegalDetailsComponent,
    TranslocoModule,
    TranslocoDirective,
  ],
  templateUrl: './user-profile-panel.component.html',
  styleUrls: ['./user-profile-panel.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfilePanelComponent {
  private readonly profileFacade = inject(UserProfileFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly authenticationApi = inject(AuthenticateApi);
  private readonly myTrimbleProfileUrl = inject(MY_TRIMBLE_PROFILE_URL);
  private readonly mepDialogService = inject(MepDialogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly userProfileFeatureConfigService = inject(UserProfileFeatureConfigService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly router = inject(Router);

  readonly isOpen = input.required<boolean>();
  readonly profile = this.profileFacade.profile;
  readonly error = this.profileFacade.error;
  readonly canSignOut = this.userProfileFeatureConfigService.canSignOut;
  readonly showMCAATokenLink = this.userProfileFeatureConfigService.showMCAATokenLink;

  readonly currentYear = new Date().getFullYear();
  readonly region = this.applicationSettingsApi.region;
  readonly Discriminator = Discriminator;

  constructor() {
    effect(() => {
      if (this.isOpen() && this.error()) {
        const translatedError = this.translocoService.translate('userProfile.profile.error');

        this.toastService.error(translatedError);
      }
    });
  }

  handleManageTrimbleIdClick(): void {
    window.open(this.myTrimbleProfileUrl, '_blank');
  }

  logout() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('userProfile.signOut.signOut'),
      message: this.translocoService.translate('userProfile.signOut.confirm'),
      primaryButtonText: this.translocoService.translate('userProfile.signOut.signOut'),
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

  setMcaToken(): void {
    this.router.navigate(['/mcaaauthentication']);
  }
  regionSetting(): void {
    this.router.navigate(['/companysettings']);
  }
}
