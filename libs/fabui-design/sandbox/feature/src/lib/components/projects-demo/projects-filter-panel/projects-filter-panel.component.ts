import { Component, signal, output, input, ViewChild, computed, AfterViewInit, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { ProjectsFilterPanelContentComponent } from './projects-filter-panel-content/projects-filter-panel-content.component';
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterState } from '../projects-filter/projects-filter.component';

/**
 * ProjectsFilterPanelComponent - Side panel for project filters with checkboxes
 * Similar to FilterPanelComponent but specifically for projects page
 */
@Component({
  selector: 'fabui-projects-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ProjectsFilterPanelContentComponent
  ],
  template: `
    @if (isOpen()()) {
      <modus-wc-side-panel
        [mode]="'docked'"
        [position]="'left'"
        [isOpen]="isOpen()"
        [title]="'Filters'"
        [headerActions]="headerActions()"
        [resizable]="true"
        [draggable]="false"
        [collapsible]="false"
        [minWidth]="280"
        [maxWidth]="600"
        [defaultWidth]="320"
        [floatingOffsetX]="0"
        [floatingOffsetY]="0"
        [panelId]="'projects-filter-panel'"
        (closed)="onPanelClosed()"
        (resizeChanged)="onResizeChanged($event)">
        <fabui-projects-filter-panel-content
          #content
          [projects]="projects()"
          [currentFilterState]="currentFilterState()"
          (filterChange)="filterChange.emit($event)"
          (closeRequested)="onCloseRequested()" />
      </modus-wc-side-panel>
    }
  `,
  host: {
    '[style.width.px]': 'hostWidth()'
  },
  styles: [`
    :host {
      display: block;
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      z-index: 1000;
      pointer-events: none;
      overflow: visible;
      padding-right: 1rem;
    }

    :host ::ng-deep modus-wc-side-panel {
      position: relative !important;
      height: 100%;
      pointer-events: auto;
    }

    :host ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
      z-index: 1000 !important;
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
      height: 100% !important;
      // Don't override width - let side panel component manage it via inline styles
    }
  `]
})
export class ProjectsFilterPanelComponent implements AfterViewInit {
  @ViewChild(ProjectsFilterPanelContentComponent) contentComponent?: ProjectsFilterPanelContentComponent;
  
  // Inputs
  readonly isOpen = input.required<WritableSignal<boolean>>();
  readonly projects = input<Project[]>([]);
  readonly currentFilterState = input<ProjectsFilterState>();
  
  // Outputs
  readonly filterChange = output<any>();
  readonly closed = output<void>();
  readonly resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Track panel width for dynamic sizing
  panelWidth = signal<number>(320);
  
  // Computed host width (panel width + padding)
  hostWidth = computed(() => this.panelWidth() + 16); // 16px = 1rem padding-right

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.onPanelClosed()
      }
    ];
  });

  ngAfterViewInit(): void {
    // Component initialized
  }

  /**
   * Handle panel closed event from SidePanel
   */
  onPanelClosed(): void {
    this.isOpen().set(false);
    this.closed.emit();
  }

  /**
   * Handle close requested from content component
   */
  onCloseRequested(): void {
    this.onPanelClosed();
  }

  /**
   * Handle resize changed from SidePanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width !== undefined) {
      // Update panel width to match side panel's actual width
      // The side panel component manages its own width, we just sync the host
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }
}
