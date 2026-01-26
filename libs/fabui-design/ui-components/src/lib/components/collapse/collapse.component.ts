import { Component, input, output, signal, computed, effect, ElementRef, ViewChild, AfterViewInit, inject, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ModusWcIconComponent } from '../icon/icon.component';

export interface CollapseOptions {
  title: string;
  description?: string;
  icon?: string;
  iconAriaLabel?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

// Cache the Modus 2.0 detection result
let _isModus2Mode: boolean | null = null;

function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-collapse') !== undefined;
  }
  return _isModus2Mode;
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
  imports: [CommonModule, NgTemplateOutlet, ModusWcIconComponent],
  templateUrl: './collapse.component.html',
  styleUrls: ['./collapse.component.scss']
})
export class ModusWcCollapseComponent implements AfterViewInit, OnInit, OnDestroy {
  @ViewChild('contentRef', { static: false }) contentRef!: ElementRef<HTMLDivElement>;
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
  
  // Forward properties to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      
      // Forward simple attributes
      if (this.expanded()) {
        el.setAttribute('expanded', '');
      } else {
        el.removeAttribute('expanded');
      }
      
      if (this.bordered()) {
        el.setAttribute('bordered', '');
      } else {
        el.removeAttribute('bordered');
      }
      
      if (this.collapseId()) {
        el.setAttribute('collapse-id', this.collapseId());
      }
      
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
      
      // Forward options as property (object can't be attribute)
      const opts = this.options();
      if (opts) {
        el.options = opts;
      }
    }
  });
  
  // Event listener for Modus 2.0 web component expandedChange event
  private webComponentEventHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    const expanded = customEvent.detail?.expanded ?? false;
    
    // Update internal state
    this.internalExpanded.set(expanded);
    
    // Forward to Angular output
    this.expandedChange.emit(customEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      // Listen for native web component events
      this.elementRef.nativeElement.addEventListener('expandedChange', this.webComponentEventHandler);
    }
  }
  
  ngAfterViewInit(): void {
    // Set initial expanded state (only for Modusy mode)
    if (!this.isModus2Mode) {
      setTimeout(() => this.updateContentHeight(), 0);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('expandedChange', this.webComponentEventHandler);
    }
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
