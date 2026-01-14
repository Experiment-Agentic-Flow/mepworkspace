import { Component, input, output, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentSize } from '../../interfaces/component-interfaces';

export interface Tab {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

/**
 * Custom Modus Tabs Component
 * Replicates Modus 2.0 tabs functionality with pure CSS and Angular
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
export class ModusWcTabsComponent {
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
