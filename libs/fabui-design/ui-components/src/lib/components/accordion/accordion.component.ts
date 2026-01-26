import { Component, input, output, ContentChildren, QueryList, AfterContentInit, AfterContentChecked, computed, ElementRef, inject, HostBinding, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ModusWcCollapseComponent } from '../collapse/collapse.component';

// Cache the Modus 2.0 detection result
let _isModus2Mode: boolean | null = null;

function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-accordion') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Accordion Component
 * Replicates Modus 2.0 accordion functionality
 * 
 * Usage:
 * ```html
 * <modus-wc-accordion>
 *   <modus-wc-collapse [options]="{ title: 'Item 1' }">
 *     <div>Content 1</div>
 *   </modus-wc-collapse>
 *   <modus-wc-collapse [options]="{ title: 'Item 2' }">
 *     <div>Content 2</div>
 *   </modus-wc-collapse>
 * </modus-wc-accordion>
 * ```
 */
@Component({
  selector: 'modus-wc-accordion',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet, ModusWcCollapseComponent],
  template: `
    <ng-template #contentTpl><ng-content></ng-content></ng-template>
    
    @if (isModus2Mode) {
      <!-- Modus 2.0 mode: pass content through to web component -->
      <ng-container *ngTemplateOutlet="contentTpl"></ng-container>
    } @else {
      <!-- Modusy mode: render our custom implementation -->
      <div [class]="accordionClasses()">
        <ng-container *ngTemplateOutlet="contentTpl"></ng-container>
      </div>
    }
  `,
  styleUrls: ['./accordion.component.scss']
})
export class ModusWcAccordionComponent implements AfterContentInit, AfterContentChecked, OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  // Modus 2.0 detection
  get isModus2Mode(): boolean {
    return checkModus2Mode();
  }
  
  @HostBinding('class.modus2-mode')
  get modus2ModeClass(): boolean {
    return this.isModus2Mode;
  }
  // Inputs matching Modus 2.0 API
  customClass = input<string>('');
  
  // Output matching Modus 2.0 API
  expandedChange = output<CustomEvent<{ expanded: boolean; index: number }>>();
  
  // Query all collapse children
  @ContentChildren(ModusWcCollapseComponent) collapseItems!: QueryList<ModusWcCollapseComponent>;
  
  private subscriptions: Array<{ unsubscribe: () => void }> = [];
  
  // Computed classes
  accordionClasses = computed(() => {
    const classes: string[] = ['modus-accordion'];
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    return classes.join(' ');
  });
  
  // Forward properties to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
    }
  });
  
  // Event listener for Modus 2.0 web component expandedChange event
  private webComponentEventHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    // Forward to Angular output
    this.expandedChange.emit(customEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      // Listen for native web component events
      this.elementRef.nativeElement.addEventListener('expandedChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('expandedChange', this.webComponentEventHandler);
    }
  }
  
  ngAfterContentInit(): void {
    this.setupCollapseSubscriptions();
    
    // Subscribe to changes in collapse items
    this.collapseItems.changes.subscribe(() => {
      this.setupCollapseSubscriptions();
    });
  }
  
  ngAfterContentChecked(): void {
    // Ensure subscriptions are set up if items changed
    if (this.collapseItems.length > 0 && this.subscriptions.length === 0) {
      this.setupCollapseSubscriptions();
    }
  }
  
  private setupCollapseSubscriptions(): void {
    // Clean up existing subscriptions
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.subscriptions = [];
    
    // Subscribe to collapse expandedChange events
    this.collapseItems.forEach((collapse, index) => {
      const subscription = collapse.expandedChange.subscribe((event: CustomEvent<{ expanded: boolean }>) => {
        // If this collapse expanded, close others (accordion behavior)
        if (event.detail.expanded) {
          this.collapseItems.forEach((otherCollapse, otherIndex) => {
            if (otherIndex !== index && otherCollapse.internalExpanded()) {
              // Close other collapses by setting their internal expanded state
              otherCollapse.internalExpanded.set(false);
            }
          });
        }
        
        // Emit accordion-level event
        const accordionEvent = new CustomEvent('expandedChange', {
          bubbles: true,
          cancelable: true,
          detail: {
            expanded: event.detail.expanded,
            index: index
          }
        });
        
        this.expandedChange.emit(accordionEvent);
      });
      
      this.subscriptions.push(subscription);
    });
  }
}
