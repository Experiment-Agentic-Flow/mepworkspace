import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';
import { ProfileAvatarComponent } from '../profile-avatar/profile-avatar.component';
import { featureScopeFactory } from '../../transloco.scope';

/**
 * Presentational component for displaying user profile information
 */
@Component({
  selector: 'mep-profile-display',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ProfileAvatarComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './profile-display.component.html',
  styleUrls: ['./profile-display.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileDisplayComponent {
  readonly profile = input.required<UserProfile | null>();

  readonly manageTidClick = output<void>();

  getNames(): [string, string] | null {
    const prof = this.profile();
    return prof ? [prof.firstName, prof.lastName] : null;
  }

  getFullName(): string {
    const prof = this.profile();
    return prof ? `${prof.firstName} ${prof.lastName}` : '';
  }

  handleManageTidClick(): void {
    this.manageTidClick.emit();
  }
}
