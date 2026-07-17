import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { StatusBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
import {
  extractModusValue,
  formatFilterCountAriaLabel,
  formatFilterCountDisplay,
} from '@hcworkspace/fabui-design/shared/util';

type ConflictStatus = 'synced' | 'conflict' | 'corsa-only' | 'pending-sync';

interface ExternalRole {
  system: 'trimble_connect' | 'projectsight';
  role: string;
  isEquivalent: boolean;
  expectedRole?: string;
  lastSynced?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  licenseType: string;
  status: 'active' | 'pending' | 'inactive';
  lastActive: string;
  externalRoles?: ExternalRole[];
  conflictStatus: ConflictStatus;
}

interface SyncStatus {
  system: 'trimble_connect' | 'projectsight';
  isConnected: boolean;
  projectName?: string;
  projectId?: string;
  usersSynced: number;
  conflictCount: number;
  lastSyncedAt?: string;
  autoSyncEnabled: boolean;
}

@Component({
  selector: 'fabui-users-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './users-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersSectionComponent {
  readonly formatFilterCountDisplay = formatFilterCountDisplay;
  readonly formatFilterCountAriaLabel = formatFilterCountAriaLabel;

  // Inputs from parent
  readonly users = input.required<User[]>();
  readonly syncStatuses = input.required<SyncStatus[]>();
  readonly usersCount = input.required<number>();
  readonly conflictCount = input.required<number>();
  readonly userFilterMode = input.required<'all' | 'conflicts' | 'synced' | 'corsa-only'>();
  readonly userSearchQuery = input.required<string>();
  readonly showConflictModal = input<boolean>(false);
  readonly selectedUserForResolution = input<User | null>(null);

  // Outputs to parent
  readonly inviteUser = output<void>();
  readonly resolveAllConflicts = output<string>();
  readonly syncNow = output<'trimble_connect' | 'projectsight'>();
  readonly filterModeChange = output<'all' | 'conflicts' | 'synced' | 'corsa-only'>();
  readonly searchQueryChange = output<string>();
  readonly openConflictResolution = output<User>();
  readonly editUser = output<User>();
  readonly deactivateUser = output<User>();
  readonly resolveConflict = output<{ user: User; resolution: string }>();
  readonly closeConflictModal = output<void>();

  // Computed filtered users
  readonly filteredUsers = computed(() => {
    let users = this.users();
    const query = this.userSearchQuery().toLowerCase();
    const filterMode = this.userFilterMode();

    // Apply search filter
    if (query) {
      users = users.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.role.toLowerCase().includes(query)
      );
    }

    // Apply conflict filter
    if (filterMode !== 'all') {
      users = users.filter((user) => {
        switch (filterMode) {
          case 'conflicts':
            return user.conflictStatus === 'conflict';
          case 'synced':
            return user.conflictStatus === 'synced';
          case 'corsa-only':
            return user.conflictStatus === 'corsa-only';
          default:
            return true;
        }
      });
    }

    return users;
  });

  // Helper methods
  getSystemDisplayName(system: 'trimble_connect' | 'projectsight'): string {
    return system === 'trimble_connect' ? 'Trimble Connect' : 'ProjectSight';
  }

  getConflictStatusColor(status: ConflictStatus): string {
    switch (status) {
      case 'synced':
        return 'success';
      case 'conflict':
        return 'danger';
      case 'corsa-only':
        return 'tertiary';
      case 'pending-sync':
        return 'warning';
      default:
        return 'tertiary';
    }
  }

  getConflictStatusLabel(status: ConflictStatus): string {
    switch (status) {
      case 'synced':
        return 'Synced';
      case 'conflict':
        return 'Conflict';
      case 'corsa-only':
        return 'Corsa Only';
      case 'pending-sync':
        return 'Pending Sync';
      default:
        return 'Unknown';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  formatSyncTime(dateString: string | undefined): string {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Event handlers
  onSearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.searchQueryChange.emit(value);
  }

  onFilterModeChange(mode: 'all' | 'conflicts' | 'synced' | 'corsa-only'): void {
    this.filterModeChange.emit(mode);
  }

  onResolveConflict(user: User, resolution: string): void {
    this.resolveConflict.emit({ user, resolution });
  }
}
