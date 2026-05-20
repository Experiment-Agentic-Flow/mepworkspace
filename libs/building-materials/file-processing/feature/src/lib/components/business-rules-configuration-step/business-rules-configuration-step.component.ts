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
} from '@hcworkspace/building-materials/file-processing/model';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';
import { TextOverflowDirective } from '../../directives/text-overflow.directive';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [DxDataGridModule, DxTooltipModule, SampleValuesOverflowDirective, TextOverflowDirective, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './business-rules-configuration-step.component.html',
  styleUrls: ['./business-rules-configuration-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRulesConfigurationStepComponent implements FileProcessingStepStrategy, OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly destroyRef = inject(DestroyRef);

  private fileId: string | null = null;

  readonly isSaving = signal(false);
  readonly isContinueDisabled = signal(false);
  readonly hasDraftSave = signal(false);

  onContinue(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.confirmCalculations(this.fileId);
    }
  }

  readonly dataTypeLabels = DATA_TYPE_LABELS;
  private readonly calculations = toSignal(this.fileProcessingFacade.calculations$);
  readonly calculationRows = computed(() => {
    return (this.calculations() ?? []).map((calculation) => ({
      ...calculation,
      extraFieldsTooltip: calculation.sourceFields
        .slice(1)
        .map((f: CalculationSourceField) => `${f.name}(${f.sampleValues.join(', ')})`)
        .join('\n'),
      hiddenSamplesTooltip: (visibleCount: number) =>
        calculation.sourceFields[0]?.sampleValues.slice(visibleCount).join('\n') ?? '',
    }));
  });

  ngOnInit(): void {
    this.registry.register(this);
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? null;
    this.fileProcessingFacade.getCalculations(this.fileId);

    this.fileProcessingFacade.confirmCalculationsSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.registry.notifySuccess();
    });

    this.fileProcessingFacade.confirmCalculationsFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
    });
  }

  ngOnDestroy(): void {
    this.registry.clear();
  }
}
