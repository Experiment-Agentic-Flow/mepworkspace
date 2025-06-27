import { Component, ElementRef, input, Input, output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule } from '@angular/forms';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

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
  @Input() isPopUpVisible: boolean;
  duplicateEstimate = input<EstimateInfo>();
  close = output<boolean>();

  @ViewChild('estimateName') estimateNameInput: ElementRef;
  duplicateEstimateForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private estimateFacade: HcuiEstimatesFacade
  ) {
    this.estimateFacade.isCopyEstimateWithTakeoffSuccess$.pipe(takeUntilDestroyed()).subscribe((isActionResultSuccessfull) => {
      this.isPopUpVisible= !isActionResultSuccessfull;
      if (isActionResultSuccessfull) {
        this.closePopUp();
      }
    });

    this.buildForm();
  }

  buildForm() {
    this.duplicateEstimateForm = this.formBuilder.group({
      id: [],
      estimateName: ['', [this.whitespaceValidator]],
    });
  }

  closePopUp() {
    this.close.emit(false);
    this.isPopUpVisible= false;
  }

  onShowing() {
    this.mapViewModelToFormFields();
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

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  mapViewModelToFormFields() {
    this.setControlValue('estimateName', this.duplicateEstimate().name);
    this.setControlValue('id', this.duplicateEstimate().id);
  }

  trimString(input: string): string {
    return input ? input.trim() : '';
  }

  getControlValue(controlName: string): any {
    return this.duplicateEstimateForm.get(controlName).value;
  }

  setControlValue(controlName: string, value: any) {
    this.duplicateEstimateForm.get(controlName).setValue(value);
  }

  onSubmit(): void {
    if (this.duplicateEstimateForm.invalid) {
      return;
    }

    const estimateName = this.trimString(this.getControlValue('estimateName'));
    this.estimateFacade.setIsOnCopyEstimateWithTakeoff(true, estimateName);
  }
}
