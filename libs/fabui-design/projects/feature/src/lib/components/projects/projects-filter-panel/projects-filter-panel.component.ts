import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  ViewChild,
  computed,
  AfterViewInit,
  WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcSidePanelComponent,
  PanelPosition,
  SidePanelHeaderAction,
} from '@hcworkspace/fabui-design/shared/feature';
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
  imports: [CommonModule, ModusWcSidePanelComponent, ProjectsFilterPanelContentComponent],
  templateUrl: './projects-filter-panel.component.html',
  styleUrls: ['./projects-filter-panel.component.scss'],
  host: {
    '[style.width.px]': 'hostWidth()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsFilterPanelComponent implements AfterViewInit {
  @ViewChild(ProjectsFilterPanelContentComponent) contentComponent?: ProjectsFilterPanelContentComponent;

  // Inputs
  readonly isOpen = input.required<WritableSignal<boolean>>();
  readonly projects = input<Project[]>([]);
  readonly currentFilterState = input<ProjectsFilterState>();

  // Outputs
  readonly filterChange = output<ProjectsFilterState>();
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
        action: () => this.onPanelClosed(),
      },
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
