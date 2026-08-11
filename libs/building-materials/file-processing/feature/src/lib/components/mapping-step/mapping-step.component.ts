import {
  Component,
  computed,
  DestroyRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { DxDataGridModule, DxTagBoxModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { LoadOptions } from 'devextreme/data';
import {
  IGNORE_TARGET_FIELD,
  MAPPING_STEP_ORIGIN_ICON,
  CONFIDENCE_THRESHOLDS,
  MappingField,
  MappingOrigin,
  MappingStepStatus,
  TargetField,
  ConfidenceLevel,
  ToastNotificationType,
  FileProcessingStepStrategy,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, race, take } from 'rxjs';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';
import { ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';

type DropdownItem = TargetField & { confidence?: number };

@Component({
  selector: 'mep-mapping-step',
  imports: [DxDataGridModule, DxTagBoxModule, SampleValuesOverflowDirective, ModusWcIcon, ModusWcTooltip],
  templateUrl: './mapping-step.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./mapping-step.component.scss'],
})
export class MappingStepComponent implements FileProcessingStepStrategy, OnInit, OnDestroy, CanComponentDeactivate {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly toastService = inject(FileProcessingToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly navigationService = inject(FileProcessingNavigationService);
  private readonly stepLoadingService = inject(FileProcessingStepLoadingService);
  private readonly permissionService = inject(FileProcessingPermissionService);

  readonly isReadOnly = this.permissionService.isReadOnly;

  private readonly mappingStatusCounts = toSignal(this.fileProcessingFacade.mappingStatusCounts$, {
    initialValue: { mapped: 0, unmapped: 0, ignored: 0 },
  });
  private readonly unmappedRequiredFields = toSignal(this.fileProcessingFacade.unmappedRequiredFields$, {
    initialValue: [],
  });
  private readonly unmappedRequiredCount = computed(() => this.unmappedRequiredFields().length);
  private readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$, { initialValue: null });
  private readonly _statusFilter = signal<Set<string>>(new Set());
  readonly statusFilter = this._statusFilter.asReadonly();

  onFilterToggle(status: string): void {
    const next = new Set(this._statusFilter());
    next.has(status) ? next.delete(status) : next.add(status);
    this._statusFilter.set(next);
  }

  readonly isSaving = signal(false);

  readonly isContinueDisabled = computed(
    () => this.isSaving() || this.mappingStatusCounts().unmapped > 0 || this.unmappedRequiredCount() > 0
  );
  readonly hasDraftSave = signal(true);

  onContinue(): void {
    this.isSaving.set(true);
    this.fileProcessingFacade.saveAndConfirmFileMapping();
  }

  onSaveDraft(): void {
    this.fileProcessingFacade.saveFileMapping();
  }

  private readonly hasMappingChanged = toSignal(this.fileProcessingFacade.hasMappingChanged$, { initialValue: false });

  private readonly originalFileMapping = toSignal(this.fileProcessingFacade.originalFileMapping$);
  private readonly fileMapping = toSignal(this.fileProcessingFacade.fileMapping$);
  readonly mappingRows = computed(() =>
    (this.fileMapping()?.mappings ?? []).map((row) => ({
      ...row,
      targetFields: row.ignored ? [IGNORE_TARGET_FIELD.name] : row.targetFields,
    }))
  );
  readonly filteredMappingRows = computed(() => {
    const rows = this.mappingRows();
    const filter = this._statusFilter();
    if (filter.size === 0) {
      return rows;
    }
    return rows.filter((row) => filter.has(this.getStatus(row) as MappingStepStatus));
  });
  readonly defaultTargetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });

  readonly mappingOrigin = MappingOrigin;
  readonly MAPPING_STEP_ORIGIN_ICON = MAPPING_STEP_ORIGIN_ICON;
  readonly mappingStepStatus = MappingStepStatus;
  readonly IGNORE_TARGET_FIELD = IGNORE_TARGET_FIELD;

  private readonly rowDropdownGroupsMap = computed(() => {
    const defaults = this.defaultTargetFields();
    const defaultsByName = new Map(defaults.map((field) => [field.name, field]));
    return new Map(
      (this.originalFileMapping()?.mappings ?? []).map((row) => [
        row.sourceField,
        this.buildRowDropdownGroups(row, defaults, defaultsByName),
      ])
    );
  });

  readonly rowDropdownItemsMap = computed(() => {
    const map = new Map<string, DataSource>();
    for (const [sourceField, groups] of this.rowDropdownGroupsMap()) {
      map.set(sourceField, this.buildRowDropdownDataSource(groups));
    }
    return map;
  });

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasMappingChanged()) {
      event.preventDefault();
    }
  }

  canDeactivate(): boolean {
    if (this.navigationService.skipGuard()) {
      return true;
    }
    if (!this.hasMappingChanged()) {
      return true;
    }
    return window.confirm('You have unsaved changes. Are you sure you want to leave?');
  }

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);
    this.navigationService.resetSkipGuard();
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? '';
    this.fileProcessingFacade.getTargetFields(fileId);
    this.fileProcessingFacade.getFileMapping(fileId);

    forkJoin([
      race(this.fileProcessingFacade.getTargetFieldsSuccess$, this.fileProcessingFacade.getTargetFieldsFailure$).pipe(
        take(1)
      ),
      race(this.fileProcessingFacade.getFileMappingSuccess$, this.fileProcessingFacade.getFileMappingFailure$).pipe(
        take(1)
      ),
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.stepLoadingService.markLoaded());

    this.fileProcessingFacade.confirmSaveFileMappingSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.registry.notifySuccess();
    });

    this.fileProcessingFacade.saveFileMappingSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.router.navigate(['/file-processing/dashboard']);
      const fileName = this.fileProcessingJob()?.fileName ?? 'file';
      this.toastService.show({ message: `Job ${fileName} was saved.`, type: ToastNotificationType.Success });
    });

    this.fileProcessingFacade.saveFileMappingFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });

    this.fileProcessingFacade.confirmSaveFileMappingFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });
  }

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
    this.fileProcessingFacade.clearFileMapping();
  }

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingStepStatus.Ignored;
    }

    return rowData.targetFields?.length > 0 ? MappingStepStatus.Mapped : MappingStepStatus.Unmapped;
  };

  getConfidenceClass(confidence: number): ConfidenceLevel {
    if (confidence >= CONFIDENCE_THRESHOLDS.HIGH) {
      return ConfidenceLevel.High;
    }

    if (confidence >= CONFIDENCE_THRESHOLDS.MEDIUM) {
      return ConfidenceLevel.Medium;
    }

    return ConfidenceLevel.Low;
  }

  removeTag(sourceField: string, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    const rowIndex = this.mappingRows().findIndex((r) => r.sourceField === sourceField);
    if (rowIndex === -1) {
      return;
    }
    const newTargetFields = this.mappingRows()[rowIndex].targetFields.filter((f) => f !== tagValue);
    this.applyRowChanges(sourceField, rowIndex, newTargetFields);
  }

  onTagBoxClosed(event: { component: { blur(): void } }): void {
    event.component.blur();
  }

  getTargetFieldData(sourceField: string, targetFieldName: string): DropdownItem | null {
    const groups = this.rowDropdownGroupsMap().get(sourceField);
    if (!groups) {
      return null;
    }
    for (const group of groups) {
      const field = group.items.find((item) => item.name === targetFieldName);
      if (field) {
        return field;
      }
    }
    return null;
  }

  onTargetFieldsChanged(sourceField: string, value: string[]): void {
    const rowIndex = this.mappingRows().findIndex((r) => r.sourceField === sourceField);
    if (rowIndex === -1) {
      return;
    }
    const currentFields = this.mappingRows()[rowIndex].targetFields;
    if (value.length === currentFields.length && value.every((v) => currentFields.includes(v))) {
      return;
    }
    const newTargetFields = this.resolveTargetFields(currentFields, value);
    this.applyRowChanges(sourceField, rowIndex, newTargetFields);
  }

  private applyRowChanges(sourceField: string, rowIndex: number, newTargetFields: string[]): void {
    const changes = {
      targetFields: newTargetFields,
      origin: this.getMappedByOrigin(sourceField, newTargetFields),
      ignored: newTargetFields.includes(IGNORE_TARGET_FIELD.name),
    };
    this.fileProcessingFacade.updateMappingRow(rowIndex, changes);
  }

  private buildRowDropdownGroups(row: MappingField, defaults: TargetField[], defaultsByName: Map<string, TargetField>) {
    const suggestedFields = row.suggestedTargetFields ?? [];
    const aiNames = new Set(suggestedFields.map((s) => s.name));
    const aiSuggested = suggestedFields.map((s) => ({
      ...s,
      required: defaultsByName.get(s.name)?.required ?? false,
    }));
    const nonSuggested = defaults.filter((field) => !aiNames.has(field.name)).map((field) => ({ ...field }));

    return [
      { key: '', items: [{ ...IGNORE_TARGET_FIELD }] },
      ...(aiSuggested.length > 0 ? [{ key: 'Suggested', items: aiSuggested }] : []),
      { key: '', items: nonSuggested },
    ];
  }

  private buildRowDropdownDataSource(groups: { key: string; items: DropdownItem[] }[]): DataSource {
    const itemsByKey = new Map(groups.flatMap((g) => g.items.map((item) => [item.name, item])));
    const nonIgnoreGroups = groups
      .map((g) => ({ ...g, items: g.items.filter((item) => item.name !== IGNORE_TARGET_FIELD.name) }))
      .filter((g) => g.items.length > 0);

    const store = new CustomStore<DropdownItem, string>({
      load: (loadOptions: LoadOptions) => {
        const searchValue = loadOptions.searchValue ?? '';
        if (!searchValue) {
          return groups;
        }

        const lower = searchValue.toLowerCase();
        const matchedGroups = nonIgnoreGroups
          .map((g) => ({ ...g, items: g.items.filter((item) => item.name.toLowerCase().includes(lower)) }))
          .filter((g) => g.items.length > 0);

        return matchedGroups.length === 0 ? [] : [{ key: '', items: [{ ...IGNORE_TARGET_FIELD }] }, ...matchedGroups];
      },
      byKey: (key: string) => Promise.resolve(itemsByKey.get(key) ?? { name: key, required: false }),
    });

    return new DataSource({ store });
  }

  private resolveTargetFields(currentFields: string[], newValue: string[]): string[] {
    const wasIgnored = currentFields.includes(IGNORE_TARGET_FIELD.name);
    const hasIgnore = newValue.includes(IGNORE_TARGET_FIELD.name);

    if (!wasIgnored && hasIgnore) {
      return [IGNORE_TARGET_FIELD.name];
    }

    if (wasIgnored && newValue.length > 1) {
      return newValue.filter((value) => value !== IGNORE_TARGET_FIELD.name);
    }

    return [...newValue];
  }

  private getMappedByOrigin(sourceField: string, newTargetFields: string[]): MappingOrigin | null {
    if (newTargetFields.length === 0) {
      return null;
    }

    if (newTargetFields.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingOrigin.Manual;
    }

    const originalRow = this.originalFileMapping()?.mappings.find((r) => r.sourceField === sourceField);
    const originalFields = originalRow?.targetFields ?? [];
    const originalOrigin = originalRow?.origin;

    const isSameAsOriginal =
      newTargetFields.length === originalFields.length && newTargetFields.every((f) => originalFields.includes(f));

    if (isSameAsOriginal && originalOrigin === MappingOrigin.Ai) {
      return MappingOrigin.Ai;
    }

    if (isSameAsOriginal && originalOrigin === MappingOrigin.Dictionary) {
      return MappingOrigin.Dictionary;
    }

    return MappingOrigin.Manual;
  }
}
