import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AlertType = 'info' | 'warning' | 'error' | 'success';

/**
 * Custom Modus Alert Component
 * Replicates Modus 2.0 alert functionality
 * 
 * Usage:
 * ```html
 * <modus-wc-alert type="info" message="Information message"></modus-wc-alert>
 * <modus-wc-alert type="error" [message]="errorMessage()" [dismissible]="true" (dismissed)="onDismiss()"></modus-wc-alert>
 * ```
 */
@Component({
  selector: 'modus-wc-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss']
})
export class ModusWcAlertComponent {
  // Inputs matching Modus 2.0 API
  type = input<AlertType>('info');
  message = input<string>('');
  dismissible = input<boolean>(false);
  
  // Output matching Modus 2.0 API
  dismissed = output<CustomEvent>();
  
  // Computed icon based on type
  icon = input<string | undefined>(undefined);
  
  getIcon(): string {
    if (this.icon()) return this.icon()!;
    
    switch (this.type()) {
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'success':
        return 'check_circle';
      case 'info':
      default:
        return 'info';
    }
  }
  
  onDismiss(): void {
    this.dismissed.emit(new CustomEvent('dismissed'));
  }
}
