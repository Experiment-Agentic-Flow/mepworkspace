import { Component, DestroyRef, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  FilterGroup,
  IWorkPackage,
  KeywordSearchField,
  WorkPackageSortFieldKey,
  SortOrder,
  SearchCriteria,
  isWorkPackageSortFieldKey,
  isKeywordSearchField,
  WORKPACKAGE_KEYWORD_SEARCH_FIELDS,
} from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { combineLatest, debounceTime, distinctUntilChanged, map } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import {
  FabuiPanelToolbarLayoutComponent,
  type ToolbarToolId,
  FabuiLayoutComponent,
  FabuiModusWcModal,
} from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickList, PickListItem } from '@hcworkspace/fabui/shared/picklist/models';

import { WorkPackageListControlsComponent } from './work-package-list-controls/work-package-list-controls.component';
import { WorkPackageListComponent } from './work-package-list/work-package-list.component';
import { WorkPackageEditorComponent } from './work-package-editor/work-package-editor.component';
import { WorkPackagesFilterPanelComponent } from '../work-packages-filter-panel/work-packages-filter-panel.component';
import { buildWorkPackageFilterStateFromGroup } from '../work-packages-filter-panel/work-packages-filter-panel.adapter';

@Component({
  selector: 'fabui-work-package-list-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    FabuiPanelToolbarLayoutComponent,
    WorkPackageListControlsComponent,
    WorkPackageListComponent,
    WorkPackageEditorComponent,
    FabuiLayoutComponent,
    FabuiModusWcModal,
    ModusWcButton,
    WorkPackagesFilterPanelComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./work-package-list-page.component.scss'],
})
export class WorkPackageListPageComponent {
  private readonly defaultSearchFields: KeywordSearchField[] = [
    ...WORKPACKAGE_KEYWORD_SEARCH_FIELDS.filter(
      (f): f is KeywordSearchField =>
        f === 'name' || f === 'description' || f === 'project.name' || f === 'workshop.name'
    ),
  ];
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly syncingFromUrl = signal(false);
  private readonly pickListFacade = inject(PickListFacade);
  private readonly workPackagesFacade = inject(WorkPackagesFacade);

  readonly pickLists = toSignal(this.pickListFacade.picklist$, { initialValue: [] as PickList[] });
  readonly mappedPickLists = computed(() => {
    const mapped: Record<string, PickListItem[]> = {};
    this.pickLists().forEach((list) => {
      const key = list?.name?.toLowerCase();
      if (key) {
        mapped[key] = list.items ?? [];
      }
    });
    return mapped;
  });

  toolbarTools = computed((): readonly ToolbarToolId[] =>
    this.activeTool() === 'edit' ? ['filter', 'settings', 'edit'] : ['filter', 'settings', 'add']
  );
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);
  showColumnChooser = signal<boolean>(false);
  private readonly _selectedWorkPackage = signal<IWorkPackage | null>(null);
  readonly selectedWorkPackage = this._selectedWorkPackage.asReadonly();

  readonly cancelEditConfirmOpen = signal(false);
  readonly deleteConfirmOpen = signal(false);
  readonly pendingDeleteWorkPackage = signal<IWorkPackage | null>(null);
  readonly editorIsDirty = signal(false);
  readonly pendingEditWorkPackage = signal<IWorkPackage | null>(null);
  readonly pendingAction = signal<(() => void) | null>(null);

  readonly viewMode = signal<'table' | 'group'>('table');
  readonly searchTerm = signal('');
  readonly debouncedSearchTerm = signal('');
  readonly searchFields = signal<KeywordSearchField[]>([...this.defaultSearchFields]);
  readonly sortField = signal<WorkPackageSortFieldKey>('name');
  readonly sortOrder = signal<SortOrder>('asc');

  readonly paginationLoaded = signal(0);
  readonly paginationTotal = signal(0);

  /** Session-only filter group managed by the filter panel. */
  readonly filterGroup = signal<FilterGroup | undefined>(undefined);

  readonly activeFilterCount = computed((): number => {
    const state = buildWorkPackageFilterStateFromGroup(this.filterGroup());
    let count = 0;
    for (const values of Object.values(state.selectedValues)) {
      if (values.length > 0) count++;
    }
    for (const dateSection of Object.values(state.dateSections)) {
      if (dateSection.dateFrom || dateSection.dateTo) count++;
    }
    return count;
  });

  readonly filterToolBadges = computed((): Partial<Record<ToolbarToolId, number>> => {
    const count = this.activeFilterCount();
    return count > 0 ? { filter: count } : {};
  });

  readonly filterToolTooltips = computed((): Partial<Record<ToolbarToolId, string>> => {
    const count = this.activeFilterCount();
    return count > 0 ? { filter: `${count} filter(s) active` } : {};
  });

  readonly workPackages = toSignal(this.workPackagesFacade.workPackages$, { initialValue: [] });

  readonly keywordSearchCriteria = computed<SearchCriteria | undefined>(() =>
    this.buildSearch(this.debouncedSearchTerm(), this.searchFields())
  );

  readonly searchCriteria = computed<SearchCriteria | undefined>(() => {
    const keyword = this.keywordSearchCriteria();
    const filters = this.filterGroup();
    if (!keyword && !filters) {
      return undefined;
    }
    return { ...(keyword ?? {}), ...(filters ? { filters } : {}) };
  });

  constructor() {
    this.pickListFacade.getPickList(['workpackageStatus']);

    // When the editor is no longer the active tool, always reset dirty state and
    // any stale pending-navigation context so no spurious confirmation can appear.
    effect(() => {
      const tool = this.activeTool();
      if (tool !== 'edit' && tool !== 'add') {
        this.editorIsDirty.set(false);
        this.pendingEditWorkPackage.set(null);
        this.pendingAction.set(null);
      }
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.syncingFromUrl.set(true);

      const viewMode = params.get('view');
      const rawSearchTerm = params.get('q');
      const searchTerm = rawSearchTerm ?? '';
      const searchFields = params.get('fields');
      const sortField = params.get('sort');
      const sortOrder = params.get('order');

      const nextViewMode = this.isViewMode(viewMode) ? viewMode : 'table';
      if (this.viewMode() !== nextViewMode) {
        this.viewMode.set(nextViewMode);
      }

      if (this.searchTerm() !== searchTerm) {
        this.searchTerm.set(searchTerm);
      }

      if (this.debouncedSearchTerm() !== searchTerm) {
        this.debouncedSearchTerm.set(searchTerm);
      }

      const nextSearchFields =
        searchFields !== null ? this.parseSearchFields(searchFields) : [...this.defaultSearchFields];
      if (!this.arraysEqual(this.searchFields(), nextSearchFields)) {
        this.searchFields.set(nextSearchFields);
      }

      const nextSortField = isWorkPackageSortFieldKey(sortField) ? sortField : 'name';
      if (this.sortField() !== nextSortField) {
        this.sortField.set(nextSortField);
      }

      const nextSortOrder = this.isSortOrder(sortOrder) ? sortOrder : 'asc';
      if (this.sortOrder() !== nextSortOrder) {
        this.sortOrder.set(nextSortOrder);
      }

      queueMicrotask(() => this.syncingFromUrl.set(false));
    });

    toObservable(this.searchTerm)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.debouncedSearchTerm.set(value));

    combineLatest([toObservable(this.debouncedSearchTerm), toObservable(this.searchFields)])
      .pipe(
        map(([term, fields]) => ({ term, fields })),
        distinctUntilChanged(
          (prev, next) =>
            prev.term === next.term &&
            prev.fields.length === next.fields.length &&
            prev.fields.every((value, index) => value === next.fields[index])
        ),
        debounceTime(200),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        // downstream consumers react to searchCriteria() signal
      });

    effect(() => {
      if (this.syncingFromUrl()) {
        return;
      }

      const queryParams: Params = {
        view: this.viewMode() !== 'table' ? this.viewMode() : null,
        q: this.debouncedSearchTerm().trim() ? this.debouncedSearchTerm() : null,
        fields:
          this.searchFields().length === 0 || this.isDefaultSearchFields(this.searchFields())
            ? null
            : this.searchFields().join(','),
        sort: this.sortField() !== 'name' ? this.sortField() : null,
        order: this.sortOrder() !== 'asc' ? this.sortOrder() : null,
      };

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });
  }

  togglePanel(): void {
    this.isPanelOpen.set(!this.isPanelOpen());
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
    this.activeTool.set(null);
  }

  resetControls(): void {
    this.viewMode.set('table');
    this.searchTerm.set('');
    this.debouncedSearchTerm.set('');
    this.searchFields.set([...this.defaultSearchFields]);
    this.sortField.set('name');
    this.sortOrder.set('asc');
  }

  onCreateClick(): void {
    const isEditorVisible = this.activeTool() === 'edit' || this.activeTool() === 'add';
    if (this.editorIsDirty() && isEditorVisible) {
      this.pendingAction.set(() => this.doCreateClick());
      this.cancelEditConfirmOpen.set(true);
      return;
    }
    this.doCreateClick();
  }

  private doCreateClick(): void {
    this._selectedWorkPackage.set(null);
    this.activeTool.set('add');
    this.openPanel();
  }

  onEditClick(workPackage: IWorkPackage): void {
    const isEditorVisible = this.activeTool() === 'edit' || this.activeTool() === 'add';
    if (this.editorIsDirty() && isEditorVisible) {
      this.pendingEditWorkPackage.set(workPackage);
      this.cancelEditConfirmOpen.set(true);
      return;
    }
    this._selectedWorkPackage.set(workPackage);
    this.activeTool.set('edit');
    this.openPanel();
  }

  onEditorSaved(): void {
    this._selectedWorkPackage.set(null);
    this.editorIsDirty.set(false);
    this.closePanel();
  }

  onDeleteClick(workPackage: IWorkPackage): void {
    this.pendingDeleteWorkPackage.set(workPackage);
    this.deleteConfirmOpen.set(true);
  }

  onDeleteCancel(): void {
    this.deleteConfirmOpen.set(false);
    this.pendingDeleteWorkPackage.set(null);
  }

  onDeleteConfirm(): void {
    const workPackage = this.pendingDeleteWorkPackage();
    this.deleteConfirmOpen.set(false);
    this.pendingDeleteWorkPackage.set(null);
    if (workPackage?.id) {
      this.workPackagesFacade.deleteWorkPackage(workPackage.id, 'work-packages.work-package-delete');
    }
  }

  getPendingDeletePackageDisplayId(): string {
    const workPackage = this.pendingDeleteWorkPackage();
    return workPackage?.name ?? workPackage?.id ?? '';
  }

  onEditorCancel(): void {
    if (this.editorIsDirty()) {
      this.cancelEditConfirmOpen.set(true);
    } else {
      this._selectedWorkPackage.set(null);
      this.closePanel();
    }
  }

  onCancelEditDismiss(): void {
    this.cancelEditConfirmOpen.set(false);
    this.pendingEditWorkPackage.set(null);
    this.pendingAction.set(null);
  }

  onCancelEditConfirmed(): void {
    this.cancelEditConfirmOpen.set(false);
    this.editorIsDirty.set(false);
    const pendingWP = this.pendingEditWorkPackage();
    const pendingAction = this.pendingAction();
    this.pendingEditWorkPackage.set(null);
    this.pendingAction.set(null);
    if (pendingWP) {
      this._selectedWorkPackage.set(pendingWP);
      this.activeTool.set('edit');
      this.openPanel();
    } else if (pendingAction) {
      pendingAction();
    } else {
      this._selectedWorkPackage.set(null);
      this.closePanel();
    }
  }

  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    const isEditorVisible = this.activeTool() === 'edit' || this.activeTool() === 'add';
    if (this.editorIsDirty() && isEditorVisible && (tool == null || tool.id === 'filter' || tool.id === 'settings')) {
      this.pendingAction.set(() => this.applyToolSelection(tool));
      this.cancelEditConfirmOpen.set(true);
      return;
    }
    this.applyToolSelection(tool);
  }

  private applyToolSelection(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'filter':
        this.activeTool.set('filter');
        this.openPanel();
        break;
      case 'settings':
        this.activeTool.set('settings');
        this.openPanel();
        break;
      case 'add':
        this._selectedWorkPackage.set(null);
        this.activeTool.set('add');
        this.openPanel();
        break;
      case 'edit':
        this.activeTool.set('edit');
        this.openPanel();
        break;
      //--- handle other tools as needed ---
      //--- ...
      default:
        this.activeTool.set(null);
        this.closePanel();
    }
  }

  private buildSearch(searchTerm: string, searchFields: KeywordSearchField[]): SearchCriteria | undefined {
    const normalizedTerm = searchTerm.trim();
    const normalizedFields = searchFields.length > 0 ? searchFields : this.defaultSearchFields;

    if (!normalizedTerm) {
      return undefined;
    }

    return {
      keyword: {
        value: normalizedTerm,
        fields: normalizedFields,
      },
    };
  }

  private isViewMode(value: string | null): value is 'table' | 'group' {
    return value === 'table' || value === 'group';
  }

  private isSortOrder(value: string | null): value is SortOrder {
    return value === 'asc' || value === 'desc';
  }

  private parseSearchFields(value: string | null): KeywordSearchField[] {
    if (!value) {
      return [...this.defaultSearchFields];
    }

    const fields = value
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0)
      .filter(isKeywordSearchField);

    return fields.length > 0 ? fields : [...this.defaultSearchFields];
  }

  private isDefaultSearchFields(fields: KeywordSearchField[]): boolean {
    if (fields.length !== this.defaultSearchFields.length) {
      return false;
    }

    return fields.every((value, index) => value === this.defaultSearchFields[index]);
  }

  private arraysEqual<T>(left: T[], right: T[]): boolean {
    if (left.length !== right.length) {
      return false;
    }

    return left.every((value, index) => value === right[index]);
  }
}
