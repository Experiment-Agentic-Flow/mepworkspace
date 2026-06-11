import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  computed,
  inject,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { STATUS_CONFIG, IWorkPackage, SearchWorkPackagesRequest, SortField, SortOrder, WorkPackageSortFieldKey, isWorkPackageSortFieldKey } from '@hcworkspace/fabui/work-packages/model';
import { FabuiDxDataGridWrapperComponent, FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data/load_options';
import { filter, firstValueFrom, map, skipWhile, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'fabui-work-packages-grid',
  standalone: true,
  imports: [CommonModule, TranslocoModule, DxDataGridModule, FabuiDxDataGridWrapperComponent, FabuiModusWcModal],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages-grid.component.html',
  styleUrls: ['./work-packages-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesGridComponent implements OnDestroy {
  private readonly workPackagesFacade = inject(WorkPackagesFacade);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly ngZone = inject(NgZone);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly emptyValue = '\u2014';
  private readonly statusLookup: Record<string, typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG]> = Object.fromEntries(
    Object.entries(STATUS_CONFIG).map(([k, v]) => [this.normalizeStatusKey(k), v])
  );

  private inFlightRequestKey: string | null = null;
  private inFlightPromise: Promise<{ data: IWorkPackage[]; totalCount: number }> | null = null;
  @ViewChild(DxDataGridComponent) private dataGrid?: DxDataGridComponent;
  private hoveredRowElement: HTMLElement | null = null;
  private floatingActionsHovered = false;
  private hideFloatingTimer: ReturnType<typeof setTimeout> | null = null;
  private floatingScrollTarget: HTMLElement | null = null;

  public readonly createClick = output<void>();
  public readonly editClick = output<IWorkPackage>();
  public readonly deleteClick = output<IWorkPackage>();
  public readonly showProjectColumn = input(true);
  public readonly projectId = input<string | null>(null);
  public readonly loading = signal(false);
  public readonly totalCount = signal(0);
  public readonly error = signal<string | null>(null);
  public readonly hoveredRow = signal<IWorkPackage | null>(null);
  public readonly hoveredRowTop = signal(0);
  public readonly hoveredRowHeight = signal(0);
  public readonly deleteConfirmOpen = signal(false);
  public readonly pendingDeleteWorkPackage = signal<IWorkPackage | null>(null);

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
  private readonly onFloatingScroll = (): void => this.updateFloatingOverlayPosition();

  constructor() {
    this.workPackagesFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe((err) => this.error.set(typeof err === 'string' ? err : null));

    this.workPackagesFacade.deleteWorkPackageSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.inFlightRequestKey = null;
        this.inFlightPromise = null;
        this.dataGrid?.instance?.refresh();
      });

    // Setup floating overlay scroll sync after grid is rendered.
    setTimeout(() => this.setupFloatingOverlayScrollSync(), 0);
  }

  ngOnDestroy(): void {
    this.cleanupFloatingOverlayScrollSync();
    if (this.hideFloatingTimer) {
      clearTimeout(this.hideFloatingTimer);
    }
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
            this.workPackagesFacade.getWorkPackagesByProject(currentProjectId, request, 'work-packages.work-package-list');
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

  public onRowPrepared(event: { rowType?: string; data?: IWorkPackage; rowElement?: HTMLElement }): void {
    if (event.rowType !== 'data' || !event.data || !event.rowElement) {
      return;
    }

    const rowElement = event.rowElement;
    const workPackage = event.data;

    this.ngZone.runOutsideAngular(() => {
      rowElement.onmouseenter = () => {
        if (this.hideFloatingTimer) {
          clearTimeout(this.hideFloatingTimer);
          this.hideFloatingTimer = null;
        }

        this.hoveredRowElement = rowElement;
        this.ngZone.run(() => {
          this.hoveredRow.set(workPackage);
          this.updateFloatingOverlayPosition();
        });
      };

      rowElement.onmouseleave = () => {
        this.scheduleHideFloating();
      };
    });
  }

  public onFloatingActionsEnter(): void {
    this.floatingActionsHovered = true;
    if (this.hideFloatingTimer) {
      clearTimeout(this.hideFloatingTimer);
      this.hideFloatingTimer = null;
    }
  }

  public onFloatingActionsLeave(): void {
    this.floatingActionsHovered = false;
    this.scheduleHideFloating();
  }

  public getStatusLabel(workPackage: IWorkPackage): string {
    const config = this.getStatusConfig(workPackage.status);
    return config?.label ?? workPackage.status ?? 'Unknown';
  }

  public getStatusBackgroundColor(workPackage: IWorkPackage): string {
    const config = this.getStatusConfig(workPackage.status);
    return config?.color ?? 'var(--fab-color-text-secondary, #6a6e79)';
  }

  public getStatusTextColor(workPackage: IWorkPackage): string {
    const config = this.getStatusConfig(workPackage.status);
    return config?.textColor ?? 'var(--fab-color-text-secondary, #6a6e79)';
  }

  public readonly getProjectName = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.name ?? this.emptyValue;

  public readonly getProjectColor = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.project?.color ?? 'transparent';

  public readonly getPackageId = (workPackage: IWorkPackage | null | undefined): string => workPackage?.name ?? this.emptyValue;

  public readonly getWorkshopSlug = (workPackage: IWorkPackage | null | undefined): string =>
    workPackage?.workshop?.name ?? this.emptyValue;

  public readonly getWorkAreaSlug = (_workPackage: IWorkPackage | null | undefined): string => this.emptyValue;

  public readonly getMaterialTypes = (_workPackage: IWorkPackage | null | undefined): string => this.emptyValue;

  public readonly getQuantity = (workPackage: IWorkPackage | null | undefined): number | string => {
    const total = (workPackage?.assemblies?.length ?? 0) + (workPackage?.looseParts?.length ?? 0);
    return total > 0 ? total : this.emptyValue;
  };

  public readonly getProgressPercent = (_workPackage: IWorkPackage | null | undefined): number => 0;

  public truncateText(value: string | null | undefined, maxLength = 20): string {
    if (!value) {
      return this.emptyValue;
    }

    return value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;
  }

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

  private getStatusConfig(status: string | null | undefined): typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG] | null {
    const key = this.normalizeStatusKey(status);
    return key ? (this.statusLookup[key] ?? null) : null;
  }

  private setupFloatingOverlayScrollSync(): void {
    this.cleanupFloatingOverlayScrollSync();

    const host = this.elementRef.nativeElement;
    const scrollTarget = host.querySelector('.dx-datagrid-rowsview .dx-scrollable-container') as HTMLElement | null;

    if (scrollTarget) {
      this.floatingScrollTarget = scrollTarget;
      this.floatingScrollTarget.addEventListener('scroll', this.onFloatingScroll, { passive: true });
    }
  }

  private cleanupFloatingOverlayScrollSync(): void {
    if (this.floatingScrollTarget) {
      this.floatingScrollTarget.removeEventListener('scroll', this.onFloatingScroll);
      this.floatingScrollTarget = null;
    }
  }

  private updateFloatingOverlayPosition(): void {
    const rowElement = this.hoveredRowElement;
    const container = this.elementRef.nativeElement.querySelector('.work-packages-page__grid') as HTMLElement | null;

    if (!rowElement || !container) {
      return;
    }

    const rowRect = rowElement.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    this.hoveredRowTop.set(rowRect.top - containerRect.top);
    this.hoveredRowHeight.set(rowRect.height);
    this.changeDetectorRef.markForCheck();
  }

  private scheduleHideFloating(): void {
    if (this.hideFloatingTimer) {
      clearTimeout(this.hideFloatingTimer);
      this.hideFloatingTimer = null;
    }

    this.hideFloatingTimer = setTimeout(() => {
      if (!this.floatingActionsHovered) {
        this.hoveredRow.set(null);
        this.hoveredRowElement = null;
        this.changeDetectorRef.markForCheck();
      }
      this.hideFloatingTimer = null;
    }, 80);
  }

  private normalizeStatusKey(status: string | null | undefined): string {
    return (status ?? '')
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, ' ');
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

    return {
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

      return [{
        field: normalizedField,
        order: 'asc' as SortOrder,
      }];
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

    return [{
      field: normalizedField,
      order: (firstSort.desc ? 'desc' : 'asc') as SortOrder,
    }];
  }

  private normalizeSortField(field: string): WorkPackageSortFieldKey | null {
    const fieldMappings: Record<string, string> = {
      'name': 'name',
      'project.name': 'project.name',
      'status': 'status',
      'workshop.name': 'workshop.name',
      'dueDate': 'duedate',
      'vdcDueDate': 'vdcduedate',
      'fabricationStartDate': 'fabricationstartdate',
    };

    const normalized = field.trim();
    const mappedField = fieldMappings[normalized] || normalized.toLowerCase();
    return isWorkPackageSortFieldKey(mappedField) ? mappedField : null;
  }
}
