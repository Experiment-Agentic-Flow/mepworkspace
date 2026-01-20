import { Component, signal, output, input, ViewChild, computed, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, PanelMode } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { FilterPanelContentComponent } from './filter-panel-content/filter-panel-content.component';

/**
 * FilterPanelComponent - Side panel for filters with checkboxes
 * Similar to ModelPanelComponent but for project filters
 * Supports docked mode on the left side
 * Includes an attached floating toolbar that slides with the panel
 */
@Component({
  selector: 'fabui-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    FilterPanelContentComponent
  ],
  template: `
    <!-- Sliding unit containing panel + toolbar -->
    <div class="sliding-unit" 
         [class.panel-open]="isOpen()"
         [class.animations-enabled]="animationsEnabled() || isClosing()"
         [class.closing]="isClosing()"
         [style.transform]="slideTransform()">
      <!-- Side Panel -->
      <div class="panel-area" [style.width.px]="panelWidth()">
        @if (shouldShowPanel()) {
          <modus-wc-side-panel
            [mode]="mode()"
            [position]="position()"
            [isOpen]="isOpen"
            [title]="'Filters'"
            [headerActions]="headerActions()"
            [resizable]="true"
            [draggable]="mode() === 'floating'"
            [collapsible]="false"
            [minWidth]="280"
            [maxWidth]="600"
            [defaultWidth]="374"
            [floatingOffsetX]="0"
            [floatingOffsetY]="0"
            [panelId]="panelId()"
            (panelClose)="onPanelClosed()"
            (layoutChanged)="onLayoutChanged($event)"
            (resizeChanged)="onResizeChanged($event)">
            <fabui-filter-panel-content
              #content
              (closeRequested)="onCloseRequested()"
              (filterChange)="filterChange.emit($event)" />
          </modus-wc-side-panel>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      z-index: 1001;
      pointer-events: none;
      overflow: visible;
      width: fit-content;
    }

    .sliding-unit {
      display: flex;
      align-items: center;
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }
    
    .sliding-unit.animations-enabled {
      transition: transform 0.3s ease-in-out;
    }
    
    .sliding-unit.closing {
      transition: transform 0.3s ease-in;
    }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1001;
      pointer-events: auto;
    }

    :host ::ng-deep modus-wc-side-panel {
      position: relative !important;
      height: 100%;
    }

    :host ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
      z-index: 1001 !important;
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
      
      .panel-content {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
      
      .panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    :host ::ng-deep fabui-side-panel-header {
      .side-panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    :host ::ng-deep fabui-filter-panel-content {
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
    }
  `]
})
export class FilterPanelComponent implements AfterViewInit {
  @ViewChild(FilterPanelContentComponent) contentComponent?: FilterPanelContentComponent;
  
  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);
  
  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
  }
  
  // Inputs
  mode = input<PanelMode>('docked');
  position = input<PanelPosition>('left');
  panelId = input<string>('filter-panel');
  modelPanelWidth = input<number>(0); // Width of model panel when open (for positioning)
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  
  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(374);
  
  // Computed transform based on panel state and width
  // When model panel is open, filter panel should be positioned to its right
  slideTransform = computed(() => {
    const modelPanelOffset = this.modelPanelWidth() > 0 ? this.modelPanelWidth() + 8 : 0;
    
    if (this.isOpen() && !this.isClosing()) {
      // When open, position to the right of model panel (if model panel is open)
      return `translateX(${modelPanelOffset}px)`;
    }
    // When closed, slide completely off-screen to the left
    return `translateX(-${this.panelWidth()}px)`;
  });
  
  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  // Output events
  opened = output<void>();
  closed = output<void>();
  filterChange = output<any>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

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
  }

  /**
   * Close the panel
   */
  close(): void {
    this.isClosing.set(true);
    
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
  }

  /**
   * Handle panel closed event from SidePanel
   */
  onPanelClosed(): void {
    this.isClosing.set(true);
    
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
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

}
