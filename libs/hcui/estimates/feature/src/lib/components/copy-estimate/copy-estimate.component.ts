import { Component, ElementRef, inject, input, Input, output, Signal, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../estimates-flags';

@Component({
  selector: 'mep-copy-estimate',
  templateUrl: './copy-estimate.component.html',
  styleUrls: ['./copy-estimate.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DxPopupModule,
    DxTemplateModule,
    TranslocoModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
})
export class CopyEstimateComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly estimateFacade = inject(HcuiEstimatesFacade);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  @Input() isPopUpVisible: boolean;
  duplicateEstimate = input<EstimateInfo>();
  close = output<boolean>();

  @ViewChild('estimateName') estimateNameInput: ElementRef;
  duplicateEstimateForm: FormGroup;
  readonly isTruEst_DuplicateEstimateWithOptions: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DuplicateEstimateWithOptions
  );

  isPartiallyChecked = false;
  duplicateOptions = [
    { controlId: 'duplicateDrawings', labelKey: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateDrawings' },
    {
      controlId: 'duplicateEstimateWorkBreakdowns',
      labelKey: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateEstimateWorkBreakdowns',
    },
    { controlId: 'duplicateTakeoffs', labelKey: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateTakeoffs' },
    { controlId: 'duplicateCloseout', labelKey: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateCloseout' },
  ];
  readonly duplicateAll = 'duplicateAll';

  constructor() {
    this.estimateFacade.isCopyEstimateWithTakeoffSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe((isActionResultSuccessfull) => {
        this.isPopUpVisible = !isActionResultSuccessfull;
        if (isActionResultSuccessfull) {
          this.closePopUp();
        }
      });

    this.buildForm();
  }

  closePopUp() {
    this.close.emit(false);
    this.isPopUpVisible = false;
  }

  onShowing() {
    this.mapViewModelToFormFields();
    this.isPartiallyChecked = false;
  }

  onShown() {
    this.estimateNameInput.nativeElement.focus();
  }

  onContentReady(e) {
    e.component.content().parentElement.style.overflow = 'visible';
  }

  public get showErrorForWhitespaceInvalidEstimateName() {
    return this.duplicateEstimateForm?.controls.estimateName.errors?.whitespace;
  }

  onDuplicateAll() {
    const duplicateAll = this.duplicateEstimateForm.get(this.duplicateAll).value === true;
    this.setCheckboxesOptions(duplicateAll);
    if (duplicateAll === true) {
      this.isPartiallyChecked = false;
    }
  }

  onCheckboxChange() {
    const checkedStates = this.duplicateOptions.map(
      (option) => this.duplicateEstimateForm.get(option.controlId)?.value === true
    );

    const allChecked = checkedStates.every((checked) => checked);
    const anyChecked = checkedStates.some((checked) => checked);

    this.isPartiallyChecked = anyChecked && !allChecked;
    this.duplicateEstimateForm.get(this.duplicateAll)?.setValue(allChecked);
  }

  onSubmit(): void {
    if (this.duplicateEstimateForm.invalid) {
      return;
    }

    const estimateName = this.trimString(this.duplicateEstimateForm.get('estimateName').value);
    this.estimateFacade.setIsOnCopyEstimateWithTakeoff(true, estimateName);
  }

  private buildForm() {
    this.duplicateEstimateForm = this.formBuilder.group({
      id: [],
      estimateName: ['', [this.whitespaceValidator]],
      duplicateAll: [true],
      duplicateDrawings: [true],
      duplicateEstimateWorkBreakdowns: [true],
      duplicateTakeoffs: [true],
      duplicateCloseout: [true],
    });
  }

  private whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  private mapViewModelToFormFields() {
    this.setControlValue('estimateName', this.duplicateEstimate().name);
    this.setControlValue('id', this.duplicateEstimate().id);
    this.setControlValue(this.duplicateAll, true);
    this.setCheckboxesOptions(true);
  }

  private trimString(input: string): string {
    return input ? input.trim() : '';
  }

  private setControlValue(controlName: string, value: any) {
    this.duplicateEstimateForm.get(controlName).setValue(value);
  }

  private setCheckboxesOptions(value: boolean) {
    this.duplicateOptions.map((option) => this.duplicateEstimateForm.get(option.controlId)?.setValue(value));
  }
}
