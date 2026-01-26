import { Injectable, signal, computed } from '@angular/core';
import { PanelPosition } from '@hcworkspace/fabui-design/shared/feature';

/**
 * Panel Coordination Service
 * 
 * Manages coordination between multiple docked panels to ensure proper layout.
 * The BOM panel has priority - when docked at bottom, other panels adapt to remaining space.
 */
@Injectable({ providedIn: 'root' })
export class PanelCoordinationService {
  // Track BOM state (priority panel)
  bomState = signal<{ 
    isOpen: boolean; 
    position: PanelPosition; 
    height: number;
  }>({
    isOpen: false, 
    position: 'right', 
    height: 0
  });
  
  /**
   * Computed available height for secondary panels (like Model Panel)
   * When BOM is docked at bottom, returns calc(100% - BOM height)
   * Otherwise returns 100%
   */
  availableHeight = computed(() => {
    const bom = this.bomState();
    if (bom.isOpen && bom.position === 'bottom' && bom.height > 0) {
      return `calc(100% - ${bom.height}px)`;
    }
    return '100%';
  });

  /**
   * Update BOM panel state
   */
  updateBomState(updates: Partial<{ isOpen: boolean; position: PanelPosition; height: number }>): void {
    this.bomState.update(current => ({
      ...current,
      ...updates
    }));
  }
}
