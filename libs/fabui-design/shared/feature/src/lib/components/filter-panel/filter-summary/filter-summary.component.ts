import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActiveFilterChip } from '../filter-panel.models';

/**
 * Filter Summary Component
 * Displays a plain-language summary of active filters
 * Example: "Showing: Level 4 | Piping | Copper | 2" and larger"
 */
@Component({
  selector: 'fabui-filter-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (summaryText()) {
      <div class="filter-summary">
        <span class="summary-label">Showing:</span>
        <span class="summary-text">{{ summaryText() }}</span>
      </div>
    }
  `,
  styles: [`
    .filter-summary {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background-color: var(--modus-wc-color-base-200, #e0e1e9);
      border-bottom: 1px solid var(--modus-wc-color-base-300, #b7b9c3);
      font-size: 0.875rem;
      color: var(--modus-wc-color-base-content, #252a2e);
    }
    
    .summary-label {
      font-weight: 600;
      color: var(--modus-wc-color-base-content-secondary, #6a6e79);
    }
    
    .summary-text {
      color: var(--modus-wc-color-base-content, #252a2e);
    }
  `]
})
export class FilterSummaryComponent {
  readonly activeChips = input<ActiveFilterChip[]>([]);
  
  readonly summaryText = computed(() => {
    const chips = this.activeChips();
    if (chips.length === 0) {
      return '';
    }
    
    // Group chips by sectionId for better formatting
    const grouped: Record<string, string[]> = {};
    
    chips.forEach(chip => {
      if (!grouped[chip.sectionId]) {
        grouped[chip.sectionId] = [];
      }
      grouped[chip.sectionId].push(chip.displayLabel);
    });
    
    // Build summary text
    const parts: string[] = [];
    
    // Location filters (floor, area, zone)
    if (grouped['floor'] || grouped['area'] || grouped['zone']) {
      const locationParts: string[] = [];
      if (grouped['floor']) {
        locationParts.push(`Level ${grouped['floor'].join(', ')}`);
      }
      if (grouped['area']) {
        locationParts.push(`Area: ${grouped['area'].join(', ')}`);
      }
      if (grouped['zone']) {
        locationParts.push(`Zone: ${grouped['zone'].join(', ')}`);
      }
      if (locationParts.length > 0) {
        parts.push(locationParts.join(' | '));
      }
    }
    
    // Discipline
    if (grouped['discipline']) {
      parts.push(grouped['discipline'].join(', '));
    }
    
    // Category
    if (grouped['category']) {
      parts.push(grouped['category'].join(', '));
    }
    
    // System/Service
    if (grouped['system']) {
      parts.push(grouped['system'].join(', '));
    }
    
    // Material
    if (grouped['material']) {
      parts.push(grouped['material'].join(', '));
    }
    
    // Size
    if (grouped['size']) {
      const sizes = grouped['size'].map(s => s.replace('Size: ', ''));
      if (sizes.length === 1) {
        parts.push(`${sizes[0]}`);
      } else {
        parts.push(`${sizes[0]} and larger`);
      }
    }
    
    // Connection Type
    if (grouped['connectionType']) {
      parts.push(grouped['connectionType'].join(', '));
    }
    
    // Status
    if (grouped['status']) {
      parts.push(`Status: ${grouped['status'].join(', ')}`);
    }
    
    // Work Packages
    if (grouped['workPackage']) {
      parts.push(`WP: ${grouped['workPackage'].join(', ')}`);
    }
    
    // Assemblies
    if (grouped['assembly']) {
      parts.push(`Assembly: ${grouped['assembly'].join(', ')}`);
    }
    
    // Spool
    if (grouped['spool']) {
      parts.push(`Spool: ${grouped['spool'].join(', ')}`);
    }
    
    // Phase
    if (grouped['phase']) {
      parts.push(`Phase: ${grouped['phase'].join(', ')}`);
    }
    
    return parts.join(' | ');
  });
}
