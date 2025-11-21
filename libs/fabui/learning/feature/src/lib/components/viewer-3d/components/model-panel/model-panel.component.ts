import { Component, signal, output, input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ModusWcButton
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './model-panel.component.html',
  styleUrls: ['./model-panel.component.scss'],
})
export class ModelPanelComponent {
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  
  // Current active tab
  activeTab = signal<'models' | 'assemblies' | 'workPackages'>('models');
  
  // Model visibility states (modelId -> visible)
  modelVisibility = signal<Map<string, boolean>>(new Map([
    ['duct-spool-example.trb', true] // Default model is visible
  ]));
  
  // Loading states for each model (modelId -> isLoading)
  modelLoading = signal<Map<string, boolean>>(new Map());
  
  // Output event when panel is closed
  closed = output<void>();
  
  // Output event when model visibility changes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean }>();

  /**
   * Toggle panel open/close
   */
  toggle(): void {
    this.isOpen.update(value => !value);
  }

  /**
   * Open the panel
   */
  open(): void {
    this.isOpen.set(true);
  }

  /**
   * Close the panel
   */
  close(): void {
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Switch to a specific tab
   */
  switchTab(tab: 'models' | 'assemblies' | 'workPackages'): void {
    this.activeTab.set(tab);
  }

  /**
   * Toggle model visibility
   */
  toggleModelVisibility(modelId: string): void {
    const currentVisibility = this.modelVisibility();
    const newVisibility = new Map(currentVisibility);
    const isVisible = newVisibility.get(modelId) ?? true;
    const newVisibilityState = !isVisible;
    newVisibility.set(modelId, newVisibilityState);
    this.modelVisibility.set(newVisibility);
    
    // Emit event to parent component to update viewer
    this.modelVisibilityChanged.emit({ modelId, visible: newVisibilityState });
    console.log(`🔄 Model "${modelId}" visibility toggled to: ${newVisibilityState}`);
  }

  /**
   * Check if a model is visible
   */
  isModelVisible(modelId: string): boolean {
    return this.modelVisibility().get(modelId) ?? true;
  }

  /**
   * Check if a model is currently loading/unloading
   */
  isModelLoading(modelId: string): boolean {
    return this.modelLoading().get(modelId) ?? false;
  }

  /**
   * Set loading state for a model (called by parent component)
   */
  setModelLoading(modelId: string, isLoading: boolean): void {
    this.modelLoading.update(map => {
      const newMap = new Map(map);
      newMap.set(modelId, isLoading);
      return newMap;
    });
  }
}

