import { Component, signal, output, input, CUSTOM_ELEMENTS_SCHEMA, HostListener, ElementRef } from '@angular/core';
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
  
  // Panel width for resizing
  panelWidth = signal<number>(374); // Default width in pixels
  
  // Resize state
  private isResizing = false;
  private startX = 0;
  private startWidth = 0;
  
  // Output event when panel is closed
  closed = output<void>();
  
  // Output event when model visibility changes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean }>();

  constructor(private elementRef: ElementRef) {}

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

  /**
   * Start resizing the panel
   */
  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this.startX = event.clientX;
    this.startWidth = this.panelWidth();
    
    // Add global listeners
    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
  }

  /**
   * Handle resize move
   */
  private onResizeMove = (event: MouseEvent): void => {
    if (!this.isResizing) return;
    
    const deltaX = event.clientX - this.startX; // Positive delta = wider panel (cursor moves right)
    const newWidth = Math.max(280, Math.min(800, this.startWidth + deltaX)); // Min 280px, Max 800px
    this.panelWidth.set(newWidth);
  };

  /**
   * Stop resizing
   */
  private onResizeEnd = (): void => {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  };
}

