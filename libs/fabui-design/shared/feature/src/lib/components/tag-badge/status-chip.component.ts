import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

type ChipStatus =
  | 'complete'
  | 'completed'
  | 'in-review'
  | 'review'
  | 'in-progress'
  | 'progress'
  | 'active'
  | 'not-started'
  | 'pending'
  | 'waiting'
  | 'on-hold'
  | 'hold'
  | 'paused'
  | 'cancelled'
  | 'error'
  | 'failed';

interface ChipConfig {
  bgColor: string;
  textColor: string;
  icon: string;
}

/**
 * Automatic status chip component
 * Displays status with icon and correct styling based on status type
 *
 * Usage:
 *   <fabui-status-chip status="complete" [count]="5"></fabui-status-chip>
 *   <fabui-status-chip status="in-progress" label="Working"></fabui-status-chip>
 */
@Component({
  selector: 'fabui-status-chip',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-chip.component.html',
  styleUrls: ['./status-chip.component.scss'],
})
export class StatusChipComponent {
  // Required: status type
  status = input.required<ChipStatus | string>();

  // Optional: count to display before label
  count = input<number>();

  // Optional: custom label (overrides default)
  label = input<string>();

  // Optional: custom icon (overrides default)
  icon = input<string>();

  private readonly statusConfigs: Record<string, ChipConfig> = {
    // Complete/Success states
    complete: { bgColor: '#1e8a44', textColor: '#ffffff', icon: 'check_circle' },
    completed: { bgColor: '#1e8a44', textColor: '#ffffff', icon: 'check_circle' },
    success: { bgColor: '#1e8a44', textColor: '#ffffff', icon: 'check_circle' },
    done: { bgColor: '#1e8a44', textColor: '#ffffff', icon: 'check_circle' },

    /** Released / staged for fabrication — distinct from Complete (green). */
    ready: { bgColor: '#0891b2', textColor: '#ffffff', icon: 'bolt' },
    'ready-for-fab': { bgColor: '#0891b2', textColor: '#ffffff', icon: 'bolt' },
    'released-to-shop': { bgColor: '#0063a3', textColor: '#ffffff', icon: 'factory' },
    released: { bgColor: '#0063a3', textColor: '#ffffff', icon: 'factory' },

    // Review states
    'in-review': { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },
    review: { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },
    'pending-review': { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },

    // In Progress states
    'in-progress': { bgColor: '#fbad26', textColor: '#171c1e', icon: 'autorenew' },
    progress: { bgColor: '#fbad26', textColor: '#171c1e', icon: 'autorenew' },
    active: { bgColor: '#fbad26', textColor: '#171c1e', icon: 'autorenew' },
    working: { bgColor: '#fbad26', textColor: '#171c1e', icon: 'autorenew' },

    // Not Started/Pending states
    'not-started': { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    pending: { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    waiting: { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    queued: { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },

    // On Hold states
    'on-hold': { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    hold: { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    paused: { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    blocked: { bgColor: '#fdecea', textColor: '#da212c', icon: 'block' },

    // Error/Cancelled states
    cancelled: { bgColor: '#fdecea', textColor: '#da212c', icon: 'cancel' },
    error: { bgColor: '#fdecea', textColor: '#da212c', icon: 'error' },
    failed: { bgColor: '#fdecea', textColor: '#da212c', icon: 'error' },
  };

  private readonly defaultConfig: ChipConfig = {
    bgColor: '#f1f1f6',
    textColor: '#6a6e79',
    icon: 'info',
  };

  config = computed<ChipConfig>(() => {
    const statusKey = this.status().toLowerCase().replace(/\s+/g, '-');
    const baseConfig = this.statusConfigs[statusKey] || this.defaultConfig;

    // Allow icon override
    if (this.icon()) {
      return { ...baseConfig, icon: this.icon()! };
    }

    return baseConfig;
  });

  displayLabel = computed(() => {
    const countVal = this.count();
    const labelVal = this.label();

    if (labelVal) {
      return countVal !== undefined ? `${countVal} ${labelVal}` : labelVal;
    }

    // Default label based on status
    const statusKey = this.status();
    const formattedStatus = this.formatStatus(statusKey);

    return countVal !== undefined ? `${countVal} ${formattedStatus}` : formattedStatus;
  });

  private formatStatus(status: string): string {
    // Convert kebab-case or camelCase to Title Case
    return status
      .replace(/-/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
      .trim();
  }
}
