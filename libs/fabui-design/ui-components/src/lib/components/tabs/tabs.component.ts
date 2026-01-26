import { Component, input, output, computed, signal, effect, inject, ElementRef, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentSize } from '../../interfaces/component-interfaces';

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-tabs') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Tabs Component
 * Replicates Modus 2.0 tabs functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-tabs
 *   [activeTabIndex]="0"
 *   [tabs]="tabs"
 *   size="small"
 *   (tabChange)="onTabChange($event)">
 * </modus-wc-tabs>
 * ```
 */
@Component({
  selector: 'modus-wc-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss']
})
export class ModusWcTabsComponent implements OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Inputs matching Modus 2.0 API
  tabs = input<Tab[]>([]);
  activeTabIndex = input<number>(0);
  size = input<ComponentSize | 'small' | 'medium' | 'large'>('md');
  customClass = input<string>('');
  label = input<string>('');
  
  // Internal state
  private _activeIndex = signal<number>(0);
  
  // Output matching Modus 2.0 API
  tabChange = output<CustomEvent<{ previousTab: number; newTab: number }>>();
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      // Tabs is an array, set as property
      el.tabs = this.tabs();
      el.setAttribute('active-tab-index', this._activeIndex().toString());
      el.setAttribute('size', this.normalizedSize());
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
      if (this.label()) {
        el.setAttribute('label', this.label());
      }
    }
  });
  
  // Event listener for Modus 2.0 web component
  private webComponentEventHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    const previousTab = customEvent.detail?.previousTab ?? this._activeIndex();
    const newTab = customEvent.detail?.newTab ?? 0;
    
    this._activeIndex.set(newTab);
    
    // Forward to Angular output
    const outputEvent = new CustomEvent('tabChange', {
      bubbles: true,
      cancelable: true,
      detail: { previousTab, newTab }
    }) as CustomEvent<{ previousTab: number; newTab: number }>;
    this.tabChange.emit(outputEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.addEventListener('tabChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('tabChange', this.webComponentEventHandler);
    }
  }
  
  // Computed size (normalize 'small'/'medium'/'large' to 'sm'/'md'/'lg')
  normalizedSize = computed(() => {
    const sizeValue = this.size();
    if (sizeValue === 'small') return 'sm';
    if (sizeValue === 'medium') return 'md';
    if (sizeValue === 'large') return 'lg';
    return sizeValue;
  });
  
  // Computed classes for styling
  tabsClasses = computed(() => {
    const classes: string[] = ['modus-tabs'];
    classes.push(`modus-tabs--${this.normalizedSize()}`);
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    return classes.join(' ');
  });
  
  constructor() {
    // Sync activeTabIndex input to internal state
    effect(() => {
      const index = this.activeTabIndex();
      if (index >= 0 && index < this.tabs().length) {
        this._activeIndex.set(index);
      }
    });
  }
  
  // Get current active index
  currentActiveIndex = computed(() => this._activeIndex());
  
  // Handle tab click
  onTabClick(index: number, tab: Tab, event: MouseEvent): void {
    if (tab.disabled) {
      event.preventDefault();
      return;
    }
    
    const previousIndex = this._activeIndex();
    if (index !== previousIndex) {
      this._activeIndex.set(index);
      
      // Emit CustomEvent matching Modus 2.0 API
      const customEvent = new CustomEvent('tabChange', {
        bubbles: true,
        cancelable: true,
        detail: {
          previousTab: previousIndex,
          newTab: index
        }
      }) as CustomEvent<{ previousTab: number; newTab: number }>;
      
      this.tabChange.emit(customEvent);
    }
  }
  
  // Check if tab is active
  isTabActive(index: number): boolean {
    return this._activeIndex() === index;
  }
  
  // Get tab classes
  getTabClasses(index: number, tab: Tab): string {
    const classes: string[] = ['modus-tab'];
    if (this.isTabActive(index)) {
      classes.push('modus-tab--active');
    }
    if (tab.disabled) {
      classes.push('modus-tab--disabled');
    }
    return classes.join(' ');
  }
}
