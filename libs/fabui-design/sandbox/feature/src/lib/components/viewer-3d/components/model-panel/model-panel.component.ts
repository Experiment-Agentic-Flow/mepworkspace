import { Component, signal, output, input, ViewChild, computed, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, FloatingToolbarItem, PanelMode } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { ModelPanelContentComponent } from './model-panel-content/model-panel-content.component';

/**
 * ModelPanelComponent - Thin wrapper around SidePanel + ModelPanelContentComponent
 * Maintains backward compatibility while using the new SidePanel architecture
 * Supports both floating and docked modes
 * Includes an attached floating toolbar that slides with the panel
 */
@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModelPanelContentComponent
  ],
  template: `
    <!-- Sliding unit containing panel + toolbar -->
    <div class="sliding-unit" 
         [class.panel-open]="isOpen()"
         [class.animations-enabled]="animationsEnabled()"
         [style.transform]="slideTransform()">
      <!-- Side Panel -->
      <div class="panel-area" [style.width.px]="panelWidth()">
        @if (isOpen()) {
          <modus-wc-side-panel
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
            [floatingOffsetX]="0"
            [floatingOffsetY]="0"
            [panelId]="panelId()"
            (closed)="onPanelClosed()"
            (layoutChanged)="onLayoutChanged($event)"
            (resizeChanged)="onResizeChanged($event)">
            <fabui-model-panel-content
              #content
              (closeRequested)="onCloseRequested()"
              (modelVisibilityChanged)="modelVisibilityChanged.emit($event)"
              (projectSelected)="projectSelected.emit($event)" />
          </modus-wc-side-panel>
        }
      </div>

      <!-- Floating Toolbar - attached to panel's right edge -->
      <modus-wc-floating-toolbar
        class="attached-toolbar"
        [items]="toolbarItems()"
        position="custom"
        orientation="vertical"
        [compact]="true"
        [showLabels]="false"
        [draggable]="false"
        [customX]="0"
        [customY]="null"
        (itemClick)="onToolbarItemClick($event)">
      </modus-wc-floating-toolbar>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      position: absolute;
      top: 0;
      left: 8px;
      height: 100%;
      z-index: 1000;
      pointer-events: none;
      /* Don't clip - allow content to overflow */
      overflow: visible;
      /* Only take up the space needed, not full width */
      width: fit-content;
    }

    .sliding-unit {
      display: flex;
      align-items: center;
      height: 100%;
      /* Transform controlled by slideTransform() computed signal */
      /* No transition by default - prevents animation on page load */
      pointer-events: none;
      position: relative;
      z-index: 1000;
    }
    
    .sliding-unit.animations-enabled {
      /* Enable transition only after initial render */
      transition: transform 0.3s ease-out;
    }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
    }

    .attached-toolbar {
      position: relative !important;
      top: auto !important;
      left: auto !important;
      transform: none !important;
      flex-shrink: 0;
      z-index: 1001;
      margin-left: 8px;
      pointer-events: auto;
    }

    :host ::ng-deep modus-wc-side-panel {
      position: relative !important;
      height: 100%;
    }

    :host ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
    }
  `]
})
export class ModelPanelComponent implements AfterViewInit {
  @ViewChild(ModelPanelContentComponent) contentComponent?: ModelPanelContentComponent;
  
  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);
  
  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    // Use requestAnimationFrame to ensure DOM has painted first
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
  }
  
  // Inputs
  mode = input<PanelMode>('floating');
  position = input<PanelPosition>('left');
  panelId = input<string>('model-panel');
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  
  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(374);
  
  // Computed transform based on panel state and width
  // When closed: offset by panel width + gap (8px) so toolbar stays at 8px from edge
  slideTransform = computed(() => {
    if (this.isOpen()) {
      return 'translateX(0)';
    }
    // Account for the 8px margin between panel and toolbar
    return `translateX(-${this.panelWidth() + 8}px)`;
  });
  
  // Output events
  opened = output<void>(); // Emitted when panel opens
  closed = output<void>(); // Emitted when panel closes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  projectSelected = output<any>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Toolbar items - only Project Data button (BOM moved to top-right toolbar)
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'master-data',
      icon: 'master_data',
      label: 'Project Data',
      tooltip: 'Project Data',
      active: this.isOpen()
    }
  ]);

  // Header actions for SidePanel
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
    this.opened.emit();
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
   * Handle panel closed event from SidePanel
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
   * Handle layout changed from SidePanel
   */
  onLayoutChanged(layout: PanelPosition): void {
    this.layoutChanged.emit(layout);
  }

  /**
   * Handle resize changed from SidePanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }

  /**
   * Handle toolbar item click
   */
  onToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'master-data') {
      this.toggle();
    }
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
