import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  signal,
  inject,
  OnInit,
  OnDestroy,
  computed,
  DestroyRef,
} from '@angular/core';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import {
  CalculationSourceField,
  DATA_TYPE_LABELS,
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

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [DxDataGridModule, DxTooltipModule, SampleValuesOverflowDirective, TextOverflowDirective],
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
  private readonly toastService = inject(FileProcessingToastService);

  private fileId: string | null = null;

  readonly isSaving = signal(false);
  private readonly primaryKeyTargetFields = toSignal(this.fileProcessingFacade.primaryKeyTargetFields$, {
    initialValue: [],
  });
  readonly isContinueDisabled = computed(() => this.primaryKeyTargetFields().length === 0);
  readonly hasDraftSave = signal(false);

  readonly collapsedSampleValues = signal<Record<string, boolean>>({});
  readonly visibleValuesCount = signal<Record<string, number>>({});

  onContinue(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.saveAndConfirmCalculations(this.fileId);
    }
  }

  togglePk(targetField: string): void {
    this.fileProcessingFacade.togglePrimaryKey(targetField);
  }

  readonly dataTypeLabels = DATA_TYPE_LABELS;
  private readonly calculations = toSignal(this.fileProcessingFacade.calculations$, { initialValue: [] });
  readonly calculationRows = computed(() => {
    const rows = (this.calculations() ?? []).map((calculation) => ({
      ...calculation,
      extraFieldsTooltip: calculation.sourceFields
        .slice(1)
        .map((f: CalculationSourceField) => `${f.name}(${f.sampleValues.join(', ')})`)
        .join('\n'),
      hiddenSamplesTooltip: (visibleCount: number) =>
        calculation.sourceFields[0]?.sampleValues.slice(visibleCount).join('\n') ?? '',
    }));
    return rows.sort((a, b) => Number(b.isPrimaryKey) - Number(a.isPrimaryKey));
  });

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? null;
    this.fileProcessingFacade.getCalculations(this.fileId);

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

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
  }
}
