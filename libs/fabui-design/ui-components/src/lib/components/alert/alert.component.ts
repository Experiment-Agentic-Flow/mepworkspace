import { Component, input, output, inject, ElementRef, effect, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '../icon/icon.component';

export type AlertType = 'info' | 'warning' | 'error' | 'success';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-alert') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Alert Component
 * Replicates Modus 2.0 alert functionality
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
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
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.scss']
})
export class ModusWcAlertComponent implements OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Add class to host when in Modus 2.0 mode for CSS targeting
  @HostBinding('class.modus2-mode') get modus2ModeClass() {
    return this.isModus2Mode;
  }
  
  // Inputs matching Modus 2.0 API (support both old and new naming)
  type = input<AlertType>('info'); // Modusy uses 'type'
  variant = input<AlertType | undefined>(undefined); // Modus 2.0 uses 'variant'
  message = input<string>(''); // Modusy uses 'message'
  alertTitle = input<string>(''); // Modus 2.0 uses 'alert-title'
  alertDescription = input<string>(''); // Modus 2.0 uses 'alert-description'
  dismissible = input<boolean>(false);
  
  // Output matching Modus 2.0 API
  dismissed = output<CustomEvent>();
  
  // Computed icon based on type
  icon = input<string | undefined>(undefined);
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      
      // Modus 2.0 uses 'variant' instead of 'type'
      const alertType = this.variant() || this.type();
      el.setAttribute('variant', alertType);
      
      // Modus 2.0 uses 'alert-title' instead of 'message'
      const title = this.alertTitle() || this.message();
      if (title) {
        el.setAttribute('alert-title', title);
      }
      
      // Modus 2.0 supports 'alert-description'
      if (this.alertDescription()) {
        el.setAttribute('alert-description', this.alertDescription());
      }
      
      if (this.dismissible()) {
        el.setAttribute('dismissible', '');
      } else {
        el.removeAttribute('dismissible');
      }
      
      // Always set icon to ensure it renders correctly in Modus 2.0
      // Use custom icon if provided, otherwise derive from type
      const iconName = this.icon() || this.getIconForModus2(alertType);
      el.setAttribute('icon', iconName);
    }
  });
  
  // Get correct icon name for Modus 2.0 web component
  private getIconForModus2(type: AlertType): string {
    switch (type) {
      case 'error':
        return 'alert';
      case 'warning':
        return 'warning';
      case 'success':
        return 'check_circle';
      case 'info':
      default:
        return 'info';
    }
  }
  
  // Event listener for Modus 2.0 web component
  private webComponentEventHandler = (event: Event) => {
    this.dismissed.emit(new CustomEvent('dismissed'));
  };
  
  ngOnInit(): void {
    // Listen for Modus 2.0 web component dismiss event
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.addEventListener('dismissClick', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    // Clean up event listener
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('dismissClick', this.webComponentEventHandler);
    }
  }
  
  getIcon(): string {
    if (this.icon()) return this.icon()!;
    
    // Use correct modus-icons ligature names
    switch (this.type()) {
      case 'error':
        return 'alert'; // modus-icons uses 'alert' not 'error'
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
