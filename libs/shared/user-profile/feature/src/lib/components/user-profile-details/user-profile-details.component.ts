import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';
import { UserProfileAvatarComponent } from '../user-profile-avatar/user-profile-avatar.component';
import { featureScopeFactory } from '../../transloco.scope';

/**
 * Presentational component for displaying user profile information
 */
@Component({
  selector: 'mep-user-profile-details',
  standalone: true,
  imports: [CommonModule, TranslocoModule, UserProfileAvatarComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './user-profile-details.component.html',
  styleUrls: ['./user-profile-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfileDetailsComponent {
  readonly profile = input.required<UserProfile | null>();

  readonly manageTrimbleIdClick = output<void>();

  getNames(): [string, string] | null {
    const prof = this.profile();
    return prof ? [prof.firstName, prof.lastName] : null;
  }

  getFullName(): string {
    const prof = this.profile();
    return prof ? `${prof.firstName} ${prof.lastName}` : '';
  }

  handleManageTrimbleIdClick(): void {
    this.manageTrimbleIdClick.emit();
  }
}
