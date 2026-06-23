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
  HostListener,
} from '@angular/core';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import {
  CalculationSourceField,
  DATA_TYPE_LABELS,
  FileCalculation,
  FileProcessingStepStrategy,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';
import { TextOverflowDirective } from '../../directives/text-overflow.directive';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { race, take } from 'rxjs';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { TargetFieldDropdownComponent } from '../target-field-dropdown/target-field-dropdown.component';

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [
    DxDataGridModule,
    DxTooltipModule,
    SampleValuesOverflowDirective,
    TextOverflowDirective,
    TargetFieldDropdownComponent,
  ],
  templateUrl: './business-rules-configuration-step.component.html',
  styleUrls: ['./business-rules-configuration-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRulesConfigurationStepComponent implements FileProcessingStepStrategy, OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stepLoadingService = inject(FileProcessingStepLoadingService);
  protected readonly toastService = inject(FileProcessingToastService);

  private fileId: string | null = null;

  readonly isSaving = signal(false);
  private readonly primaryKeyTargetFields = toSignal(this.fileProcessingFacade.primaryKeyTargetFields$, {
    initialValue: [],
  });
  readonly isContinueDisabled = computed(
    () => this.primaryKeyTargetFields().length === 0 || this.pendingRows().length > 0
  );
  readonly hasDraftSave = signal(false);

  readonly collapsedSampleValues = signal<Record<string, boolean>>({});
  readonly visibleValuesCount = signal<Record<string, number>>({});

  private readonly calculations = toSignal(this.fileProcessingFacade.calculations$, { initialValue: [] });
  private readonly targetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });
  private readonly addedRows = signal<FileCalculation[]>([]);
  private readonly dismissedServerFields = signal<Set<string>>(new Set());
  readonly fieldPendingDelete = signal<string | null>(null);
  readonly popupPosition = signal<{ top: number; left: number }>({ top: 0, left: 0 });

  readonly dataTypeLabels = DATA_TYPE_LABELS;
  readonly calculationRows = computed(() => {
    const dismissed = this.dismissedServerFields();
    const serverRows = (this.calculations() ?? [])
      .filter((r) => !dismissed.has(r.targetField))
      .map((r) => ({
        ...r,
        isPending: false,
        isRequiredRule: (r.sourceFields?.length ?? 0) > 1 && !r.formula,
      }));
    const added = this.addedRows().map((r) => ({ ...r, isPending: true, isRequiredRule: false, isPrimaryKey: false }));
    const rows = [...serverRows, ...added].map((calculation) => ({
      ...calculation,
      extraFieldsTooltip: (calculation.sourceFields ?? [])
        .slice(1)
        .map((f: CalculationSourceField) => `${f.name}(${f.sampleValues.join(', ')})`)
        .join('\n'),
      hiddenSamplesTooltip: (visibleCount: number) =>
        (calculation.sourceFields?.[0]?.sampleValues ?? []).slice(visibleCount).join('\n'),
    }));
    return rows.sort((a, b) => Number(b.isPrimaryKey) - Number(a.isPrimaryKey));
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

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.fieldPendingDelete()) {
      this.fieldPendingDelete.set(null);
    }
  }

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? null;
    this.fileProcessingFacade.getCalculations(this.fileId);

    if (this.fileId) {
      this.fileProcessingFacade.getTargetFields(this.fileId);
    }

    race(this.fileProcessingFacade.getCalculationsSuccess$, this.fileProcessingFacade.getCalculationsFailure$)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.stepLoadingService.markLoaded());

    this.fileProcessingFacade.saveAndConfirmCalculationsSuccess$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isSaving.set(false);
        this.registry.notifySuccess();
      });

    this.fileProcessingFacade.saveAndConfirmCalculationsFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.toastService.show({ message: error, type: ToastNotificationType.Error });
      });
  }

  onContinue(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.saveAndConfirmCalculations(this.fileId);
    }
  }

  togglePk(targetField: string): void {
    this.fileProcessingFacade.togglePrimaryKey(targetField);
  }

  addTargetField(fieldName: string): void {
    this.addedRows.update((rows) => [
      ...rows,
      { targetField: fieldName, dataType: '', sourceFields: [], formula: null },
    ]);
  }

  deleteAddedRow(targetField: string): void {
    this.addedRows.update((rows) => rows.filter((r) => r.targetField !== targetField));
    this.toastService.show({
      fieldName: targetField,
      message: ' field was removed',
      type: ToastNotificationType.Success,
    });
  }

  deleteRequiredRow(targetField: string): void {
    this.dismissedServerFields.update((set) => new Set([...set, targetField]));
  }

  requestDeleteRequiredRow(targetField: string, event: MouseEvent): void {
    this.popupPosition.set(this.calculatePopupPosition(event));
    this.fieldPendingDelete.set(targetField);
  }

  private calculatePopupPosition(event: MouseEvent): { top: number; left: number } {
    const btn = (event.target as HTMLElement).closest('.row-delete-btn') as HTMLElement;
    const rect = btn?.getBoundingClientRect();
    const popupHeight = 160;
    const popupWidth = 367;
    const gap = 4;
    const anchorBottom = rect?.bottom ?? event.clientY;
    const anchorTop = rect?.top ?? event.clientY;
    const anchorRight = rect?.right ?? event.clientX;
    const anchorLeft = rect?.left ?? event.clientX;
    const top =
      window.innerHeight - anchorBottom >= popupHeight + gap
        ? anchorBottom + gap
        : anchorTop - popupHeight - gap;
    const left = window.innerWidth - anchorRight >= popupWidth ? anchorRight : anchorLeft - popupWidth;
    return { top, left };
  }

  confirmDeleteRequiredRow(): void {
    const field = this.fieldPendingDelete();
    if (field) {
      this.deleteRequiredRow(field);
      this.toastService.show({ fieldName: field, message: ' field was removed', type: ToastNotificationType.Success });
    }
    this.fieldPendingDelete.set(null);
  }

  cancelDeleteRequiredRow(): void {
    this.fieldPendingDelete.set(null);
  }

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
  }
}
