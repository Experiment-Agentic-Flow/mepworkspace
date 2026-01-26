import { Component, input, computed, signal, effect, ElementRef, ViewChild, AfterViewInit, OnDestroy, Renderer2, inject } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';
export type TooltipVariant = 'default' | 'toolbar';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-tooltip') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Tooltip Component
 * Replicates Modus 2.0 tooltip functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-tooltip text="Additional information">
 *   <button>Hover me</button>
 * </modus-wc-tooltip>
 * 
 * <!-- Toolbar variant (light gray background, dark text) -->
 * <modus-wc-tooltip text="Project Data" variant="toolbar">
 *   <button>Hover me</button>
 * </modus-wc-tooltip>
 * ```
 */
@Component({
  selector: 'modus-wc-tooltip',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet],
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.scss']
})
export class ModusWcTooltipComponent implements AfterViewInit, OnDestroy {
  private hostElementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Note: Do NOT add modus2-mode class binding for tooltip - it interferes with web component
  
  // Inputs matching Modus 2.0 API
  text = input<string>('');
  position = input<TooltipPosition>('top');
  variant = input<TooltipVariant>('default');
  disabled = input<boolean>(false);
  
  // Element references
  @ViewChild('tooltipTrigger', { static: false }) tooltipTrigger?: ElementRef<HTMLElement>;
  @ViewChild('tooltipContent', { static: false }) tooltipContent?: ElementRef<HTMLElement>;
  
  // State
  isVisible = signal(false);
  private listeners: (() => void)[] = [];
  private setupComplete = false;
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.hostElementRef.nativeElement;
      const contentValue = this.text();
      const positionValue = this.position();
      const disabledValue = this.disabled();
      
      // Use setTimeout to ensure web component has finished its componentDidLoad
      setTimeout(() => {
        // Modus 2.0 uses 'content' attribute, not 'text'
        el.setAttribute('content', contentValue);
        el.setAttribute('position', positionValue);
        
        if (disabledValue) {
          el.setAttribute('disabled', '');
        } else {
          el.removeAttribute('disabled');
        }
      }, 0);
    }
  });
  
  // Computed classes for styling
  tooltipClasses = computed(() => {
    const classes: string[] = ['modus-tooltip'];
    classes.push(`modus-tooltip--${this.position()}`);
    classes.push(`modus-tooltip--${this.variant()}`);
    if (this.isVisible()) {
      classes.push('modus-tooltip--visible');
    }
    return classes.join(' ');
  });
  
  constructor(private renderer: Renderer2) {
    // Watch for disabled changes and re-setup tooltip (only for Modusy mode)
    effect(() => {
      const disabled = this.disabled();
      // Only re-setup if we've already initialized and not in Modus 2.0 mode
      if (!this.isModus2Mode && (this.setupComplete || this.tooltipTrigger?.nativeElement)) {
        // Use setTimeout to avoid running during change detection
        setTimeout(() => {
          this.setupTooltip();
        }, 0);
      }
    });
  }
  
  ngAfterViewInit(): void {
    if (this.isModus2Mode) {
      // For Modus 2.0 mode, we need to manually re-initialize the web component's 
      // trigger detection after Angular has rendered the content.
      // The web component's componentDidLoad runs before Angular finishes content projection.
      setTimeout(() => {
        const el = this.hostElementRef.nativeElement;
        
        // Manually find and set the trigger element if the web component hasn't found it
        const triggerEl = el.querySelector(':scope > :first-child') || 
                         el.shadowRoot?.querySelector('div > slot');
        
        // Force the web component to reinitialize by toggling force-open
        // This causes it to re-query for the trigger element
        if (triggerEl && typeof el.componentDidLoad === 'function') {
          // Some Stencil components expose lifecycle methods
          try {
            el.componentOnReady?.().then(() => {
              // Component is ready, trigger a content update
              const content = this.text();
              if (content) {
                el.content = content;
              }
            });
          } catch {
            // Fallback: just set the content
            el.content = this.text();
          }
        }
      }, 100);
    } else {
      // Modusy mode - use our own tooltip logic
      setTimeout(() => {
        this.setupTooltip();
      }, 0);
    }
  }
  
  private setupTooltip(): void {
    // Clean up existing listeners
    this.listeners.forEach(remove => remove());
    this.listeners = [];
    
    if (this.disabled() || !this.text() || !this.tooltipTrigger?.nativeElement) {
      this.setupComplete = false;
      return;
    }
    
    const triggerElement = this.tooltipTrigger.nativeElement;
    // Find the first child element (the projected content)
    const childElement = triggerElement.firstElementChild as HTMLElement;
    
    // Use child element if available, otherwise use trigger element
    const targetElement = childElement || triggerElement;
    
    // Add mouseenter listener
    const enterListener = this.renderer.listen(
      targetElement,
      'mouseenter',
      () => this.showTooltip()
    );
    this.listeners.push(enterListener);
    
    // Add mouseleave listener
    const leaveListener = this.renderer.listen(
      targetElement,
      'mouseleave',
      () => this.hideTooltip()
    );
    this.listeners.push(leaveListener);
    
    // Add focus listener for accessibility (on child elements)
    const focusListener = this.renderer.listen(
      targetElement,
      'focusin',
      () => this.showTooltip()
    );
    this.listeners.push(focusListener);
    
    // Add blur listener for accessibility
    const blurListener = this.renderer.listen(
      targetElement,
      'focusout',
      () => this.hideTooltip()
    );
    this.listeners.push(blurListener);
    
    this.setupComplete = true;
  }
  
  ngOnDestroy(): void {
    // Clean up listeners
    this.listeners.forEach(remove => remove());
    this.listeners = [];
  }
  
  showTooltip(): void {
    if (this.disabled() || !this.text()) {
      return;
    }
    this.isVisible.set(true);
  }
  
  hideTooltip(): void {
    this.isVisible.set(false);
  }
  
  // Public method to manually show tooltip (useful for delayed tooltips)
  // This bypasses the disabled check to allow manual control
  manualShow(): void {
    if (this.text()) {
      this.isVisible.set(true);
    }
  }
  
  // Public method to manually hide tooltip
  manualHide(): void {
    this.isVisible.set(false);
  }
  
  // Get tooltip content classes
  getTooltipContentClasses(): string {
    const classes: string[] = ['modus-tooltip-content'];
    classes.push(`modus-tooltip-content--${this.position()}`);
    classes.push(`modus-tooltip-content--${this.variant()}`);
    return classes.join(' ');
  }
}
