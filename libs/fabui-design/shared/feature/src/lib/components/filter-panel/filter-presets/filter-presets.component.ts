import { Component, input, output, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent, ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';

export interface FilterPreset {
  id: string;
  name: string;
  filterState: Record<string, any>; // Generic filter state
}

/**
 * Filter Presets Component
 * Allows users to save and load filter combinations
 */
@Component({
  selector: 'fabui-filter-presets',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcSelectComponent, ModusWcIconComponent],
  template: `
    <div class="filter-presets">
      <div class="presets-controls">
        <modus-wc-select
          [options]="presetOptions()"
          [value]="selectedPresetId()"
          placeholder="Load preset..."
          size="sm"
          (valueChange)="onPresetSelected($event.detail?.value ?? $event.detail ?? '')">
        </modus-wc-select>
        
        <modus-wc-button
          variant="outlined"
          color="primary"
          size="sm"
          [disabled]="!canSave()"
          (buttonClick)="onSavePreset()">
          <modus-wc-icon name="save" decorative size="sm"></modus-wc-icon>
          Save
        </modus-wc-button>
        
        <modus-wc-button
          variant="text"
          color="secondary"
          size="sm"
          [disabled]="!selectedPresetId()"
          (buttonClick)="onDeletePreset()">
          <modus-wc-icon name="delete" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
      </div>
    </div>
  `,
  styles: [`
    .filter-presets {
      padding: 0.75rem 1rem;
      background-color: var(--modus-wc-color-base-100, #fff);
      border-bottom: 1px solid var(--modus-wc-color-base-300, #b7b9c3);
    }
    
    .presets-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    modus-wc-select {
      flex: 1;
      min-width: 150px;
    }
    
    modus-wc-button {
      flex-shrink: 0;
    }
  `]
})
export class FilterPresetsComponent {
  readonly currentFilterState = input.required<Record<string, any>>();
  readonly storageKey = input<string>('filter-presets');
  
  readonly presetLoaded = output<Record<string, any>>();
  readonly presetSaved = output<{ name: string; filterState: Record<string, any> }>();
  readonly presetDeleted = output<string>();
  
  readonly presets = signal<FilterPreset[]>([]);
  readonly selectedPresetId = signal<string>('');
  
  constructor() {
    // Load presets from localStorage on init
    effect(() => {
      const key = this.storageKey();
      this.loadPresetsFromStorage(key);
    });
  }
  
  readonly presetOptions = computed(() => {
    return this.presets().map(p => ({
      value: p.id,
      label: p.name
    }));
  });
  
  readonly canSave = computed(() => {
    const state = this.currentFilterState();
    // Can save if there are active filters (check common filter properties)
    const hasActiveFilters = 
      (Array.isArray(state.disciplines) && state.disciplines.length > 0) ||
      (Array.isArray(state.categories) && state.categories.length > 0) ||
      (Array.isArray(state.statuses) && state.statuses.length > 0) ||
      (Array.isArray(state.workPackages) && state.workPackages.length > 0) ||
      state.includeUnassignedWorkPackage === true ||
      (Array.isArray(state.assemblies) && state.assemblies.length > 0) ||
      state.includeUnassignedAssembly === true ||
      (Array.isArray(state.floors) && state.floors.length > 0) ||
      (Array.isArray(state.areas) && state.areas.length > 0) ||
      (Array.isArray(state.zones) && state.zones.length > 0) ||
      (Array.isArray(state.systems) && state.systems.length > 0) ||
      (Array.isArray(state.materials) && state.materials.length > 0) ||
      (Array.isArray(state.sizes) && state.sizes.length > 0) ||
      (Array.isArray(state.connectionTypes) && state.connectionTypes.length > 0) ||
      (Array.isArray(state.phases) && state.phases.length > 0) ||
      (Array.isArray(state.spools) && state.spools.length > 0) ||
      state.includeUnassignedSpool === true;
    
    return hasActiveFilters;
  });
  
  onPresetSelected(presetId: string): void {
    if (!presetId) {
      this.selectedPresetId.set('');
      return;
    }
    
    const preset = this.presets().find(p => p.id === presetId);
    if (preset) {
      this.selectedPresetId.set(presetId);
      this.presetLoaded.emit(preset.filterState);
    }
  }
  
  onSavePreset(): void {
    const state = this.currentFilterState();
    const name = prompt('Enter a name for this filter preset:');
    
    if (!name || !name.trim()) {
      return;
    }
    
    const preset: FilterPreset = {
      id: `preset-${Date.now()}`,
      name: name.trim(),
      filterState: { ...state }
    };
    
    const updatedPresets = [...this.presets(), preset];
    this.presets.set(updatedPresets);
    this.savePresetsToStorage();
    this.selectedPresetId.set(preset.id);
    this.presetSaved.emit({ name: preset.name, filterState: preset.filterState });
  }
  
  onDeletePreset(): void {
    const presetId = this.selectedPresetId();
    if (!presetId) return;
    
    if (confirm('Delete this preset?')) {
      const updatedPresets = this.presets().filter(p => p.id !== presetId);
      this.presets.set(updatedPresets);
      this.savePresetsToStorage();
      this.selectedPresetId.set('');
      this.presetDeleted.emit(presetId);
    }
  }
  
  private loadPresetsFromStorage(key: string): void {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const presets = JSON.parse(stored) as FilterPreset[];
        this.presets.set(presets);
      }
    } catch (error) {
      console.error('Failed to load presets from storage:', error);
    }
  }
  
  private savePresetsToStorage(): void {
    try {
      const key = this.storageKey();
      localStorage.setItem(key, JSON.stringify(this.presets()));
    } catch (error) {
      console.error('Failed to save presets to storage:', error);
    }
  }
}
