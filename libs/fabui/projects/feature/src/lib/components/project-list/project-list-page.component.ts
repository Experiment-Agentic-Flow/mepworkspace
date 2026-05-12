import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import {
  GroupedProjectsRequest,
  KeywordSearchField,
  Project,
  ProjectsFilterState,
  SearchCriteria,
  SearchProjectsRequest,
  SearchProjectsResponse,
  SortFieldKey,
  SortOrder,
  isKeywordSearchField,
  isSortFieldKey,
} from '@hcworkspace/fabui/projects/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { combineLatest, debounceTime, distinctUntilChanged, firstValueFrom, map } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectListControlsComponent } from './project-list-controls/project-list-controls.component';
import { ProjectListStatsComponent } from './project-list-stats/project-list-stats.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { ProjectsToolbarPanelComponent } from './projects-toolbar-panel/projects-toolbar-panel.component';

import { PROJECT_LIST_FILTER_CONTEXT } from '@hcworkspace/fabui/projects/data-access';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';

@Component({
  selector: 'fabui-project-list-page',
  standalone: true,
  imports: [
    RouterModule,
    TranslocoModule,
    ProjectListStatsComponent,
    ProjectListControlsComponent,
    ProjectListComponent,
    ProjectsToolbarPanelComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-list-page.component.html',
  styleUrls: ['./project-list-page.component.scss'],
})
export class ProjectListPageComponent {
  private readonly defaultSearchFields: KeywordSearchField[] = ['name', 'number'];
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly projectsService = inject(ProjectsService);
  private readonly syncingFromUrl = signal(false);
  private readonly filterProjectsLoadId = signal(0);

  private readonly webStorage = inject(WebStorageService);

  readonly viewMode = signal<'grid' | 'list' | 'table'>('grid');
  readonly searchTerm = signal('');
  readonly searchTags = signal<string[]>([]);
  readonly debouncedSearchTerm = signal('');
  readonly debouncedSearchTags = signal<string[]>([]);
  readonly searchFields = signal<KeywordSearchField[]>([...this.defaultSearchFields]);
  readonly sortField = signal<SortFieldKey>('name');
  readonly sortOrder = signal<SortOrder>('asc');

  readonly paginationLoaded = signal(0);
  readonly paginationTotal = signal(0);

  readonly filterPanelProjects = signal<Project[]>([]);
  readonly filterPanelLoading = signal(true);
  readonly filterPanelError = signal<string | null>(null);
  readonly currentFilterState = signal<ProjectsFilterState>({
    searchTerm: '',
    selectedStatus: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedTags: [],
    sortBy: 'number',
  });

  readonly activeFilterCount = computed(() => {
    const state = this.currentFilterState();
    let count = 0;
    if (state.searchTerm && state.searchTerm.trim().length > 0) count++;
    if (Array.isArray(state.selectedStatus)) {
      if (state.selectedStatus.length > 0 && state.selectedStatus.length < 4) count++;
    } else if (state.selectedStatus !== 'all') {
      count++;
    }
    if (state.selectedProjectType !== 'all') count++;
    if (state.selectedDueDate !== 'all') count++;
    if (state.selectedAssignedShop !== 'all') count++;
    return count;
  });

  readonly searchCriteria = computed<SearchCriteria | undefined>(() =>
    this.buildFilterPanelSearch(this.debouncedSearchTerm(), this.searchFields(), this.debouncedSearchTags())
  );

  constructor() {
    const sharedFacade = inject(DataAccessFacade);
    if (!sharedFacade.picklistsRead()) {
      sharedFacade.getPicklists(['projectType']);
    }

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const storedState = this.webStorage.get(PROJECT_LIST_FILTER_CONTEXT);
      this.syncingFromUrl.set(true);

      const viewMode = params.get('view');
      const rawSearchTerm = params.get('q');
      const searchTerm = rawSearchTerm ?? storedState?.searchTerm ?? '';
      const searchFields = params.get('fields');
      const sortField = params.get('sort');
      const sortOrder = params.get('order');

      const nextViewMode = this.isViewMode(viewMode) ? viewMode : storedState?.viewMode ?? 'grid';
      if (this.viewMode() !== nextViewMode) {
        this.viewMode.set(nextViewMode);
      }

      if (this.searchTerm() !== searchTerm) {
        this.searchTerm.set(searchTerm);
      }

      const rawTags = params.get('tags');
      const tags = rawTags !== null ? this.parseSearchTags(rawTags) : storedState?.searchTags ?? [];
      if (!this.arraysEqual(this.searchTags(), tags)) {
        this.searchTags.set(tags);
      }
      if (!this.arraysEqual(this.debouncedSearchTags(), tags)) {
        this.debouncedSearchTags.set(tags);
      }

      if (this.debouncedSearchTerm() !== searchTerm) {
        this.debouncedSearchTerm.set(searchTerm);
      }

      const nextSearchFields =
        searchFields !== null
          ? this.parseSearchFields(searchFields)
          : storedState?.searchFields ?? [...this.defaultSearchFields];
      if (!this.arraysEqual(this.searchFields(), nextSearchFields)) {
        this.searchFields.set(nextSearchFields);
      }

      const nextSortField = this.isSortField(sortField) ? sortField : storedState?.sortField ?? 'name';
      if (this.sortField() !== nextSortField) {
        this.sortField.set(nextSortField);
      }

      const nextSortOrder = this.isSortOrder(sortOrder) ? sortOrder : storedState?.sortOrder ?? 'asc';
      if (this.sortOrder() !== nextSortOrder) {
        this.sortOrder.set(nextSortOrder);
      }

      queueMicrotask(() => this.syncingFromUrl.set(false));
    });

    toObservable(this.searchTerm)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.debouncedSearchTerm.set(value));

    toObservable(this.searchTags)
      .pipe(
        map((tags) => this.normalizeSearchTags(tags)),
        debounceTime(300),
        distinctUntilChanged(
          (prev, next) => prev.length === next.length && prev.every((value, index) => value === next[index])
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((tags) => this.debouncedSearchTags.set(tags));

    combineLatest([
      toObservable(this.debouncedSearchTerm),
      toObservable(this.debouncedSearchTags),
      toObservable(this.searchFields),
    ])
      .pipe(
        map(([term, tags, fields]) => ({
          term,
          tags: this.normalizeSearchTags(tags),
          fields,
        })),
        distinctUntilChanged(
          (prev, next) =>
            prev.term === next.term &&
            prev.fields.length === next.fields.length &&
            prev.fields.every((value, index) => value === next.fields[index]) &&
            prev.tags.length === next.tags.length &&
            prev.tags.every((value, index) => value === next.tags[index])
        ),
        debounceTime(200),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ term, tags, fields }) => {
        this.loadFilterPanelProjects(term, tags, fields);
      });

    effect(() => {
      if (this.syncingFromUrl()) {
        return;
      }

      this.webStorage.set(PROJECT_LIST_FILTER_CONTEXT, {
        viewMode: this.viewMode(),
        searchTerm: this.searchTerm(),
        searchTags: this.searchTags(),
        searchFields: this.searchFields(),
        sortField: this.sortField(),
        sortOrder: this.sortOrder(),
      });
    });

    effect(() => {
      if (this.syncingFromUrl()) {
        return;
      }

      const queryParams: Params = {
        view: this.viewMode() !== 'grid' ? this.viewMode() : null,
        q: this.debouncedSearchTerm().trim() ? this.debouncedSearchTerm().trim() : null,
        fields:
          this.searchFields().length === 0 || this.isDefaultSearchFields(this.searchFields())
            ? null
            : this.searchFields().join(','),
        tags: this.debouncedSearchTags().length > 0 ? this.debouncedSearchTags().join(',') : null,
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

  resetControls(): void {
    this.viewMode.set('grid');
    this.searchTerm.set('');
    this.searchTags.set([]);
    this.debouncedSearchTerm.set('');
    this.debouncedSearchTags.set([]);
    this.searchFields.set([...this.defaultSearchFields]);
    this.sortField.set('name');
    this.sortOrder.set('asc');
  }

  refreshControls(): void {
    // Triggering the effect to re-sync with the URL and refresh the data
    this.syncingFromUrl.set(true);
    queueMicrotask(() => this.syncingFromUrl.set(false));
  }

  onFilterPanelChange(filterState: ProjectsFilterState): void {
    this.currentFilterState.set(filterState);
  }

  onFilterPanelRetry(): void {
    this.loadFilterPanelProjects(this.debouncedSearchTerm(), this.debouncedSearchTags(), this.searchFields());
  }

  //!MW! NOTE: This is called once initially, and also when the project search text is changed
  private async loadFilterPanelProjects(
    searchTerm: string,
    searchTags: string[],
    searchFields: KeywordSearchField[]
  ): Promise<void> {
    this.filterPanelLoading.set(false);
    return;
    //!MW! WIP - Drop this code after development...

    const loadId = this.filterProjectsLoadId() + 1;
    this.filterProjectsLoadId.set(loadId);
    this.filterPanelLoading.set(true);
    this.filterPanelError.set(null);

    try {
      const search = this.buildFilterPanelSearch(searchTerm, searchFields, searchTags);
      const pageSize = 500;
      let pageIndex = 0;
      let totalItems = 0;
      let allProjects: Project[] = [];

      do {
        const searchRequest: SearchProjectsRequest = {
          search,
          sort: [{ field: 'name', order: 'asc' }],
          pagination: {
            type: 'offset',
            pageIndex,
            pageSize,
          },
        };
        // const searchResponse = await firstValueFrom(
        //   this.projectsService.searchProjects(searchRequest, 'projects.filter-panel')
        // );
        const searchResponse: SearchProjectsResponse = {
          data: [],
        };

        //!MW! WIP...
        const groupedRequest: GroupedProjectsRequest = {
          search,
          pagination: {
            type: 'offset',
            pageIndex: 0,
            pageSize: 500,
          },
          grouping: {
            groupBy: [{ field: 'status' }, { field: 'assignedshop' }], //!MW! Grouping fields tbc
            includeItems: false,
          },
        };
        const groupedResponse = await firstValueFrom(
          this.projectsService.getProjectGrouping(groupedRequest, 'projects.filter-panel')
        );
        console.log('groupedResponse =', groupedResponse); //!MW!

        if (loadId !== this.filterProjectsLoadId()) {
          return;
        }

        const data = searchResponse.data ?? [];
        allProjects = allProjects.concat(data);
        totalItems = searchResponse.pagination?.totalItems ?? allProjects.length;
        pageIndex++;
      } while (allProjects.length < totalItems);

      if (loadId === this.filterProjectsLoadId()) {
        this.filterPanelProjects.set(allProjects);
        this.filterPanelError.set(null);
      }
    } catch {
      if (loadId === this.filterProjectsLoadId()) {
        this.filterPanelProjects.set([]);
        this.filterPanelError.set('Failed to load filter counts.');
      }
    } finally {
      if (loadId === this.filterProjectsLoadId()) {
        this.filterPanelLoading.set(false);
      }
    }
  }

  private buildFilterPanelSearch(
    searchTerm: string,
    searchFields: KeywordSearchField[],
    searchTags: string[]
  ): SearchCriteria | undefined {
    const normalizedTerm = searchTerm.trim();
    const normalizedFields = searchFields.length > 0 ? searchFields : this.defaultSearchFields;
    void searchTags;
    const filters = undefined;

    if (!normalizedTerm && !filters) {
      return undefined;
    }

    return {
      keyword: normalizedTerm
        ? {
            value: normalizedTerm,
            fields: normalizedFields,
          }
        : undefined,
      filters,
    };
  }

  private isViewMode(value: string | null): value is 'grid' | 'list' | 'table' {
    return value === 'grid' || value === 'list' || value === 'table';
  }

  private isSortField(value: string | null): value is SortFieldKey {
    return isSortFieldKey(value);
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

  private parseSearchTags(value: string | null): string[] {
    if (!value) {
      return [];
    }
    return value
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);
  }

  private normalizeSearchTags(tags: string[]): string[] {
    const normalized = tags
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);

    return Array.from(new Set(normalized));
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
