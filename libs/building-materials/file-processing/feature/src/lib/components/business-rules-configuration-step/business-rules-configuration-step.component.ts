import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  signal,
  inject,
  OnInit,
  OnDestroy,
  computed,
  DestroyRef,
  effect,
  viewChild,
  HostListener,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  DxDataGridModule,
  DxSelectBoxComponent,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import {
  CalculationSourceField,
  DATA_TYPE_LABELS,
  FileProcessingStepStrategy,
  ToastNotificationType,
  BusinessRuleSidebarMode,
  SIDEBAR_MODE,
} from '@hcworkspace/building-materials/file-processing/model';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';
import { TextOverflowDirective } from '../../directives/text-overflow.directive';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { race, take } from 'rxjs';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';
import { FileProcessingStepStateService } from '../../services/file-processing-step-state.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { TargetFieldDropdownComponent } from '../target-field-dropdown/target-field-dropdown.component';
import { UpdateDictionaryModalComponent } from '../update-dictionary-modal/update-dictionary-modal.component';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal.component';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Observable, Subject } from 'rxjs';
import { ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { BusinessRuleSidebarComponent } from '../business-rule-sidebar/business-rule-sidebar.component';

export const CREATE_NEW_FORMULA_VALUE = '__CREATE_NEW__';

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxTooltipModule,
    SampleValuesOverflowDirective,
    TextOverflowDirective,
    TargetFieldDropdownComponent,
    UpdateDictionaryModalComponent,
    ConfirmationModalComponent,
    ModusWcIcon,
    BusinessRuleSidebarComponent,
  ],
  templateUrl: './business-rules-configuration-step.component.html',
  styleUrls: ['./business-rules-configuration-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRulesConfigurationStepComponent
  implements FileProcessingStepStrategy, OnInit, OnDestroy, CanComponentDeactivate
{
  readonly updateDictionaryModal = viewChild(UpdateDictionaryModalComponent);
  private readonly deleteFormulaModal = viewChild('deleteFormulaModal', { read: ConfirmationModalComponent });
  private leaveConfirmation$: Subject<boolean> | null = null;
  private pendingDeleteFormulaTargetField: string | null = null;
  private pendingDeleteFormula: string | null = null;
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stepLoadingService = inject(FileProcessingStepLoadingService);
  protected readonly toastService = inject(FileProcessingToastService);
  private readonly permissionService = inject(FileProcessingPermissionService);
  private readonly stepStateService = inject(FileProcessingStepStateService);
  private readonly navigationService = inject(FileProcessingNavigationService);

  readonly isReadOnly = this.permissionService.isReadOnly;
  readonly isStepCompleted = this.stepStateService.isStepCompleted;

  private fileId: string | null = null;

  readonly isSaving = signal(false);
  private readonly isContinueMode: WritableSignal<boolean> = signal(false);
  readonly clearedRequiredFields = signal<Set<string>>(new Set());
  private readonly primaryKeyTargetFields = toSignal(this.fileProcessingFacade.primaryKeyTargetFields$, {
    initialValue: [],
  });
  readonly isContinueDisabled = computed(
    () =>
      this.isSaving() ||
      (this.isReadOnly() && !this.isStepCompleted()) ||
      (!this.isReadOnly() && (!this.primaryKeyTargetFields().length || !!this.pendingRows().length))
  );
  readonly hasDraftSave = signal(true);

  private readonly router = inject(Router);
  private readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$, { initialValue: null });

  readonly collapsedSampleValues = signal<Record<string, boolean>>({});
  readonly visibleValuesCount = signal<Record<string, number>>({});

  readonly sidebarOpen = signal<boolean>(false);
  readonly sidebarMode = signal<BusinessRuleSidebarMode>(SIDEBAR_MODE.CREATE);
  readonly sidebarTargetField = signal<string>('');
  readonly sidebarSourceFields = signal<CalculationSourceField[]>([]);
  readonly sidebarExistingFormula = signal<string | null>(null);
  readonly sidebarExistingDescription = signal<string | null>(null);

  private readonly calculations = toSignal(this.fileProcessingFacade.calculations$, { initialValue: [] });
  readonly targetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });
  private readonly addedRows = toSignal(this.fileProcessingFacade.addedCalculationRows$, { initialValue: [] });
  private readonly dismissedServerFields = toSignal(this.fileProcessingFacade.dismissedCalculationFields$, {
    initialValue: [],
  });
  private readonly hasBusinessRulesChanged = toSignal(this.fileProcessingFacade.hasBusinessRulesChanged$, {
    initialValue: false,
  });
  private readonly targetFieldMap = computed(() => new Map(this.targetFields().map((f) => [f.name, f])));

  readonly calculationChanges = toSignal(this.fileProcessingFacade.calculationChanges$);

  readonly dataTypeLabels = DATA_TYPE_LABELS;
  readonly calculationRows = computed(() => {
    const dismissed = new Set(this.dismissedServerFields());
    const targetFieldMap = this.targetFieldMap();
    const serverRows = (this.calculations() ?? [])
      .filter((r) => !dismissed.has(r.targetField))
      .map((r) => {
        const hasSource = !!r.sourceFields?.length;
        const hasFormula = !!r.formula;
        const hasMultipleSources = (r.sourceFields?.length ?? 0) > 1;
        const isPrimaryKeyEligible = targetFieldMap.get(r.targetField)?.primaryKeyEligible === true;
        return {
          ...r,
          isPending: false,
          needsBusinessRule: hasSource && !hasFormula,
          isRequiredRule: hasMultipleSources && !hasFormula,
          canDelete: !hasSource,
          requiresDeleteConfirmation: !hasSource && hasFormula,
          canTogglePk: hasSource && isPrimaryKeyEligible,
        };
      });
    const added = this.addedRows().map((r) => ({
      ...r,
      isPending: true,
      needsBusinessRule: false,
      isRequiredRule: true,
      isPrimaryKey: false,
      canDelete: true,
      requiresDeleteConfirmation: false,
      canTogglePk: false,
    }));
    const rows = [...serverRows, ...added].map((calculation) => {
      const formulaDropdownItems: { label: string; value: string; description: string | null; isCreate: boolean }[] =
        [];
      const variants = calculation.variants ?? [];
      for (const variant of variants) {
        formulaDropdownItems.push({
          label: variant.formula,
          value: variant.formula,
          description: variant.description,
          isCreate: false,
        });
      }
      formulaDropdownItems.push({
        label: 'Create New Business Rule',
        value: CREATE_NEW_FORMULA_VALUE,
        description: null,
        isCreate: true,
      });
      const selectedVariant = variants.find((v) => v.formula === calculation.formula);
      return {
        ...calculation,
        formulaDropdownItems,
        selectedFormulaDescription: selectedVariant?.description ?? null,
        extraFieldsTooltip: (calculation.sourceFields ?? [])
          .slice(1)
          .map((f: CalculationSourceField) => `${f.name}(${f.sampleValues.join(', ')})`)
          .join('\n'),
        hiddenSamplesTooltip: (visibleCount: number) =>
          (calculation.sourceFields?.[0]?.sampleValues ?? []).slice(visibleCount).join('\n'),
      };
    });
    const pkFields = this.primaryKeyTargetFields();
    return rows.sort((a, b) => {
      const pkDiff = Number(b.isPrimaryKey) - Number(a.isPrimaryKey);
      if (pkDiff !== 0) {
        return pkDiff;
      }
      if (a.isPrimaryKey && b.isPrimaryKey) {
        return pkFields.indexOf(b.targetField) - pkFields.indexOf(a.targetField);
      }
      return 0;
    });
  });

  readonly availableTargetFields = computed(() => {
    const usedNames = new Set(this.calculationRows().map((r) => r.targetField));
    return this.targetFields()
      .filter((f) => !usedNames.has(f.name))
      .map((f) => f.name)
      .sort((a, b) => a.localeCompare(b));
  });

  readonly addButtonDisabled = computed(() => this.availableTargetFields().length === 0);

  readonly pendingRows = computed(() => this.calculationRows().filter((r) => r.isPending || r.isRequiredRule));

  readonly pendingCount = computed(() => this.pendingRows().length);

  constructor() {
    effect(() => {
      this.fileProcessingFacade.setPendingCalculationFields(this.pendingRows().map((r) => r.targetField));
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasBusinessRulesChanged()) {
      event.preventDefault();
    }
  }

  canDeactivate(): boolean | Observable<boolean> {
    if (this.navigationService.skipGuard()) {
      return true;
    }
    if (!this.hasBusinessRulesChanged()) {
      return true;
    }
    return window.confirm('You have unsaved changes. Are you sure you want to leave?');
  }

  onLeaveConfirmation(confirmed: boolean): void {
    this.leaveConfirmation$?.next(confirmed);
    this.leaveConfirmation$?.complete();
    this.leaveConfirmation$ = null;
  }

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);
    this.navigationService.resetSkipGuard();
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? null;
    this.fileProcessingFacade.getCalculations(this.fileId);

    if (this.fileId) {
      this.fileProcessingFacade.getTargetFields(this.fileId);
    }

    race(this.fileProcessingFacade.getCalculationsSuccess$, this.fileProcessingFacade.getCalculationsFailure$)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.stepLoadingService.markLoaded());

    this.fileProcessingFacade.confirmCalculationsSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.registry.notifySuccess();
    });

    this.fileProcessingFacade.confirmCalculationsFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });

    this.fileProcessingFacade.getCalculationChangesSuccess$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ changes }) => {
        this.isSaving.set(false);
        if (changes.hasChanges) {
          this.updateDictionaryModal()?.openModal();
        } else {
          this.proceedWithConfirm();
        }
      });

    this.fileProcessingFacade.getCalculationChangesFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });

    this.fileProcessingFacade.saveCalculationsFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isContinueMode.set(false);
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });

    this.fileProcessingFacade.saveCalculationsSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.isContinueMode()) {
        this.isContinueMode.set(false);
        if (this.fileId) {
          this.fileProcessingFacade.getCalculationChanges(this.fileId);
        }
      } else {
        this.router.navigate(['/file-processing/dashboard']);
        const fileName = this.fileProcessingJob()?.fileName ?? 'file';
        this.toastService.show({ message: `Job ${fileName} was saved.`, type: ToastNotificationType.Success });
      }
    });

    this.fileProcessingFacade.deleteBusinessRuleSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const targetField = this.pendingDeleteFormulaTargetField;
      if (targetField && this.fileId) {
        this.fileProcessingFacade.getCalculations(this.fileId);
        this.toastService.show({
          fieldName: 'Business rule',
          message: ' was deleted',
          type: ToastNotificationType.Success,
        });
      }
      this.pendingDeleteFormulaTargetField = null;
      this.pendingDeleteFormula = null;
    });

    this.fileProcessingFacade.deleteBusinessRuleFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.pendingDeleteFormulaTargetField = null;
        this.pendingDeleteFormula = null;
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });
  }

  onContinue(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.isContinueMode.set(true);
      const excludedFields = this.dismissedServerFields();
      this.fileProcessingFacade.saveCalculations(this.fileId, excludedFields);
    }
  }

  onSaveDraft(): void {
    if (this.fileId) {
      this.isContinueMode.set(false);
      const excludedFields = this.dismissedServerFields();
      this.fileProcessingFacade.saveCalculations(this.fileId, excludedFields);
    }
  }

  onConfirmDictionaryUpdate(): void {
    this.proceedWithConfirm();
  }

  private proceedWithConfirm(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.confirmCalculations(this.fileId);
    }
  }

  togglePk(targetField: string): void {
    this.fileProcessingFacade.togglePrimaryKey(targetField);
  }

  addTargetField(fieldName: string): void {
    const field = this.targetFields().find((f) => f.name === fieldName);
    const dataType = field?.dataType ?? '';
    this.fileProcessingFacade.addCalculationRow({ targetField: fieldName, dataType, sourceFields: [], formula: null });
  }

  deleteRow(row: { targetField: string; isPending: boolean }): void {
    this.fileProcessingFacade.removeCalculationRow(row.targetField);
    this.toastService.show({
      fieldName: row.targetField,
      message: ' field was removed',
      type: ToastNotificationType.Success,
    });
  }

  createNewFormula(targetField: string, event?: Event, selectBox?: DxSelectBoxComponent | null): void {
    if (event) {
      event.stopPropagation();
    }
    const row = this.calculationRows().find((r) => r.targetField === targetField);
    selectBox?.instance?.close();
    selectBox?.instance?.blur();
    this.sidebarMode.set(SIDEBAR_MODE.CREATE);
    this.sidebarTargetField.set(targetField);
    this.sidebarSourceFields.set(row?.sourceFields ?? []);
    this.sidebarExistingFormula.set(null);
    this.sidebarExistingDescription.set(null);
    this.sidebarOpen.set(true);
  }

  editFormula(targetField: string, formula: string, event: Event, selectBox: DxSelectBoxComponent): void {
    event.stopPropagation();
    selectBox.instance?.close();
    selectBox.instance?.blur();

    const row = this.calculationRows().find((r) => r.targetField === targetField);
    const variant = row?.variants?.find((v) => v.formula === formula);
    this.sidebarMode.set(SIDEBAR_MODE.EDIT);
    this.sidebarTargetField.set(targetField);
    this.sidebarSourceFields.set(row?.sourceFields ?? []);
    this.sidebarExistingFormula.set(formula);
    this.sidebarExistingDescription.set(variant?.description ?? null);
    this.sidebarOpen.set(true);
  }

  onSidebarClose(): void {
    this.sidebarOpen.set(false);
  }

  //TODO: Implement this method to handle the submit event from the sidebar component when API will be ready to accept the new business rule data.
  // onSidebarSubmit(event: BusinessRuleSubmitEvent): void {
  //   if (!event.formula) {
  //     return;
  //   }

  //   this.fileProcessingFacade.updateCalculationFormula(event.targetField, event.formula);

  //   this.sidebarOpen.set(false);
  //   const action = this.sidebarMode() === SIDEBAR_MODE.CREATE ? 'created' : event.saveAsNew ? 'saved as new' : 'updated';
  //   this.toastService.show({
  //     message: `Business rule ${action} for ${event.targetField}`,
  //     type: ToastNotificationType.Success,
  //   });
  // }

  onFormulaChanged(
    event: { value: string | null; previousValue: string | null; component: unknown },
    targetField: string
  ): void {
    if (event.value === CREATE_NEW_FORMULA_VALUE) {
      (event.component as { option: (key: string, value: unknown) => void }).option('value', event.previousValue);
      this.createNewFormula(targetField);
      return;
    }

    if (!event.value) {
      this.clearedRequiredFields.update((set) => new Set(set).add(targetField));
    } else {
      this.clearedRequiredFields.update((set) => {
        const newSet = new Set(set);
        newSet.delete(targetField);
        return newSet;
      });
    }
  }

  deleteRequiredRow(targetField: string): void {
    this.fileProcessingFacade.removeCalculationRow(targetField);
  }

  deleteFormula(targetField: string, formula: string, event: Event): void {
    event.stopPropagation();
    this.pendingDeleteFormulaTargetField = targetField;
    this.pendingDeleteFormula = formula;
    this.deleteFormulaModal()?.open();
  }

  onDeleteFormulaConfirmation(confirmed: boolean): void {
    if (confirmed && this.pendingDeleteFormulaTargetField && this.pendingDeleteFormula && this.fileId) {
      this.fileProcessingFacade.deleteBusinessRule(
        this.fileId,
        this.pendingDeleteFormulaTargetField,
        this.pendingDeleteFormula
      );
    } else {
      this.pendingDeleteFormulaTargetField = null;
      this.pendingDeleteFormula = null;
    }
  }

  confirmDeleteRequiredRow(targetField: string): void {
    this.closeDeleteDropdown(targetField);
    this.deleteRequiredRow(targetField);
    this.toastService.show({
      fieldName: targetField,
      message: ' field was removed',
      type: ToastNotificationType.Success,
    });
  }

  cancelDeleteRequiredRow(targetField: string): void {
    this.closeDeleteDropdown(targetField);
  }

  private closeDeleteDropdown(targetField: string): void {
    const dropdown = document.querySelector(`modus-wc-dropdown-menu[data-field="${targetField}"]`) as HTMLElement & {
      menuVisible: boolean;
    };
    if (dropdown) {
      dropdown.menuVisible = false;
    }
  }

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
  }
}
