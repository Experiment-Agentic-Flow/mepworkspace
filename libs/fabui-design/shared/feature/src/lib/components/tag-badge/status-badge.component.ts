import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

type StatusType = 'connected' | 'disconnected' | 'active' | 'inactive' | 'pending' | 'error' | 'warning' | 'success';

/**
 * Automatic status badge component
 * Displays connection/status with correct styling
 * 
 * Usage:
 *   <fabui-status-badge status="connected"></fabui-status-badge>
 *   <fabui-status-badge status="disconnected"></fabui-status-badge>
 *   <fabui-status-badge [isConnected]="true"></fabui-status-badge>
 */
@Component({
  selector: 'fabui-status-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-badge [color]="badgeColor()" size="md">{{ label() }}</modus-wc-badge>
  `,
  styles: [`:host { display: inline-flex; }`]
})
export class StatusBadgeComponent {
  // Option 1: Use status string
  status = input<StatusType>();
  
  // Option 2: Use boolean for connected/disconnected
  isConnected = input<boolean>();
  
  // Custom label override
  customLabel = input<string>();

  badgeColor = computed<'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary'>(() => {
    // If isConnected is provided, use it
    if (this.isConnected() !== undefined) {
      return this.isConnected() ? 'success' : 'tertiary';
    }
    
    // Otherwise use status string
    switch (this.status()) {
      case 'connected':
      case 'active':
      case 'success':
        return 'success';
      case 'pending':
        return 'secondary';
      case 'warning':
        return 'warning';
      case 'error':
        return 'danger';
      case 'disconnected':
      case 'inactive':
      default:
        return 'tertiary';
    }
  });

  label = computed(() => {
    if (this.customLabel()) {
      return this.customLabel();
    }
    
    // If isConnected is provided, use it
    if (this.isConnected() !== undefined) {
      return this.isConnected() ? 'Connected' : 'Not Connected';
    }
    
    // Otherwise use status string
    switch (this.status()) {
      case 'connected':
        return 'Connected';
      case 'disconnected':
        return 'Not Connected';
      case 'active':
        return 'Active';
      case 'inactive':
        return 'Inactive';
      case 'pending':
        return 'Pending';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Warning';
      case 'success':
        return 'Success';
      default:
        return this.status() || 'Unknown';
    }
  });
}

