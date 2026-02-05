import { Component, ChangeDetectionStrategy, inject, OnInit, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { ProfileFacade } from 'profile-panel-data-access';
import { ProfileDisplayComponent } from '../../components/profile-display/profile-display.component';
import { environment } from 'apps/hcui/src/environments/environment';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { featureScopeFactory } from '../../transloco.scope';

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

  readonly isOpen = input.required<boolean>();
  readonly closeOnError = output<void>();

  readonly profile = this.profileFacade.profile;
  readonly loading = this.profileFacade.loading;
  readonly error = this.profileFacade.error;

  constructor() {
    effect(() => {
      if (this.isOpen() && this.error()) {
        const translatedError = this.translocoService.translate('profilePanel.profile.error');
        console.error(translatedError, this.error());
        this.toastService.error(translatedError);
        this.closeOnError.emit();
      }
    });
  }

  ngOnInit(): void {
    this.profileFacade.loadUserProfile();
  }

  handleManageTidClick(): void {
    window.open(environment.myTrimbleProfileUri, '_blank');
  }
}
