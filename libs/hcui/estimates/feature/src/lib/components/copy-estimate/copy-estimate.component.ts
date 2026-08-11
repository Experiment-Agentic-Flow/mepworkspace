import {
  Component,
  ElementRef,
  inject,
  input,
  Input,
  output,
  Signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

import { ReactiveFormsModule } from '@angular/forms';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../estimates-flags';
import { DuplicateOptions } from '@hcworkspace/hcui/estimates/model';

@Component({
  selector: 'mep-copy-estimate',
  templateUrl: './copy-estimate.component.html',
  styleUrls: ['./copy-estimate.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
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
  private readonly duplicateOptionKeys: Record<keyof DuplicateOptions, string> = {
    copyDrawings: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateDrawings',
    copyEstimateWbs: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateEstimateWorkBreakdowns',
    copyEstimateLineItems: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateTakeoffs',
    copyCloseout: 'mepEstimates.estimates.duplicateEstimateOptions.duplicateCloseout',
  };

  duplicateOptions = (Object.keys(this.duplicateOptionKeys) as Array<keyof DuplicateOptions>).map((key) => ({
    controlId: key,
    labelKey: this.duplicateOptionKeys[key],
  }));
  readonly copyAll = 'copyAll';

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

  onCopyAll() {
    const copyAll = this.duplicateEstimateForm.get(this.copyAll).value === true;
    this.setCheckboxesOptions(copyAll);
    if (copyAll === true) {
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
    this.duplicateEstimateForm.get(this.copyAll)?.setValue(allChecked);
  }

  onSubmit(): void {
    if (this.duplicateEstimateForm.invalid) {
      return;
    }

    const estimateName = this.trimString(this.duplicateEstimateForm.get('estimateName').value);
    const duplicateOptions = (Object.keys(this.duplicateOptionKeys) as Array<keyof DuplicateOptions>).reduce(
      (acc, key) => {
        acc[key] = this.duplicateEstimateForm.get(key).value;
        return acc;
      },
      {} as DuplicateOptions
    );
    this.estimateFacade.setIsOnCopyEstimateWithTakeoff(true, estimateName, duplicateOptions);
  }

  private buildForm() {
    const formConfig: Record<string, any> = {
      id: [],
      estimateName: ['', [this.whitespaceValidator]],
      copyAll: [true],
    };

    (Object.keys(this.duplicateOptionKeys) as Array<keyof DuplicateOptions>).forEach((key) => {
      formConfig[key] = [true];
    });

    this.duplicateEstimateForm = this.formBuilder.group(formConfig);
  }

  private whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  private mapViewModelToFormFields() {
    this.setControlValue('estimateName', this.duplicateEstimate().name);
    this.setControlValue('id', this.duplicateEstimate().id);
    this.setControlValue(this.copyAll, true);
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
