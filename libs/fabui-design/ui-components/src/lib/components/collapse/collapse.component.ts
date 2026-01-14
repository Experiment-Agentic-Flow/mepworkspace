import { Component, input, output, signal, computed, effect, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CollapseOptions {
  title: string;
  description?: string;
  icon?: string;
  iconAriaLabel?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * Custom Modus Collapse Component
 * Replicates Modus 2.0 collapse functionality
 * 
 * Usage:
 * ```html
 * <modus-wc-collapse 
 *   [expanded]="true"
 *   [options]="{ title: 'My Title', description: 'Description', icon: 'help' }">
 *   <div>Collapsible content here</div>
 * </modus-wc-collapse>
 * ```
 */
@Component({
  selector: 'modus-wc-collapse',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './collapse.component.html',
  styleUrls: ['./collapse.component.scss']
})
export class ModusWcCollapseComponent implements AfterViewInit {
  @ViewChild('contentRef', { static: false }) contentRef!: ElementRef<HTMLDivElement>;
  
  // Inputs matching Modus 2.0 API
  expanded = input<boolean>(false);
  bordered = input<boolean>(false);
  collapseId = input<string>('');
  customClass = input<string>('');
  options = input<CollapseOptions | undefined>(undefined);
  
  // Internal expanded state
  readonly internalExpanded = signal<boolean>(false);
  
  // Output matching Modus 2.0 API
  expandedChange = output<CustomEvent<{ expanded: boolean }>>();
  
  // Computed classes
  collapseClasses = computed(() => {
    const classes: string[] = ['modus-collapse'];
    if (this.bordered()) {
      classes.push('modus-collapse--bordered');
    }
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    if (this.internalExpanded()) {
      classes.push('modus-collapse--expanded');
    }
    return classes.join(' ');
  });
  
  // Computed header classes
  headerClasses = computed(() => {
    const classes: string[] = ['modus-collapse-header'];
    const size = this.options()?.size || 'md';
    classes.push(`modus-collapse-header--${size}`);
    return classes.join(' ');
  });
  
  // Computed header ID for ARIA
  headerId = computed(() => {
    const id = this.collapseId() || `modus-collapse-header-${Math.random().toString(36).substr(2, 9)}`;
    return id;
  });
  
  // Computed content ID for ARIA
  contentId = computed(() => {
    const id = this.collapseId() ? `${this.collapseId()}-content` : `modus-collapse-content-${Math.random().toString(36).substr(2, 9)}`;
    return id;
  });
  
  constructor() {
    // Sync external expanded input with internal state
    effect(() => {
      this.internalExpanded.set(this.expanded());
    });
  }
  
  ngAfterViewInit(): void {
    // Set initial expanded state
    setTimeout(() => this.updateContentHeight(), 0);
  }
  
  // Toggle expanded state
  toggle(): void {
    this.internalExpanded.update(v => !v);
    setTimeout(() => this.updateContentHeight(), 0);
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('expandedChange', {
      bubbles: true,
      cancelable: true,
      detail: { expanded: this.internalExpanded() }
    });
    
    this.expandedChange.emit(customEvent);
  }
  
  // Update content height for animation
  updateContentHeight(): void {
    if (this.contentRef?.nativeElement) {
      const element = this.contentRef.nativeElement;
      if (this.internalExpanded()) {
        // Set to scrollHeight for smooth expansion
        element.style.maxHeight = `${element.scrollHeight}px`;
      } else {
        element.style.maxHeight = '0px';
      }
    }
  }
  
  // Get current expanded state
  isExpanded(): boolean {
    return this.internalExpanded();
  }
}
