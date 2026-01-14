import { Component, input, output, ContentChildren, QueryList, AfterContentInit, AfterContentChecked, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcCollapseComponent } from '../collapse/collapse.component';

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
  imports: [CommonModule, ModusWcCollapseComponent],
  template: `
    <div [class]="accordionClasses()">
      <ng-content></ng-content>
    </div>
  `,
  styleUrls: ['./accordion.component.scss']
})
export class ModusWcAccordionComponent implements AfterContentInit, AfterContentChecked {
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
