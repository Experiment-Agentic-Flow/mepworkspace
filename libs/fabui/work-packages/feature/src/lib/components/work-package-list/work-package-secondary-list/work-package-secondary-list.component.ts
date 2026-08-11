import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import {
  FilterElement,
  isWorkPackageSortFieldKey,
  IWorkPackage,
  SearchCriteria,
  SearchWorkPackagesRequest,
  SortField,
  SortOrder,
  WorkPackageSortFieldKey,
  WorkPackageStatus,
} from '@hcworkspace/fabui/work-packages/models';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IFabuiSortStateItem } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcBadge, ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { DxListComponent, DxListModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data/load_options';
import { filter, firstValueFrom, map, skipWhile, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'fabui-work-package-secondary-list',
  standalone: true,
  imports: [CommonModule, TranslocoModule, DxListModule, ModusWcButton, ModusWcIcon, ModusWcBadge],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-secondary-list.component.html',
  styleUrls: ['./work-package-secondary-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageSecondaryListComponent {
  private readonly workPackagesFacade = inject(WorkPackagesFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly emptyValue = '\u2014';

  public readonly mappedPickLists = input<Record<string, PickListItem[]>>({});

  private readonly statusMetaMap = computed(() => {
    const statuses = this.mappedPickLists()['workpackagestatus'] ?? [];
    const map: Record<string, { label: string; color: string }> = {};
    statuses.forEach((entry) => {
      const key = this.normalizeStatusKey(entry?.value);
      if (!key) return;
      const label = entry?.label ?? entry?.value ?? '';
      map[key] = { label, color: this.resolveStatusColor(entry?.value) };
    });
    return map;
  });

  private inFlightRequestKey: string | null = null;
  private inFlightPromise: Promise<{ data: IWorkPackage[]; totalCount: number }> | null = null;
  @ViewChild(DxListComponent) private list?: DxListComponent;

  public readonly focusClick = output<IWorkPackage>();
  public readonly createClick = output<void>();
  public readonly editClick = output<IWorkPackage>();
  public readonly deleteClick = output<IWorkPackage>();
  public readonly paginationLoadedChange = output<number>();
  public readonly paginationTotalChange = output<number>();
  public readonly selectedWorkPackageChange = output<IWorkPackage | null>();
  public readonly projectId = input<string | null>(null);
  public readonly loading = signal(false);
  public readonly totalCount = signal(0);
  public readonly error = signal<string | null>(null);

  readonly searchCriteria = input<SearchCriteria | undefined>(undefined);
  readonly sortState = input<IFabuiSortStateItem[]>([]);

  private readonly pageSize = 25;
  private readonly maxPageSize = 5000;

  public readonly selectedItem = signal<IWorkPackage | null>(null);

  constructor() {
    this.workPackagesFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe((err) => this.error.set(typeof err === 'string' ? err : null));

    this.workPackagesFacade.deleteWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.list?.instance?.reload();
    });

    //--- dx-list has no focused-row equivalent to a data grid, so we simply reload after mutations
    this.workPackagesFacade.createWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.list?.instance?.reload();
    });

    this.workPackagesFacade.updateWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.list?.instance?.reload();
    });

    effect(() => {
      // Re-read searchCriteria and sortState so Angular tracks them as dependencies,
      // then reset caches and reload whenever either changes.
      void this.searchCriteria();
      void this.sortState();

      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.list?.instance?.reload();
    });
  }

  public readonly workPackagesDataSource = new CustomStore({
    key: 'id',
    load: async (loadOptions: LoadOptions) => {
      const request = this.buildSearchRequest(loadOptions);
      const currentProjectId = this.projectId();
      const requestKey = this.buildRequestKey(request, currentProjectId);

      if (this.inFlightPromise && this.inFlightRequestKey === requestKey) {
        return this.inFlightPromise;
      }

      const loadPromise = (async () => {
        this.loading.set(true);

        try {
          if (currentProjectId) {
            this.workPackagesFacade.getWorkPackagesByProject(
              currentProjectId,
              request,
              'work-packages.work-package-list'
            );
          } else {
            this.workPackagesFacade.getAllWorkPackages(request, 'work-packages.work-package-list');
          }

          const { workPackages, pagination, error } = await firstValueFrom(
            this.workPackagesFacade.loading$.pipe(
              skipWhile((isLoading) => !isLoading),
              filter((isLoading) => !isLoading),
              withLatestFrom(
                this.workPackagesFacade.workPackages$,
                this.workPackagesFacade.pagination$,
                this.workPackagesFacade.error$
              ),
              map(([, workPackages, pagination, error]) => ({ workPackages, pagination, error }))
            )
          );

          if (error) {
            throw new Error(error);
          }

          const total = pagination?.totalItems ?? 0;
          const loaded = workPackages?.length ?? 0;
          this.totalCount.set(total);
          this.paginationLoadedChange.emit(loaded);
          this.paginationTotalChange.emit(total);

          return {
            data: workPackages ?? [],
            totalCount: total,
          };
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

  public onCreateClick(): void {
    this.createClick.emit();
  }

  public onRetryClick(): void {
    this.error.set(null);
    this.inFlightRequestKey = null;
    this.inFlightPromise = null;
    this.list?.instance?.reload();
  }

  public onFocusClick(workPackage: IWorkPackage): void {
    this.focusClick.emit(workPackage);
  }

  public onEditClick(workPackage: IWorkPackage): void {
    this.editClick.emit(workPackage);
  }

  public onDeleteClick(workPackage: IWorkPackage): void {
    if (!workPackage?.id) {
      return;
    }

    this.deleteClick.emit(workPackage);
  }

  public readonly getProjectName = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.name ?? this.emptyValue;

  public readonly getProjectColor = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.color ?? 'transparent';

  public readonly getPackageId = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.name ?? this.emptyValue;

  public readonly getWorkPackageColor = (workPackage: IWorkPackage | null | undefined): string =>
    //--- Placeholder for future color property on work package, currently not available in the model
    //--- workPackage?.color ?? 'transparent';
    '#0063a3';

  public readonly getWorkshopSlug = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.workshop?.name ?? this.emptyValue;

  public readonly getWorkAreaSlug = (_workPackage: IWorkPackage | null | undefined): string => this.emptyValue;

  public readonly getMaterialTypes = (_workPackage: IWorkPackage | null | undefined): string => this.emptyValue;

  public readonly getQuantity = (workPackage: IWorkPackage | null | undefined): number | string => {
    const total = (workPackage?.assemblies?.length ?? 0) + (workPackage?.looseParts?.length ?? 0);
    return total > 0 ? total : this.emptyValue;
  };

  public readonly getProgressPercent = (_workPackage: IWorkPackage | null | undefined): number => 0;

  public formatDate(date: string | null): string {
    const parsedDate = this.parseDate(date);
    if (!parsedDate) {
      return this.emptyValue;
    }

    return parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  public isPastDue(date: string | null): boolean {
    const parsedDate = this.parseDate(date);
    if (!parsedDate) {
      return false;
    }

    return parsedDate.getTime() < Date.now();
  }

  private resolveStatusColor(status: string | null | undefined): string {
    switch (this.normalizeStatusKey(status)) {
      case WorkPackageStatus.draft:
        return 'tertiary';
      case WorkPackageStatus.ready:
        return 'primary';
      case WorkPackageStatus.inProgress:
        return 'warning';
      case WorkPackageStatus.complete:
        return 'success';
      // case WorkPackageStatus.atRisk:
      //   return 'danger';
      default:
        return '';
    }
  }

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
    const translationKey = `workPackages.status.${key}`;
    const translated = this.translocoService.translate(translationKey);
    if (translated !== translationKey) {
      return translated;
    }

    return this.statusMetaMap()[key]?.label ?? rawValue;
  }

  private normalizeStatusKey(status: string | null | undefined): string {
    return (status ?? '').trim().toLowerCase();
  }

  private buildRequestKey(request: SearchWorkPackagesRequest, projectId: string | null): string {
    return JSON.stringify({
      request,
      projectId: projectId ?? null,
    });
  }

  private parseDate(date: string | null): Date | null {
    if (!date) {
      return null;
    }

    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private buildSearchRequest(loadOptions: LoadOptions): SearchWorkPackagesRequest {
    const pageSize = this.getPageSize(loadOptions);
    const pageIndex = this.getPageIndex(loadOptions, pageSize);
    const sort = this.getSort(loadOptions);
    const search = this.mergeProjectFilter(this.searchCriteria());

    return {
      ...(search ? { search } : {}),
      pagination: {
        pageIndex,
        pageSize,
      },
      sort,
    };
  }

  //--- scopes results to the current project regardless of showProjectColumn, which only controls the UI column
  private mergeProjectFilter(search: SearchCriteria | undefined): SearchCriteria | undefined {
    const currentProjectId = this.projectId();
    if (!currentProjectId) {
      return search;
    }

    const projectIdCondition: FilterElement = {
      field: 'project.id',
      operator: 'eq',
      values: [currentProjectId],
    };

    const existingConditions: FilterElement[] = search?.filters
      ? [{ group: search.filters.group, conditions: search.filters.conditions }]
      : [];

    return {
      ...(search ?? {}),
      filters: {
        group: 'AND',
        conditions: [projectIdCondition, ...existingConditions],
      },
    };
  }

  private getPageSize(loadOptions: LoadOptions): number {
    const take = typeof loadOptions.take === 'number' ? loadOptions.take : this.pageSize;
    return Math.max(1, Math.min(this.maxPageSize, Math.trunc(take)));
  }

  private getPageIndex(loadOptions: LoadOptions, pageSize: number): number {
    const skip = typeof loadOptions.skip === 'number' ? loadOptions.skip : 0;
    return Math.max(0, Math.floor(skip / pageSize));
  }

  private getSort(loadOptions: LoadOptions): SortField[] | null | undefined {
    const sort = loadOptions.sort;
    if (!Array.isArray(sort) || sort.length === 0) {
      const externalSort = this.sortState();
      if (externalSort.length > 0) {
        const mapped = externalSort
          .map((s) => {
            const field = this.normalizeSortField(s.key);
            return field ? ({ field, order: s.direction } as SortField) : null;
          })
          .filter((s): s is SortField => s !== null);
        if (mapped.length > 0) return mapped;
      }
      return [{ field: 'duedate', order: 'asc' }];
    }

    const firstSort = sort[0];
    if (typeof firstSort === 'string') {
      const normalizedField = this.normalizeSortField(firstSort);
      if (!normalizedField) {
        return [{ field: 'duedate', order: 'asc' }];
      }

      return [
        {
          field: normalizedField,
          order: 'asc' as SortOrder,
        },
      ];
    }

    if (!firstSort || typeof firstSort === 'function') {
      return undefined;
    }

    const selector = typeof firstSort.selector === 'string' ? firstSort.selector : null;
    if (!selector) {
      return undefined;
    }

    const normalizedField = this.normalizeSortField(selector);
    if (!normalizedField) {
      return [{ field: 'duedate', order: 'asc' }];
    }

    return [
      {
        field: normalizedField,
        order: (firstSort.desc ? 'desc' : 'asc') as SortOrder,
      },
    ];
  }

  private normalizeSortField(field: string): WorkPackageSortFieldKey | null {
    const fieldMappings: Record<string, string> = {
      name: 'name',
      'project.name': 'project.name',
      status: 'status',
      'workshop.name': 'workshop.name',
      dueDate: 'duedate',
      vdcDueDate: 'vdcduedate',
      fabricationStartDate: 'fabricationstartdate',
    };

    const normalized = field.trim();
    const mappedField = fieldMappings[normalized] || normalized.toLowerCase();
    return isWorkPackageSortFieldKey(mappedField) ? mappedField : null;
  }

  onSelectionChanged(event: any): void {
    const selectedWPItems = event?.addedItems ?? [];
    const selected = selectedWPItems.length === 1 ? (selectedWPItems[0] as IWorkPackage) : null;
    this.selectedItem.set(selected);
    this.selectedWorkPackageChange.emit(selected);
  }

  onItemClick($event: any): void {
    const clickedItem = $event?.itemData ?? null;
    //console.log('clicked wp', clickedItem);
  }
}
