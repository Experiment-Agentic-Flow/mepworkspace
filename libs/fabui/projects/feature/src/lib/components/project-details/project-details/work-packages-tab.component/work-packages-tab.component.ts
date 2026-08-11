import { Component, DestroyRef, computed, inject, signal, input, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  FilterGroup,
  IWorkPackage,
  KeywordSearchField,
  SearchCriteria,
  WORKPACKAGE_KEYWORD_SEARCH_FIELDS,
} from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { FabuiLayoutComponent, FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickList, PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { featureScopeFactory } from '../../../../transloco.scope';
import { WorkPackageListComponent, WorkPackageListControlsComponent } from '@hcworkspace/fabui/work-packages/feature';

@Component({
  selector: 'fabui-work-packages-tab',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    WorkPackageListControlsComponent,
    WorkPackageListComponent,
    FabuiLayoutComponent,
    FabuiModusWcModal,
    ModusWcButton,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages-tab.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./work-packages-tab.component.scss'],
})
export class WorkPackagesTabComponent {
  private readonly defaultSearchFields: KeywordSearchField[] = [
    ...WORKPACKAGE_KEYWORD_SEARCH_FIELDS.filter(
      (f): f is KeywordSearchField =>
        f === 'name' || f === 'description' || f === 'project.name' || f === 'workshop.name'
    ),
  ];

  private readonly destroyRef = inject(DestroyRef);
  private readonly pickListFacade = inject(PickListFacade);
  private readonly workPackagesFacade = inject(WorkPackagesFacade);

  readonly projectId = input<string | null>(null);
  readonly showProjectColumn = computed(() => this.projectId() === null);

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

  readonly searchTerm = signal('');
  readonly debouncedSearchTerm = signal('');
  readonly searchFields = signal<KeywordSearchField[]>([...this.defaultSearchFields]);
  readonly paginationLoaded = signal(0);
  readonly paginationTotal = signal(0);
  readonly showColumnChooser = signal<boolean>(false);
  private readonly _selectedWorkPackage = signal<IWorkPackage | null>(null);
  readonly selectedWorkPackage = this._selectedWorkPackage.asReadonly();
  readonly deleteConfirmOpen = signal(false);
  readonly pendingDeleteWorkPackage = signal<IWorkPackage | null>(null);
  readonly filterGroup = signal<FilterGroup | undefined>(undefined);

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

    toObservable(this.searchTerm)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.debouncedSearchTerm.set(value));
  }

  onCreateClick(): void {
    this._selectedWorkPackage.set(null);
  }

  onEditClick(workPackage: IWorkPackage): void {
    this._selectedWorkPackage.set(workPackage);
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
}
