import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

type ChipStatus = 
  | 'complete' | 'completed' 
  | 'in-review' | 'review' 
  | 'in-progress' | 'progress' | 'active'
  | 'not-started' | 'pending' | 'waiting'
  | 'on-hold' | 'hold' | 'paused'
  | 'cancelled' | 'error' | 'failed';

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
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="status-chip" [style.background-color]="config().bgColor" [style.color]="config().textColor">
      <i class="modus-icons">{{ config().icon }}</i>
      {{ displayLabel() }}
    </span>
  `,
  styles: [`
    :host {
      display: inline-flex;
    }
    
    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem 0.625rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1.33;
      white-space: nowrap;
      
      .modus-icons {
        font-family: 'modus-icons' !important;
        font-size: 0.875rem;
        line-height: 1;
        font-feature-settings: 'liga';
        -webkit-font-smoothing: antialiased;
      }
    }
  `]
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
    'complete': { bgColor: '#e8f5eb', textColor: '#1e8a44', icon: 'check_circle' },
    'completed': { bgColor: '#e8f5eb', textColor: '#1e8a44', icon: 'check_circle' },
    'success': { bgColor: '#e8f5eb', textColor: '#1e8a44', icon: 'check_circle' },
    'done': { bgColor: '#e8f5eb', textColor: '#1e8a44', icon: 'check_circle' },
    
    // Review states
    'in-review': { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },
    'review': { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },
    'pending-review': { bgColor: '#fff4e5', textColor: '#e87722', icon: 'rate_review' },
    
    // In Progress states
    'in-progress': { bgColor: '#e5f2fa', textColor: '#0063a3', icon: 'autorenew' },
    'progress': { bgColor: '#e5f2fa', textColor: '#0063a3', icon: 'autorenew' },
    'active': { bgColor: '#e5f2fa', textColor: '#0063a3', icon: 'autorenew' },
    'working': { bgColor: '#e5f2fa', textColor: '#0063a3', icon: 'autorenew' },
    
    // Not Started/Pending states
    'not-started': { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    'pending': { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    'waiting': { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    'queued': { bgColor: '#f1f1f6', textColor: '#6a6e79', icon: 'schedule' },
    
    // On Hold states
    'on-hold': { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    'hold': { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    'paused': { bgColor: '#fdecea', textColor: '#da212c', icon: 'pause_circle' },
    'blocked': { bgColor: '#fdecea', textColor: '#da212c', icon: 'block' },
    
    // Error/Cancelled states
    'cancelled': { bgColor: '#fdecea', textColor: '#da212c', icon: 'cancel' },
    'error': { bgColor: '#fdecea', textColor: '#da212c', icon: 'error' },
    'failed': { bgColor: '#fdecea', textColor: '#da212c', icon: 'error' },
  };

  private readonly defaultConfig: ChipConfig = {
    bgColor: '#f1f1f6',
    textColor: '#6a6e79',
    icon: 'info'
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
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
      .trim();
  }
}

