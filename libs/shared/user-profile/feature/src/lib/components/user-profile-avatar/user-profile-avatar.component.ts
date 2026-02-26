import { Component, ChangeDetectionStrategy, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Presentational component for rendering user avatar with fallback
 */
@Component({
  selector: 'mep-user-profile-avatar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-profile-avatar.component.html',
  styleUrls: ['./user-profile-avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfileAvatarComponent {
  readonly imageUrl = input<string | null>(null);
  readonly userNames = input.required<[string, string] | null>();

  readonly imageLoadError = signal(false);

  readonly getUserInitials = computed(() => {
    const names = this.userNames();
    if (!names) {
      return '';
    }

    const [firstName, lastName] = names;
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }

    return firstName?.substring(0, 2).toUpperCase() ?? '';
  });

  onImageError(): void {
    this.imageLoadError.set(true);
  }
}
