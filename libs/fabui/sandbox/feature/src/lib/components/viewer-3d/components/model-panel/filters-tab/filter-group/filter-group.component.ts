/**
 * Filter Group Component
 * Reusable collapsible filter group for simple filter mode (e-commerce style)
 */

import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcCheckbox, ModusWcTextInput, ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { FilterGroup, FilterOption } from '../filter.models';

@Component({
  selector: 'fabui-filter-group',
  standalone: true,
  imports: [CommonModule, ModusWcCheckbox, ModusWcTextInput, ModusWcBadge],
  template: `
    <div class="filter-group">
      <!-- Group Header -->
      <div class="filter-group-header" (click)="toggleExpanded()">
        <div class="header-left">
          <i class="modus-icons expand-icon">
            {{ expanded() ? 'expand_less' : 'expand_more' }}
          </i>
          @if (group().config.icon) {
            <i class="modus-icons group-icon">{{ group().config.icon }}</i>
          }
          <span class="group-label">{{ group().config.label }}</span>
        </div>
        <div class="header-right">
          @if (selectedCount() > 0) {
            <modus-wc-badge color="primary" size="small">
              {{ selectedCount() }}
            </modus-wc-badge>
          }
        </div>
      </div>
      
      <!-- Group Content (collapsible) -->
      @if (expanded()) {
        <div class="filter-group-content">
          <!-- Search within group -->
          @if (group().config.searchable && group().options.length > 5) {
            <div class="group-search">
              <modus-wc-text-input
                size="sm"
                placeholder="Search..."
                [value]="searchTerm()"
                (valueChange)="onSearchChange($event)">
              </modus-wc-text-input>
            </div>
          }
          
          <!-- Filter Options -->
          <div class="filter-options">
            @for (option of filteredOptions(); track option.value) {
              <div class="filter-option" [class.disabled]="option.disabled">
                <label class="option-label">
                  <modus-wc-checkbox
                    [checked]="option.selected"
                    [disabled]="option.disabled || false"
                    (checkboxClick)="onOptionToggle(option.value)">
                  </modus-wc-checkbox>
                  <span class="option-text">{{ option.label }}</span>
                  <span class="option-count">({{ option.count }})</span>
                </label>
              </div>
            } @empty {
              <div class="empty-state">
                <span class="empty-text">No options found</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .filter-group {
      border-bottom: 1px solid #e0e1e9;
    }
    
    .filter-group-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      cursor: pointer;
      user-select: none;
      transition: background-color 0.2s;
    }
    
    .filter-group-header:hover {
      background-color: #f3f4f6;
    }
    
    .header-left {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .expand-icon {
      font-size: 1.25rem;
      color: #6a6e79;
      transition: transform 0.2s;
    }
    
    .group-icon {
      font-size: 1.125rem;
      color: #6a6e79;
    }
    
    .group-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #252a2e;
    }
    
    .header-right {
      display: flex;
      align-items: center;
    }
    
    .filter-group-content {
      padding: 0 1rem 0.75rem 1rem;
    }
    
    .group-search {
      margin-bottom: 0.5rem;
    }
    
    .filter-options {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-height: 300px;
      overflow-y: auto;
    }
    
    .filter-option {
      display: flex;
      align-items: center;
    }
    
    .filter-option.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .option-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 0.5rem;
      cursor: pointer;
      border-radius: 0.25rem;
      transition: background-color 0.2s;
      width: 100%;
    }
    
    .option-label:hover:not(.disabled) {
      background-color: #f3f4f6;
    }
    
    .option-text {
      font-size: 0.875rem;
      color: #252a2e;
      flex: 1;
    }
    
    .option-count {
      font-size: 0.75rem;
      color: #6a6e79;
      margin-left: auto;
    }
    
    .empty-state {
      padding: 1rem;
      text-align: center;
    }
    
    .empty-text {
      font-size: 0.875rem;
      color: #6a6e79;
      font-style: italic;
    }
    
    /* Scrollbar styling */
    .filter-options::-webkit-scrollbar {
      width: 6px;
    }
    
    .filter-options::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }
    
    .filter-options::-webkit-scrollbar-thumb {
      background: #c1c6d1;
      border-radius: 3px;
    }
    
    .filter-options::-webkit-scrollbar-thumb:hover {
      background: #90939e;
    }
  `]
})
export class FilterGroupComponent {
  // Inputs
  readonly group = input.required<FilterGroup>();
  
  // Outputs
  readonly selectionChanged = output<string[]>();
  
  // Local state
  expanded = signal(false);
  searchTerm = signal('');
  
  // Computed: Selected count
  selectedCount = computed(() => {
    return this.group().options.filter(opt => opt.selected).length;
  });
  
  // Computed: Filtered options based on search
  filteredOptions = computed(() => {
    const search = this.searchTerm().toLowerCase();
    if (!search) {
      return this.group().options;
    }
    
    return this.group().options.filter(option =>
      option.label.toLowerCase().includes(search) ||
      option.value.toLowerCase().includes(search)
    );
  });
  
  /**
   * Toggle expanded/collapsed state
   */
  toggleExpanded(): void {
    this.expanded.update(val => !val);
  }
  
  /**
   * Handle search input change
   */
  onSearchChange(event: any): void {
    const value = typeof event === 'string' ? event : 
                  (event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event);
    this.searchTerm.set(value);
  }
  
  /**
   * Handle option toggle
   */
  onOptionToggle(optionValue: string): void {
    const options = this.group().options;
    const option = options.find(opt => opt.value === optionValue);
    
    if (!option || option.disabled) return;
    
    // Update selection
    option.selected = !option.selected;
    
    // Emit selected values
    const selectedValues = options
      .filter(opt => opt.selected)
      .map(opt => opt.value);
    
    console.log(`🔍 [FILTER-GROUP] Filter "${this.group().config.id}" changed:`, selectedValues);
    this.selectionChanged.emit(selectedValues);
  }
}
