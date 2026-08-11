import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { FabuiLayoutComponent, FabuiModusWcModal, FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';
import {
  WorkPackageSecondaryListComponent,
  WorkPackageEditorComponent,
} from '@hcworkspace/fabui/work-packages/feature';
import {
  SearchCriteria,
  WORKPACKAGE_KEYWORD_SEARCH_FIELDS,
  IWorkPackage,
} from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { Project } from '@hcworkspace/fabui/projects/models';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModeSettingsViewer3dComponent } from '../mode-settings-viewer-3d/mode-settings-viewer-3d.component';
import { FabuiDropdownListSortComponent, IFabuiSortStateItem } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-work-package-list-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoModule,
    NgTemplateOutlet,
    FabuiLayoutComponent,
    FabuiModusWcModal,
    FabuiModusWcText,
    WorkPackageSecondaryListComponent,
    WorkPackageEditorComponent,
    ModeSettingsViewer3dComponent,
    ModusWcButton,
    ModusWcIcon,
    FabuiDropdownListSortComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list-panel.component.html',
  styleUrls: ['./work-package-list-panel.component.scss'],
})
export class WorkPackageListPanelComponent {
  private readonly workPackagesFacade = inject(WorkPackagesFacade);

  readonly project = input<Project | null>(null);
  readonly projectId = computed(() => this.project()?.id ?? null);
  readonly projectName = computed(() => this.project()?.name ?? null);

  readonly workPackageSortFields = [
    { key: 'name', label: 'Name' },
    { key: 'duedate', label: 'Date' },
    { key: 'createdat', label: 'Created' },
    { key: 'status', label: 'Status' },
  ];

  readonly workPackageSortState = signal<IFabuiSortStateItem[]>([]);

  onWorkPackageSortChange(state: IFabuiSortStateItem[]): void {
    this.workPackageSortState.set(state);
  }

  //--- immediate value for the input's own display; search requests are driven by the debounced value below
  //--- so fast typing doesn't trigger a reload per keystroke and drop/overlap requests.
  readonly workPackageSearchValue = signal('');
  private readonly workPackageSearchInput$ = new Subject<string>();
  private readonly debouncedWorkPackageSearchValue = toSignal(
    this.workPackageSearchInput$.pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' }
  );
  readonly workPackageSearchCriteria = computed((): SearchCriteria | undefined => {
    const value = this.debouncedWorkPackageSearchValue().trim();
    return value ? { keyword: { value, fields: [...WORKPACKAGE_KEYWORD_SEARCH_FIELDS] } } : undefined;
  });

  onWorkPackageSearchChange(value: string): void {
    this.workPackageSearchValue.set(value);
    this.workPackageSearchInput$.next(value);
  }

  readonly paginationTotal = signal(0);

  //---
  readonly editorOpen = signal(false);
  readonly editorIsDirty = signal(false);
  readonly listSelectedWorkPackage = signal<IWorkPackage | null>(null);
  readonly actionWorkPackage = signal<IWorkPackage | null>(null);

  readonly cancelEditConfirmOpen = signal(false);
  readonly deleteConfirmOpen = signal(false);
  readonly pendingDeleteWorkPackage = signal<IWorkPackage | null>(null);
  readonly pendingEditWorkPackage = signal<IWorkPackage | null>(null);
  readonly pendingAction = signal<(() => void) | null>(null);

  constructor() {
    // When the editor closes, always reset dirty state and any stale pending-navigation
    // context so no spurious confirmation can appear the next time it opens.
    effect(() => {
      if (!this.editorOpen()) {
        this.editorIsDirty.set(false);
        this.pendingEditWorkPackage.set(null);
        this.pendingAction.set(null);
      }
    });
  }

  onFocusWorkPackage(workPackage: IWorkPackage): void {
    this.actionWorkPackage.set(workPackage);
    //console.log('focus wp', workPackage);
  }

  onAddWorkPackageClick(): void {
    if (this.editorIsDirty() && this.editorOpen()) {
      this.pendingAction.set(() => this.doAddWorkPackageClick());
      this.cancelEditConfirmOpen.set(true);
      return;
    }
    this.doAddWorkPackageClick();
  }

  private doAddWorkPackageClick(): void {
    this.actionWorkPackage.set(null);
    this.editorOpen.set(true);
  }

  onEditWorkPackage(workPackage: IWorkPackage): void {
    if (this.editorIsDirty() && this.editorOpen()) {
      this.pendingEditWorkPackage.set(workPackage);
      this.cancelEditConfirmOpen.set(true);
      return;
    }
    this.actionWorkPackage.set(workPackage);
    this.editorOpen.set(true);
  }

  onDeleteWorkPackage(workPackage: IWorkPackage): void {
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

  onListSelectedWorkPackageChange(workPackage: IWorkPackage | null): void {
    this.listSelectedWorkPackage.set(workPackage);
  }

  onEditorSaved(): void {
    this.actionWorkPackage.set(null);
    this.editorIsDirty.set(false);
    this.editorOpen.set(false);
  }

  onEditorCancel(): void {
    if (this.editorIsDirty()) {
      this.cancelEditConfirmOpen.set(true);
    } else {
      this.actionWorkPackage.set(null);
      this.editorOpen.set(false);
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
    const pendingWorkPackage = this.pendingEditWorkPackage();
    const pendingAction = this.pendingAction();
    this.pendingEditWorkPackage.set(null);
    this.pendingAction.set(null);
    if (pendingWorkPackage) {
      this.actionWorkPackage.set(pendingWorkPackage);
      this.editorOpen.set(true);
    } else if (pendingAction) {
      pendingAction();
    } else {
      this.actionWorkPackage.set(null);
      this.editorOpen.set(false);
    }
  }
}
