import { Component, signal, output, input, ViewChild, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcFloatingPanelComponent, PanelMode } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { ModelPanelContentComponent } from './model-panel-content/model-panel-content.component';

/**
 * ModelPanelComponent - Thin wrapper around FloatingPanel + ModelPanelContentComponent
 * Maintains backward compatibility while using the new FloatingPanel architecture
 * Supports both floating and docked modes
 */
@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcFloatingPanelComponent,
    ModelPanelContentComponent
  ],
  template: `
    <modus-wc-floating-panel
      [mode]="mode()"
      [position]="position()"
      [isOpen]="isOpen"
      [title]="'Project Data'"
      [headerActions]="headerActions()"
      [resizable]="true"
      [draggable]="mode() === 'floating'"
      [collapsible]="false"
      [minWidth]="280"
      [maxWidth]="800"
      [defaultWidth]="374"
      [floatingOffsetX]="16"
      [floatingOffsetY]="62"
      [panelId]="panelId()"
      (closed)="onPanelClosed()"
      (layoutChanged)="onLayoutChanged($event)"
      (resizeChanged)="onResizeChanged($event)">
      <fabui-model-panel-content
        #content
        (closeRequested)="onCloseRequested()"
        (modelVisibilityChanged)="modelVisibilityChanged.emit($event)"
        (projectSelected)="projectSelected.emit($event)" />
    </modus-wc-floating-panel>
  `,
  styles: []
})
export class ModelPanelComponent {
  @ViewChild(ModelPanelContentComponent) contentComponent?: ModelPanelContentComponent;
  
  // Inputs
  mode = input<PanelMode>('floating');
  position = input<PanelPosition>('left');
  panelId = input<string>('model-panel');
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  
  // Output events
  closed = output<void>();
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  projectSelected = output<any>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Header actions for FloatingPanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close()
      }
    ];
  });

  /**
   * Toggle panel open/close
   */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open the panel
   */
  open(): void {
    this.isOpen.set(true);
    // Initialize content when opening
    setTimeout(() => {
      this.contentComponent?.initialize();
    }, 0);
  }

  /**
   * Close the panel
   */
  close(): void {
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Handle panel closed event from FloatingPanel
   */
  onPanelClosed(): void {
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Handle close requested from content component
   */
  onCloseRequested(): void {
    this.close();
  }

  /**
   * Handle layout changed from FloatingPanel
   */
  onLayoutChanged(layout: PanelPosition): void {
    this.layoutChanged.emit(layout);
  }

  /**
   * Handle resize changed from FloatingPanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    this.resizeChanged.emit(event);
  }

  // Delegate methods to content component for backward compatibility
  get modelVisibility() {
    return this.contentComponent?.modelVisibility ?? signal(new Map());
  }

  setModelLoading(modelId: string, isLoading: boolean): void {
    this.contentComponent?.setModelLoading(modelId, isLoading);
  }

  openAssembliesTab(): void {
    this.open();
    setTimeout(() => {
      this.contentComponent?.openAssembliesTab();
    }, 0);
  }

  openAssembliesCreate(): void {
    this.open();
    setTimeout(() => {
      this.contentComponent?.openAssembliesCreate();
    }, 0);
  }

  // Expose content component properties for backward compatibility
  get selectedProject() {
    return this.contentComponent?.selectedProject ?? signal(null);
  }

  get tcFiles() {
    return this.contentComponent?.tcFiles ?? signal([]);
  }
}
