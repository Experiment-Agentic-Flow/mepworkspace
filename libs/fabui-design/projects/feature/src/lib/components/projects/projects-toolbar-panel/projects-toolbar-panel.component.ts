import { Component, signal, output, input, computed, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, FloatingToolbarItem, PanelMode } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterPanelContentComponent } from '../projects-filter-panel/projects-filter-panel-content/projects-filter-panel-content.component';
import { ProjectDetailsSidebarComponent } from '../../project-details-sidebar/project-details-sidebar.component';
import { ProjectsFilterState } from '../projects-filter/projects-filter.component';

export type ProjectsToolbarView = 'filters' | 'quickView' | 'settings';

/**
 * ProjectsToolbarPanelComponent - Docked panel with attached toolbar for the Projects page
 * Similar to ModelPanelComponent, provides a sliding panel with toolbar buttons
 * Supports Filter and Quick View functionality
 */
@Component({
  selector: 'fabui-projects-toolbar-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ProjectsFilterPanelContentComponent,
    ProjectDetailsSidebarComponent
  ],
  template: `
    <!-- Sliding unit - toolbar and panel slide together -->
    <div class="sliding-unit"
         [class]="'position-' + position()"
         [class.panel-open]="isOpen()"
         [class.animations-enabled]="animationsEnabled() || isClosing()"
         [class.closing]="isClosing()"
         [style.transform]="slideTransform()">
      <!-- Floating Toolbar - slides with panel -->
      <div class="toolbar-wrapper">
        <modus-wc-floating-toolbar
          class="attached-toolbar"
          [items]="toolbarItems()"
          [position]="toolbarPosition()"
          orientation="vertical"
          [compact]="true"
          [showLabels]="false"
          [draggable]="false"
          [docked]="true"
          [variant]="'blue'"
          (itemClick)="onToolbarItemClick($event)">
        </modus-wc-floating-toolbar>
      </div>

      <!-- Side Panel -->
      <div class="panel-area" [style.width.px]="panelWidth()">
        @if (shouldShowPanel()) {
          <modus-wc-side-panel
            [mode]="mode()"
            [position]="position()"
            [isOpen]="isOpen"
            [title]="panelTitle()"
            [headerActions]="headerActions()"
            [resizable]="true"
            [draggable]="mode() === 'floating'"
            [collapsible]="false"
            [minWidth]="280"
            [maxWidth]="600"
            [defaultWidth]="340"
            [floatingOffsetX]="0"
            [floatingOffsetY]="0"
            [panelId]="'projects-toolbar-panel'"
            (panelClose)="onPanelClosed()"
            (resizeChanged)="onResizeChanged($event)">
            @if (activeView() === 'filters') {
              <fabui-projects-filter-panel-content
                [projects]="projects()"
                [currentFilterState]="currentFilterState()"
                (filterChange)="filterChange.emit($event)"
                (closeRequested)="onCloseRequested()" />
            } @else if (activeView() === 'quickView' && quickViewProject()) {
              <fabui-project-details-sidebar
                [project]="quickViewProject()!"
                [totalModels]="12"
                [totalWorkPackages]="24"
                [completedWorkPackages]="15"
                [activeWorkPackages]="9"
                [progressPercentage]="quickViewProject()!.completion || 0"
                [teamMembers]="quickViewProject()!.teamSize || 1"
                [projectManager]="quickViewProject()!.projectManager || 'Unassigned'"
                [foreman]="quickViewProject()!.foreman || 'Unassigned'"
                [priority]="quickViewProject()!.priority || 'medium'"
                [projectTags]="quickViewProject()!.tags || []"
                [createdDate]="quickViewProject()!.createdDate || 'N/A'"
                [lastModifiedDate]="quickViewProject()!.lastModifiedDate || 'N/A'" />
            } @else if (activeView() === 'settings') {
              <div class="coming-soon-content">
                <div class="coming-soon-icon">
                  <i class="modus-icons">tune</i>
                </div>
                <h3>Coming Soon</h3>
                <p>Project settings and configuration options will be available in a future update.</p>
              </div>
            }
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
      bottom: 0;
      z-index: 1001;
      pointer-events: none;
      overflow: visible;
      width: fit-content;
    }
    
    /* Position-specific host positioning */
    :host(.position-left) {
      left: 0;
      right: auto;
    }
    
    :host(.position-right) {
      right: 0;
      left: auto;
    }

    .sliding-unit {
      display: flex;
      flex-direction: row;
      align-items: center;
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }
    
    /* Right position: toolbar on left, panel on right */
    .sliding-unit.position-right {
      flex-direction: row; /* [toolbar] [panel] */
    }
    
    /* Left position: panel on left, toolbar on right */
    .sliding-unit.position-left {
      flex-direction: row-reverse; /* [panel] [toolbar] (reversed) */
    }
    
    .sliding-unit.animations-enabled {
      transition: transform 0.3s ease-in-out;
    }
    
    .sliding-unit.closing {
      transition: transform 0.3s ease-in;
    }

    .toolbar-wrapper {
      position: relative;
      height: 100%;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: center;
    }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
    }
    
    /* Override floating-toolbar absolute positioning to use flex layout */
    .attached-toolbar {
      position: relative !important;
    }
    
    /* Right position: toolbar connects to panel on its right */
    :host(.position-right) ::ng-deep .attached-toolbar .floating-toolbar {
      position: relative !important;
      top: auto !important;
      right: auto !important;
      transform: none !important;
      border-top-right-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
      border-right: none !important;
    }
    
    /* Left position: toolbar connects to panel on its left */
    :host(.position-left) ::ng-deep .attached-toolbar .floating-toolbar {
      position: relative !important;
      top: auto !important;
      left: auto !important;
      transform: none !important;
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0 !important;
      border-left: none !important;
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
      height: 100% !important;
      
      .panel-content {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
      
      .panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    /* Override sidebar content padding when inside the panel - panel has its own header */
    :host ::ng-deep fabui-project-details-sidebar .sidebar .sidebar-content {
      padding-top: 1rem !important;
    }
    
    /* Coming soon content styles */
    .coming-soon-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem 2rem;
      text-align: center;
      height: 100%;
      
      .coming-soon-icon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: var(--modus-wc-color-primary-light, #dcedf9);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1.5rem;
        
        .modus-icons {
          font-size: 32px;
          color: var(--modus-wc-color-primary, #0063a3);
        }
      }
      
      h3 {
        margin: 0 0 0.75rem 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--modus-wc-color-base-content, #252a2e);
      }
      
      p {
        margin: 0;
        font-size: 0.875rem;
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
        line-height: 1.5;
        max-width: 280px;
      }
    }
  `],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  }
})
export class ProjectsToolbarPanelComponent implements AfterViewInit {
  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);
  
  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
  }
  
  // Inputs
  mode = input<PanelMode>('docked');
  position = input<PanelPosition>('right');
  
  // Data inputs
  projects = input<Project[]>([]);
  currentFilterState = input<ProjectsFilterState>();
  quickViewProject = input<Project | null>(null);
  activeFilterCount = input<number>(0);
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  
  // Active view state
  activeView = signal<ProjectsToolbarView>('filters');
  
  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(340);
  
  // Computed transform based on panel state, width, and position
  slideTransform = computed(() => {
    if (this.isOpen() && !this.isClosing()) {
      return 'translateX(0)';
    }
    
    const width = this.panelWidth();
    const pos = this.position();
    
    // Slide direction depends on position
    if (pos === 'right') {
      // Right position: slide right (positive X) to hide panel
      return `translateX(${width}px)`;
    } else {
      // Left position: slide left (negative X) to hide panel
      return `translateX(-${width}px)`;
    }
  });
  
  // Toolbar position for correct styling (rounded corners facing outward)
  toolbarPosition = computed(() => {
    return this.position() === 'right' ? 'right-center' : 'left-center';
  });
  
  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  // Output events
  opened = output<void>();
  closed = output<void>();
  filterChange = output<ProjectsFilterState>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();
  quickViewProjectChange = output<Project | null>();

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters': return 'Filters';
      case 'quickView': return this.quickViewProject()?.name || 'Project Details';
      case 'settings': return 'Settings';
      default: return 'Panel';
    }
  });

  // Toolbar items - Filters, Quick View, and Settings buttons
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'filters',
      icon: 'filter',
      label: 'Filters',
      tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
      active: this.isOpen() && this.activeView() === 'filters',
      badge: this.activeFilterCount() > 0 ? 1 : undefined
    },
    {
      id: 'quick-view',
      icon: 'visibility_on',
      label: 'Quick View',
      tooltip: this.quickViewProject() ? `View: ${this.quickViewProject()!.name}` : 'Quick View',
      active: this.isOpen() && this.activeView() === 'quickView',
      disabled: !this.quickViewProject()
    },
    {
      id: 'settings',
      icon: 'tune',
      label: 'Settings',
      tooltip: 'Settings',
      active: this.isOpen() && this.activeView() === 'settings'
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
  }

  /**
   * Close the panel
   */
  close(): void {
    // Start closing animation
    this.isClosing.set(true);
    
    // Wait for animation to complete before actually closing
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300); // Match animation duration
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
   * If clicking an already active button, close the panel
   * Otherwise, open panel and switch to that view
   */
  onToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'filters') {
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'quick-view') {
      // Only allow opening quick view if there's a project selected
      if (!this.quickViewProject()) return;
      
      if (this.isOpen() && this.activeView() === 'quickView') {
        this.close();
      } else {
        this.activeView.set('quickView');
        this.open();
      }
    } else if (item.id === 'settings') {
      if (this.isOpen() && this.activeView() === 'settings') {
        this.close();
      } else {
        this.activeView.set('settings');
        this.open();
      }
    }
  }

  /**
   * Open filters panel programmatically
   */
  openFilters(): void {
    this.activeView.set('filters');
    this.open();
  }

  /**
   * Open quick view panel programmatically
   */
  openQuickView(): void {
    if (this.quickViewProject()) {
      this.activeView.set('quickView');
      this.open();
    }
  }

  /**
   * Set the quick view project and open the panel
   */
  setQuickViewProject(project: Project | null): void {
    this.quickViewProjectChange.emit(project);
    if (project) {
      this.activeView.set('quickView');
      this.open();
    } else if (this.activeView() === 'quickView') {
      this.close();
    }
  }
}
