import { CommonModule } from '@angular/common';
import {
  Component,
  InputSignal,
  computed,
  inject,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { PickList, PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import {
  isLightColor,
  FilterElement,
  FilterGroup,
  KeywordSearchField,
  ProjectsFilterState,
  ProjectsFilterValue,
  SearchCriteria,
  SearchProjectsRequest,
  SortField,
  SortFieldKey,
  SortOrder,
  isKeywordSearchField,
  isSortFieldKey,
} from '@hcworkspace/fabui/projects/models';
import { FormatDateTimePipe } from '@hcworkspace/fabui/shared/common/util';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcBadge,
  ModusWcChip,
  ModusWcIcon,
  ModusWcProgress,
  ModusWcSkeleton,
} from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule, DxListModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data/load_options';
import { filter, firstValueFrom, map, skipWhile, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';

type ApiFilterField =
  | 'status'
  | 'projecttype'
  | 'assignedshop'
  | 'generalcontractor.name'
  | 'estimatedcompletion'
  | 'tags';

@Component({
  selector: 'fabui-project-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    DxDataGridModule,
    DxListModule,
    RouterModule,
    FormatDateTimePipe,
    ModusWcBadge,
    ModusWcChip,
    ModusWcIcon,
    ModusWcProgress,
    ModusWcSkeleton,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent {
  private readonly projectsFacade = inject(ProjectsFacade);
  public readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private inFlightRequestKey: string | null = null;
  private inFlightPromise: Promise<{ data: unknown[]; totalCount: number }> | null = null;
  public readonly viewMode: InputSignal<'grid' | 'list' | 'table'> = input<'grid' | 'list' | 'table'>('grid');
  public readonly searchTerm: InputSignal<string> = input('');
  public readonly searchFields: InputSignal<KeywordSearchField[]> = input<KeywordSearchField[]>(['name', 'number']);
  public readonly sortField: InputSignal<SortFieldKey> = input<SortFieldKey>('name');
  public readonly sortOrder: InputSignal<SortOrder> = input<SortOrder>('asc');
  public readonly loading = signal(false);
  public readonly loadingPageIndex = signal(0);
  public readonly error = signal<unknown | null>(null);
  public readonly hasError = computed(() => !!this.error());

  public readonly projectListPageSize = signal(25);
  public readonly projectListTotalSize = signal(5000);

  public readonly searchTags: InputSignal<string[]> = input<string[]>([]);
  public readonly searchTagsChange = output<string[]>();
  public readonly filterState: InputSignal<ProjectsFilterState | null> = input<ProjectsFilterState | null>(null);
  public readonly pickLists: InputSignal<PickList[]> = input<PickList[]>([]);
  public readonly mappedPickLists: InputSignal<Record<string, PickListItem[]>> = input<Record<string, PickListItem[]>>(
    {}
  );

  public readonly paginationLoadedChange = output<number>();
  public readonly paginationTotalChange = output<number>();

  public readonly remoteOperations = {
    paging: true,
    sorting: true,
    filtering: true,
  };

  public readonly isLightColor = isLightColor;

  private readonly statusMetaMap = computed(() => {
    const statuses = this.mappedPickLists()['status'] ?? [];
    const map: Record<string, { label: string; color: string }> = {};
    statuses.forEach((entry) => {
      const key = this.normalizeStatusKey(entry?.value);
      if (!key) {
        return;
      }
      const label = entry?.label ?? entry?.value ?? '';
      map[key] = { label, color: this.resolveStatusColor(entry?.value) };
    });
    return map;
  });
  private readonly projectTypeLabelMap = computed(() => {
    const types = this.mappedPickLists()['projecttype'] ?? [];
    const map: Record<string, string> = {};
    types.forEach((entry) => {
      const key = this.normalizeProjectTypeKey(entry?.value);
      if (!key) {
        return;
      }
      map[key] = entry?.label ?? entry?.value ?? '';
    });
    return map;
  });

  public readonly projectsDataSource = computed(() => {
    const searchTerm = this.searchTerm().trim();
    const searchFields = this.searchFields();
    const searchTags = this.searchTags();
    const sortField = this.sortField();
    const sortOrder = this.sortOrder();
    const filterState = this.filterState();

    return new CustomStore({
      key: 'id',
      load: async (loadOptions: LoadOptions) => {
        const request = this.buildSearchRequest(loadOptions, {
          searchTerm,
          searchFields,
          searchTags,
          sortField,
          sortOrder,
          filterState,
        });
        const requestKey = this.buildRequestKey(request);

        if (this.inFlightPromise && this.inFlightRequestKey === requestKey) {
          return this.inFlightPromise;
        }

        const loadPromise = (async () => {
          this.loading.set(true);
          this.error.set(null);

          try {
            this.projectsFacade.getProjects(request, 'projects.project-list');

            const { projects, pagination, error } = await firstValueFrom(
              this.projectsFacade.loading$.pipe(
                skipWhile((loading) => !loading),
                filter((loading) => !loading),
                withLatestFrom(
                  this.projectsFacade.projects$,
                  this.projectsFacade.pagination$,
                  this.projectsFacade.error$
                ),
                map(([, projects, pagination, error]) => ({ projects, pagination, error }))
              )
            );

            if (error) {
              this.error.set(error);
              throw error;
            }

            const skip = typeof loadOptions.skip === 'number' ? loadOptions.skip : 0;
            const take = typeof loadOptions.take === 'number' ? loadOptions.take : this.projectListPageSize();
            //--- projects contains the full list of projects loaded so far in the facade,
            //--- slice it according to the skip/take for the current page
            const pageData = (projects ?? []).slice(skip, skip + take);

            this.paginationLoadedChange.emit(skip + pageData.length);
            this.paginationTotalChange.emit(pagination?.totalItems ?? 0);

            return {
              data: pageData,
              totalCount: pagination?.totalItems ?? 0,
            };
          } catch (error) {
            this.error.set(error);
            throw error;
          } finally {
            this.loading.set(false);
            this.inFlightRequestKey = null;
            this.inFlightPromise = null;
          }
        })();

        this.inFlightRequestKey = requestKey;
        this.inFlightPromise = loadPromise;

        return loadPromise;
      },
    });
  });

  public getGeneralContractorName(project: any): string | null {
    return project.generalContractor?.name ?? null;
  }

  private buildRequestKey(request: SearchProjectsRequest): string {
    return JSON.stringify(request);
  }

  private buildSearchRequest(
    loadOptions: LoadOptions,
    inputState: {
      searchTerm: string;
      searchFields: KeywordSearchField[];
      searchTags: string[];
      sortField: SortFieldKey;
      sortOrder: SortOrder;
      filterState: ProjectsFilterState | null;
    }
  ): SearchProjectsRequest {
    const pageSize = this.getPageSize(loadOptions);
    const pageIndex = this.getPageIndex(loadOptions, pageSize);
    const sort = this.getSort(loadOptions, inputState.sortField, inputState.sortOrder);
    const search = this.getSearchCriteria(
      loadOptions,
      inputState.searchTerm,
      inputState.searchFields,
      //--- keep the searchTags out of the search criteria for now until we have a clear use case and the backend supports it
      //--- but still parse and normalize them to be ready for when we can enable it
      //--- replace inputState.searchTags with an empty array in the getSearchCriteria call to disable tag-based filtering for now
      //--- replace empty array with inputState.searchTags to enable tag-based filtering when backend supports it
      [], //inputState.searchTags
      inputState.filterState
    );

    return {
      search,
      sort,
      pagination: {
        type: 'offset',
        pageIndex,
        pageSize,
      },
    };
  }

  private getPageSize(loadOptions: LoadOptions): number {
    const take = typeof loadOptions.take === 'number' ? loadOptions.take : this.projectListPageSize();
    return Math.max(1, Math.min(this.projectListTotalSize(), Math.trunc(take)));
  }

  private getPageIndex(loadOptions: LoadOptions, pageSize: number): number {
    const skip = typeof loadOptions.skip === 'number' ? loadOptions.skip : 0;
    let pIndex = Math.max(0, Math.floor(skip / pageSize));
    this.loadingPageIndex.set(pIndex);
    return pIndex;
  }

  private getSort(
    loadOptions: LoadOptions,
    selectedSortField: SortFieldKey,
    selectedSortOrder: SortOrder
  ): SortField[] | null | undefined {
    if (selectedSortField) {
      return [
        {
          field: selectedSortField,
          order: selectedSortOrder,
        },
      ];
    }

    const sort = loadOptions.sort;
    if (!Array.isArray(sort) || sort.length === 0) {
      return undefined;
    }

    const result = sort
      .map((entry) => {
        if (typeof entry === 'string') {
          if (!isSortFieldKey(entry)) {
            return null;
          }

          return {
            field: entry,
            order: 'asc',
          } as SortField;
        }

        if (typeof entry === 'function') {
          return null;
        }

        const selector = typeof entry.selector === 'string' ? entry.selector : null;
        if (!selector || !isSortFieldKey(selector)) {
          return null;
        }

        return {
          field: selector,
          order: entry.desc ? 'desc' : 'asc',
        } as SortField;
      })
      .filter((entry): entry is SortField => entry !== null);

    return result.length > 0 ? result : undefined;
  }

  private getSearchCriteria(
    loadOptions: LoadOptions,
    searchTerm: string,
    searchFields: KeywordSearchField[],
    searchTags: string[],
    filterState: ProjectsFilterState | null
  ): SearchCriteria | undefined {
    let keyword: SearchCriteria['keyword'];
    const normalizedTags = this.normalizeSearchTags(searchTags);

    if (searchTerm) {
      keyword = {
        value: searchTerm,
        fields: searchFields.length > 0 ? searchFields : ['name', 'number'],
      };
    }

    if (!keyword) {
      const searchValue = typeof loadOptions.searchValue === 'string' ? loadOptions.searchValue : undefined;
      if (searchValue) {
        const fields = this.normalizeSearchFields(loadOptions.searchExpr);
        keyword = {
          value: searchValue,
          fields,
        };
      }
    }

    if (!keyword) {
      const filterMatch = this.extractFilterMatch(loadOptions.filter);
      if (filterMatch) {
        keyword = {
          value: filterMatch.value,
          fields: filterMatch.fields,
        };
      }
    }

    //--- for now, we won't send the tags to the backend until we have a clear use case and the backend supports it,
    //--- but we will still normalize them here to keep the logic consistent and be ready for when we can enable it

    //--- we will have filters as signal input - from shared filter component output
    //--- we can combine those with the keyword search criteria and send to backend the complete search criteria (keyword + filters)

    // const filters =
    //   normalizedTags.length > 0
    //     ? {
    //         group: 'AND',
    //         conditions: [{ field: 'tags', operator: 'eq', values: normalizedTags }],
    //       }
    //     : undefined;
    const filters = this.buildFilters(filterState, normalizedTags);

    if (!keyword && !filters) {
      return undefined;
    }

    return {
      keyword,
      filters,
    };
  }

  private buildFilters(filterState: ProjectsFilterState | null, searchTags: string[]): FilterGroup | undefined {
    if (!filterState) {
      return undefined;
    }

    const conditions: FilterElement[] = [];

    this.appendFilterCondition(conditions, 'status', filterState.selectedStatus);
    this.appendFilterCondition(conditions, 'projecttype', filterState.selectedProjectType);
    this.appendFilterCondition(conditions, 'assignedshop', filterState.selectedAssignedShop);
    this.appendFilterCondition(conditions, 'generalcontractor.name', filterState.selectedGeneralContractor);
    const selectedTags = Array.isArray(filterState.selectedTags) ? filterState.selectedTags : [];
    if (selectedTags.length > 0) {
      this.appendFilterCondition(conditions, 'tags', selectedTags);
    }

    const dueDate = filterState.selectedDueDate;
    if (Array.isArray(dueDate)) {
      const from = dueDate[0] || '';
      const to = dueDate[1] || '';
      if (from && to) {
        conditions.push({ field: 'estimatedcompletion', operator: 'between', values: [from, to] });
      } else if (from) {
        conditions.push({ field: 'estimatedcompletion', operator: 'gte', values: [from] });
      } else if (to) {
        conditions.push({ field: 'estimatedcompletion', operator: 'lte', values: [to] });
      }
    } else if (typeof dueDate === 'string' && dueDate && dueDate !== 'all') {
      conditions.push({ field: 'estimatedcompletion', operator: 'eq', values: [dueDate] });
    }

    void searchTags;

    return conditions.length > 0 ? { group: 'AND', conditions } : undefined;
  }

  private appendFilterCondition(
    conditions: FilterElement[],
    field: ApiFilterField,
    value: ProjectsFilterValue | undefined
  ): void {
    if (value === 'all') {
      return;
    }

    const allValues = (Array.isArray(value) ? value : [value]).filter((entry) => entry !== 'all');
    const cleanValues = allValues.filter((entry) => entry !== '');
    const hasBlank = allValues.length !== cleanValues.length;

    if (cleanValues.length === 0 && !hasBlank) {
      return;
    }

    if (hasBlank) {
      const blankCondition: FilterElement = { field, operator: 'isBlank' };
      if (cleanValues.length > 0) {
        // Pass non-empty values with 'eq' and also match blank/null fields via 'isBlank'
        conditions.push({ group: 'OR', conditions: [{ field, operator: 'eq', values: cleanValues }, blankCondition] });
      } else {
        conditions.push(blankCondition);
      }
    } else {
      // Pass all selected values; backend treats multiple values in 'eq' as an OR (any-of) match
      conditions.push({ field, operator: 'eq', values: cleanValues });
    }
  }

  private normalizeSearchFields(searchExpr: LoadOptions['searchExpr']): KeywordSearchField[] | null | undefined {
    if (Array.isArray(searchExpr)) {
      const fields = searchExpr.filter(
        (field): field is KeywordSearchField => typeof field === 'string' && isKeywordSearchField(field)
      );
      return fields.length > 0 ? fields : undefined;
    }

    if (typeof searchExpr === 'string' && isKeywordSearchField(searchExpr)) {
      return [searchExpr];
    }

    return undefined;
  }

  private extractFilterMatch(filter: LoadOptions['filter']): { value: string; fields?: KeywordSearchField[] } | null {
    if (!Array.isArray(filter)) {
      return null;
    }

    const fields: KeywordSearchField[] = [];
    let value: string | undefined;

    const walk = (node: unknown): void => {
      if (!Array.isArray(node) || value) {
        return;
      }

      const [first, , third] = node;
      if (typeof first === 'string' && (typeof third === 'string' || typeof third === 'number')) {
        if (isKeywordSearchField(first)) {
          fields.push(first);
        }
        value = String(third);
        return;
      }

      node.forEach((child) => walk(child));
    };

    walk(filter);

    if (!value) {
      return null;
    }

    const uniqueFields = Array.from(new Set(fields));
    return {
      value,
      fields: uniqueFields.length > 0 ? uniqueFields : undefined,
    };
  }

  onProjectItemActivate(event: Event, projectId: string | number): void {
    if (!projectId) {
      return;
    }

    if (event instanceof KeyboardEvent) {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return;
      }
      event.preventDefault();
    }

    if (!this.shouldNavigateFromEvent(event)) {
      return;
    }

    this.navigateToProject(projectId);
  }

  onProjectRowClick(event: { data?: { id?: string | number }; event?: Event }): void {
    const projectId = event?.data?.id;
    if (!projectId) {
      return;
    }

    if (event.event && !this.shouldNavigateFromEvent(event.event)) {
      return;
    }

    this.navigateToProject(projectId);
  }

  private shouldNavigateFromEvent(event: Event): boolean {
    if (event.defaultPrevented) {
      return false;
    }

    return !this.isInteractiveTarget(event.target);
  }

  private isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) {
      return false;
    }

    return !!target.closest(
      'a, input, textarea, select, [contenteditable="true"], [data-project-nav-ignore="true"], modus-wc-chip'
    );
  }

  private navigateToProject(projectId: string | number): void {
    void this.router.navigate(['./', projectId], {
      relativeTo: this.route,
      queryParams: { returnUrl: this.router.url },
    });
  }

  setSearchTags(tag: string): void {
    const trimmed = tag.trim();
    if (!trimmed) {
      return;
    }

    const current = this.searchTags();
    if (current.includes(trimmed)) {
      this.searchTagsChange.emit(current);
      return;
    }

    this.searchTagsChange.emit([...current, trimmed]);
  }

  private normalizeSearchTags(tags: string[]): string[] {
    const normalized = tags
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);

    return Array.from(new Set(normalized));
  }

  private normalizeStatusKey(status: string | null | undefined): string {
    return (status ?? '').trim().toLowerCase();
  }

  private normalizeProjectTypeKey(type: string | null | undefined): string {
    return (type ?? '').trim().toLowerCase();
  }

  private resolveStatusColor(status: string | null | undefined): string {
    switch (this.normalizeStatusKey(status)) {
      case 'active':
        return 'primary';
      case 'on-hold':
        return 'danger';
      case 'completed':
        return 'success';
      default:
        return '';
    }
  }

  //--- ""'primary''secondary''tertiary''high-contrast''success''warning''danger'
  getStatusColor(status: string | null | undefined): string {
    const key = this.normalizeStatusKey(status);
    if (!key) {
      return '';
    }

    return this.statusMetaMap()[key]?.color ?? this.resolveStatusColor(status);
  }

  getStatusLabel(status: string | null | undefined): string {
    const rawValue = status ?? '';
    if (!rawValue) {
      return '';
    }

    const key = this.normalizeStatusKey(rawValue);
    return this.statusMetaMap()[key]?.label ?? rawValue;
  }

  getProjectTypeLabel(projectType: string | null | undefined): string {
    const rawValue = projectType ?? '';
    if (!rawValue) {
      return '';
    }

    const key = this.normalizeProjectTypeKey(rawValue);
    return this.projectTypeLabelMap()[key] ?? rawValue;
  }
}
