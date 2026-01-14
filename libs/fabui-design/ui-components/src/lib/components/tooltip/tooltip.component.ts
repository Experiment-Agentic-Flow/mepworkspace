import { Component, input, computed, signal, ElementRef, ViewChild, AfterViewInit, OnDestroy, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

/**
 * Custom Modus Tooltip Component
 * Replicates Modus 2.0 tooltip functionality with pure CSS and Angular
 * 
 * Usage:
 * ```html
 * <modus-wc-tooltip text="Additional information">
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
  disabled = input<boolean>(false);
  
  // Element references
  @ViewChild('tooltipTrigger', { static: false }) tooltipTrigger?: ElementRef<HTMLElement>;
  @ViewChild('tooltipContent', { static: false }) tooltipContent?: ElementRef<HTMLElement>;
  
  // State
  isVisible = signal(false);
  private listeners: (() => void)[] = [];
  
  // Computed classes for styling
  tooltipClasses = computed(() => {
    const classes: string[] = ['modus-tooltip'];
    classes.push(`modus-tooltip--${this.position()}`);
    if (this.isVisible()) {
      classes.push('modus-tooltip--visible');
    }
    return classes.join(' ');
  });
  
  constructor(private renderer: Renderer2) {}
  
  ngAfterViewInit(): void {
    // Use setTimeout to ensure content projection is complete
    setTimeout(() => {
      this.setupTooltip();
    }, 0);
  }
  
  private setupTooltip(): void {
    if (this.disabled() || !this.text() || !this.tooltipTrigger?.nativeElement) {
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
  
  // Get tooltip content classes
  getTooltipContentClasses(): string {
    const classes: string[] = ['modus-tooltip-content'];
    classes.push(`modus-tooltip-content--${this.position()}`);
    return classes.join(' ');
  }
}
