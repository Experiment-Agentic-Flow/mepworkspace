import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  effect,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import {
  IWorkPackage,
  SearchCriteria,
  SearchWorkPackagesRequest,
  SortField,
  SortOrder,
  WorkPackageSortFieldKey,
  isWorkPackageSortFieldKey,
} from '@hcworkspace/fabui/work-packages/models';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data/load_options';
import { filter, firstValueFrom, map, skipWhile, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-work-package-list',
  standalone: true,
  imports: [CommonModule, TranslocoModule, DxDataGridModule, ModusWcButton, ModusWcIcon, ModusWcBadge, FabuiModusWcModal],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list.component.html',
  styleUrls: ['./work-package-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageListComponent {
  private readonly workPackagesFacade = inject(WorkPackagesFacade);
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
  @ViewChild(DxDataGridComponent) private dataGrid?: DxDataGridComponent;

  public readonly createClick = output<void>();
  public readonly editClick = output<IWorkPackage>();
  public readonly deleteClick = output<IWorkPackage>();
  public readonly showProjectColumn = input(true);
  public readonly projectId = input<string | null>(null);
  public readonly loading = signal(false);
  public readonly totalCount = signal(0);
  public readonly error = signal<string | null>(null);
  public readonly deleteConfirmOpen = signal(false);
  public readonly pendingDeleteWorkPackage = signal<IWorkPackage | null>(null);

  readonly showColumnChooser = input(false);
  readonly viewMode = input<'table' | 'group'>('table');
  readonly searchCriteria = input<SearchCriteria | undefined>(undefined);

  public readonly remoteOperations = {
    paging: true,
    sorting: true,
    filtering: true,
  };

  public readonly storageKey = computed(() => {
    const currentProjectId = this.projectId();
    return this.showProjectColumn() || !currentProjectId
      ? 'fabui-wp-main-grid'
      : `fabui-wp-project-grid-${currentProjectId}`;
  });
  private readonly pageSize = 25;
  private readonly maxPageSize = 5000;

  constructor() {
    this.workPackagesFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe((err) => this.error.set(typeof err === 'string' ? err : null));

    this.workPackagesFacade.deleteWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.dataGrid?.instance?.refresh();
    });

    this.workPackagesFacade.createWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      const refreshed = this.dataGrid?.instance?.refresh();
      if (refreshed && workPackage?.id) {
        const id = workPackage.id;
        void refreshed.then(() => {
          this.dataGrid?.instance?.option("focusedRowKey", id);
          //--- enabled focusedRowEnabled and autoNavigateToFocusedRow to true in the html file
          //--- this will navigate to the newly created or edited work package
          //--- navigateToRow(id) is another way to do it but it needs some css highlighting to be implemented, so we are using the focusedRowKey option instead
          //--- keep this code commented out for now, in case we want to use it in the future
          //this.dataGrid?.instance?.navigateToRow(id);
        });
      }
    });

    this.workPackagesFacade.updateWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      const refreshed = this.dataGrid?.instance?.refresh();
      if (refreshed && workPackage?.id) {
        const id = workPackage.id;
        void refreshed.then(() => {
          this.dataGrid?.instance?.option("focusedRowKey", id);
          //--- enabled focusedRowEnabled and autoNavigateToFocusedRow to true in the html file
          //--- this will navigate to the newly created or edited work package
          //--- navigateToRow(id) is another way to do it but it needs some css highlighting to be implemented, so we are using the focusedRowKey option instead
          //--- keep this code commented out for now, in case we want to use it in the future
          //this.dataGrid?.instance?.navigateToRow(id);
        });
      }
    });

    effect(() => {
      // Re-read searchCriteria so Angular tracks it as a dependency,
      // then reset caches and reload whenever it changes.
      void this.searchCriteria();
      this.inFlightRequestKey = null;
      this.inFlightPromise = null;
      this.dataGrid?.instance?.refresh();
    });

    effect(() => {
      const showColumnChooser = this.showColumnChooser();
      if (this.dataGrid?.instance) {
        this.dataGrid?.instance?.showColumnChooser();
        /* DevExtreme's DataGrid does not provide a method to check if the column chooser is currently visible
           If DevExtreme adds a method to check the visibility of the column chooser in the future, we can use this code for toggle functionality.
        if (showColumnChooser) {
          this.dataGrid?.instance?.showColumnChooser();
        } else {
          this.dataGrid?.instance?.hideColumnChooser();
        }
        */
      }
    });
  }

  public readonly workPackagesDataSource = new CustomStore({
    key: 'id',
    load: async (loadOptions: LoadOptions) => {
      const request = this.buildSearchRequest(loadOptions);
      const currentProjectId = this.projectId();
      const requestKey = this.buildRequestKey(request, this.showProjectColumn(), currentProjectId);

      if (this.inFlightPromise && this.inFlightRequestKey === requestKey) {
        return this.inFlightPromise;
      }

      const loadPromise = (async () => {
        this.loading.set(true);

        try {
          if (!this.showProjectColumn() && currentProjectId) {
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

          this.totalCount.set(pagination?.totalItems ?? 0);

          return {
            data: workPackages ?? [],
            totalCount: pagination?.totalItems ?? 0,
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
    this.dataGrid?.instance?.refresh();
  }

  public onEditClick(workPackage: IWorkPackage): void {
    this.editClick.emit(workPackage);
  }

  public onDeleteClick(workPackage: IWorkPackage): void {
    if (!workPackage?.id) {
      return;
    }

    this.pendingDeleteWorkPackage.set(workPackage);
    this.deleteConfirmOpen.set(true);
  }

  public onDeleteCancel(): void {
    this.deleteConfirmOpen.set(false);
    this.pendingDeleteWorkPackage.set(null);
  }

  public onDeleteConfirm(): void {
    const workPackage = this.pendingDeleteWorkPackage();
    this.deleteConfirmOpen.set(false);

    if (!workPackage?.id) {
      this.pendingDeleteWorkPackage.set(null);
      return;
    }

    this.workPackagesFacade.deleteWorkPackage(workPackage.id, 'work-packages.work-package-delete');
    this.deleteClick.emit(workPackage);
    this.pendingDeleteWorkPackage.set(null);
  }

  public getPendingDeletePackageDisplayId(): string {
    const workPackage = this.pendingDeleteWorkPackage();
    return workPackage?.name ?? workPackage?.id ?? '';
  }

  public readonly getProjectName = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.name ?? this.emptyValue;

  public readonly getProjectColor = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.color ?? 'transparent';

  public readonly getPackageId = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.name ?? this.emptyValue;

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
      case 'draft':
        return 'tertiary';
      case 'ready':
        return 'primary';
      case 'in-progress':
        return 'warning';
      case 'at-risk':
        return 'danger';
      case 'complete':
        return 'success';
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
    return this.statusMetaMap()[key]?.label ?? rawValue;
  }

  private normalizeStatusKey(status: string | null | undefined): string {
    return (status ?? '')
      .trim()
      .toLowerCase();
  }

  private buildRequestKey(
    request: SearchWorkPackagesRequest,
    showProjectColumn: boolean,
    projectId: string | null
  ): string {
    return JSON.stringify({
      request,
      showProjectColumn,
      projectId: showProjectColumn ? null : (projectId ?? null),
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
    const search = this.searchCriteria();

    return {
      ...(search ? { search } : {}),
      pagination: {
        pageIndex,
        pageSize,
      },
      sort,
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
}
