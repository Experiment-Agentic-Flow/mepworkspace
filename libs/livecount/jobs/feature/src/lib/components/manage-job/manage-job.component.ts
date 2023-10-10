import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-manage-job',
  templateUrl: './manage-job.component.html',
  styleUrls: ['./manage-job.component.scss'],
})
export class ManageJobComponent {
  @Input() isPopUpVisible: boolean;
  @Input() projectId: string;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('name') jobNameInput: ElementRef<HTMLInputElement>;

  isSpinnerVisible$ = this.stateService.isSpinnerVisible$;
  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);

  jobForm: FormGroup<{
    name: FormControl<string>;
    measurementSystem: FormControl<string>;
  }>;

  isSubmitted = false;

  constructor(private stateService: StateService) {
    this.jobForm = new FormGroup({
      name: new FormControl('', [Validators.required, this.whitespaceValidator]),
      measurementSystem: new FormControl(this.MeasurementSystemKeys[0], [Validators.required]),
    });
  }

  closePopUp() {
    this.isSubmitted = false;
    this.close.emit(true);
  }

  onShown() {
    this.jobNameInput.nativeElement.focus();
  }

  onSubmit() {
    this.isSubmitted = true;

    if (this.jobForm.valid) {
      const job: Estimate = this.jobForm.value as Estimate;
      job.name = job.name.trim();
      job.projectId = this.projectId;

      this.stateService.createEstimate(job);

      this.close.emit(true);

      this.jobForm.reset();
    }
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }
}
