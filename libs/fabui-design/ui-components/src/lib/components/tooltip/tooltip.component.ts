import { Component, input, computed, signal, effect, ElementRef, ViewChild, AfterViewInit, OnDestroy, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';
export type TooltipVariant = 'default' | 'toolbar';

/**
 * Custom Modus Tooltip Component
 * Replicates Modus 2.0 tooltip functionality with pure CSS and Angular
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
  imports: [CommonModule],
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.scss']
})
export class ModusWcTooltipComponent implements AfterViewInit, OnDestroy {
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
    // Watch for disabled changes and re-setup tooltip
    effect(() => {
      const disabled = this.disabled();
      // Only re-setup if we've already initialized
      if (this.setupComplete || this.tooltipTrigger?.nativeElement) {
        // Use setTimeout to avoid running during change detection
        setTimeout(() => {
          this.setupTooltip();
        }, 0);
      }
    });
  }
  
  ngAfterViewInit(): void {
    // Use setTimeout to ensure content projection is complete
    setTimeout(() => {
      this.setupTooltip();
    }, 0);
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
