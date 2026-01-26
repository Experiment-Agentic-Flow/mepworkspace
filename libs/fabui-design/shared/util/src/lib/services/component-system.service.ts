import { Injectable, signal, computed } from '@angular/core';

export type ComponentSystem = 'modusy' | 'modus2';

/**
 * Service to manage the UI component system toggle between Modusy (custom Angular wrappers)
 * and Modus 2.0 (official Trimble web components).
 * 
 * This allows testing and comparison of both component systems at runtime.
 * 
 * Usage:
 * - Default: 'modusy' (custom Angular wrappers from @hcworkspace/fabui-design/ui-components)
 * - Toggle: 'modus2' (official @trimble-oss/moduswebcomponents-angular package)
 */
@Injectable({ providedIn: 'root' })
export class ComponentSystemService {
  private readonly STORAGE_KEY = 'fabui-design-component-system';
  
  // Signal for reactive state management
  private readonly _componentSystem = signal<ComponentSystem>(this.loadFromStorage());
  
  // Public readonly signal
  readonly componentSystem = this._componentSystem.asReadonly();
  
  // Computed helpers
  readonly useModus2 = computed(() => this._componentSystem() === 'modus2');
  readonly useModusy = computed(() => this._componentSystem() === 'modusy');
  
  constructor() {
    // Initialize from storage on service creation
    const stored = this.loadFromStorage();
    this._componentSystem.set(stored);
  }
  
  /**
   * Load component system preference from localStorage
   */
  private loadFromStorage(): ComponentSystem {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored === 'modus2' || stored === 'modusy') {
        return stored;
      }
    } catch {
      // localStorage not available (SSR, private mode, etc.)
    }
    return 'modus2'; // Default to Modus 2.0 components
  }
  
  /**
   * Save component system preference to localStorage
   */
  private saveToStorage(system: ComponentSystem): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, system);
    } catch {
      // localStorage not available
    }
  }
  
  /**
   * Set the component system to use
   * @param system - 'modusy' for custom Angular wrappers, 'modus2' for official Trimble components
   */
  setComponentSystem(system: ComponentSystem): void {
    const previous = this._componentSystem();
    this._componentSystem.set(system);
    this.saveToStorage(system);
    
    // Log the change for debugging
    console.log(
      `%c[ComponentSystem] %cPreference changed: %c${previous}%c → %c${system}`,
      'color: #0063a3; font-weight: bold',
      'color: inherit',
      'color: #6c757d; text-decoration: line-through',
      'color: inherit',
      system === 'modus2' ? 'color: #1e8e3e; font-weight: bold' : 'color: #0063a3; font-weight: bold'
    );
    console.log(
      `%c[ComponentSystem] %cThis is a feature flag. Components can check this preference via ComponentSystemService.`,
      'color: #0063a3; font-weight: bold',
      'color: #6c757d; font-style: italic'
    );
  }
  
  /**
   * Toggle between Modusy and Modus 2.0 component systems
   * @returns The new component system after toggle
   */
  toggleComponentSystem(): ComponentSystem {
    const current = this._componentSystem();
    const newSystem: ComponentSystem = current === 'modusy' ? 'modus2' : 'modusy';
    this.setComponentSystem(newSystem);
    return newSystem;
  }
  
  /**
   * Get the current component system (synchronous)
   */
  getComponentSystem(): ComponentSystem {
    return this._componentSystem();
  }
  
  /**
   * Check if using Modus 2.0 (official Trimble web components)
   */
  isModus2(): boolean {
    return this._componentSystem() === 'modus2';
  }
  
  /**
   * Check if using Modusy (custom Angular wrappers)
   */
  isModusy(): boolean {
    return this._componentSystem() === 'modusy';
  }
  
  /**
   * Get display name for current component system
   */
  getDisplayName(): string {
    return this._componentSystem() === 'modus2' 
      ? 'Modus 2.0 (Official Trimble)' 
      : 'Modusy (Custom Angular)';
  }
}
