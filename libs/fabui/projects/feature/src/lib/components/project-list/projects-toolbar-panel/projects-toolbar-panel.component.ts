import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Project, ProjectsFilterState, SearchCriteria } from '@hcworkspace/fabui/projects/models';
import { FabuiPanelComponent, FabuiToolbarComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { featureScopeFactory, featureScopeName } from '../../../transloco.scope';
import { ProjectsFilterPanelContentComponent } from '../projects-filter-panel-content/projects-filter-panel-content.component';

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
    TranslocoModule,
    FabuiToolbarComponent,
    FabuiPanelComponent,
    ProjectsFilterPanelContentComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './projects-toolbar-panel.component.html',
  styleUrl: './projects-toolbar-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
    '[style.width.px]': 'reservedWidth()',
    '[style.height]': '"100%"',
  },
})
export class ProjectsToolbarPanelComponent {
  private readonly translocoService = inject(TranslocoService);
  readonly translationScopes = inject(TRANSLOCO_SCOPE);
  private readonly unsubscribe$ = new Subject<void>();

  // Translation signals
  private readonly filtersTranslation = signal('');
  private readonly filtersActiveTranslation = signal('');

  constructor() {
    const translationScopes = Array.isArray(this.translationScopes) ? this.translationScopes : [this.translationScopes];
    const translationScope = translationScopes.find(
      (scope): scope is ProviderScope => typeof scope === 'object' && scope !== null && scope.scope === featureScopeName
    );
    this.translocoService
      .selectTranslate('toolbar.filters', {}, translationScope)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.filtersTranslation.set(value || 'Filters');
      });
    this.translocoService
      .selectTranslate('toolbar.filtersActive', {}, translationScope)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.filtersActiveTranslation.set(value || 'active');
      });

    effect(() => {
      if (!this.isOpen()) {
        return;
      }

      if (this.loading() || this.errorMessage()) {
        return;
      }

      if (this.projects().length === 0) {
        this.retryRequested.emit();
      }
    });
  }

  // Inputs
  position = input<'left' | 'right' | 'top' | 'bottom'>('right');

  // Data inputs
  projects = input<Project[]>([]);
  loading = input<boolean>(false);
  errorMessage = input<string | null>(null);
  currentFilterState = input<ProjectsFilterState>();
  activeFilterCount = input<number>(0);
  searchCriteria = input<SearchCriteria | undefined>();

  // Signal to control panel visibility
  isOpen = signal<boolean>(false);

  // Panel size
  panelSize = signal<number>(340);
  readonly toolbarRailWidth = 40;

  // Output events
  opened = output<void>();
  closed = output<void>();
  filterChange = output<ProjectsFilterState>();
  resizeChanged = output<{ size: number }>();
  retryRequested = output<void>();

  // Panel title
  panelTitle = computed(() => {
    const title = this.filtersTranslation();
    return title?.trim() ? title : 'Filters';
  });

  // Toolbar tools
  toolbarTools = computed((): readonly ToolbarToolId[] => ['filter']);
  panelLayoutWidth = computed(() => (this.isOpen() ? this.panelSize() : 0));
  reservedWidth = computed(() => this.toolbarRailWidth + (this.isOpen() ? this.panelSize() : 0));

  // Filter button badge and tooltip overrides
  filterToolBadges = computed((): Partial<Record<ToolbarToolId, number>> => {
    const count = this.activeFilterCount();
    return count > 0 ? { filter: count } : {};
  });

  filterToolTooltips = computed((): Partial<Record<ToolbarToolId, string>> => {
    const count = this.activeFilterCount();
    return count > 0 ? { filter: `${count} ${this.filtersActiveTranslation()}` } : {};
  });

  /**
   * Toggle panel open/close
   */
  toggle(): void {
    this.isOpen.set(!this.isOpen());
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
  }

  /**
   * Handle toolbar button click
   */
  onToolbarButtonClick(tool: any): void {
    this.toggle();
  }

  /**
   * Handle panel resizing event (live updates while dragging)
   */
  onPanelResizing(event: { size: number }): void {
    if (typeof event?.size === 'number' && event.size > 0) {
      this.panelSize.set(event.size);
    }
  }

  /**
   * Handle panel resized event
   */
  onPanelResized(event: any): void {
    if (typeof event?.size === 'number' && event.size > 0) {
      this.panelSize.set(event.size);
    }
    this.resizeChanged.emit({ size: event.size });
  }

  /**
   * Handle close requested from content component
   */
  onCloseRequested(): void {
    this.close();
  }
}
