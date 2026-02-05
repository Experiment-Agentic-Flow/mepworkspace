import { Component, ChangeDetectionStrategy, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Presentational component for rendering user avatar with fallback
 */
@Component({
  selector: 'mep-profile-avatar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile-avatar.component.html',
  styleUrls: ['./profile-avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileAvatarComponent {
  readonly imageUrl = input<string | null>(null);
  readonly userNames = input.required<[string, string] | null>();

  readonly imageLoadError = signal(false);

  readonly getUserInitials = computed(() => {
    const names = this.userNames();
    if (!names) {
      return '';
    }
    
    if (names.length == 2) {
      return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
    }

    return names[0].substring(0, 2).toUpperCase();
  });

  onImageError(): void {
    this.imageLoadError.set(true);
  }
}
