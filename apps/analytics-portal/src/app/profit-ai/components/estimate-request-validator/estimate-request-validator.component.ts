import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { EstimateRequest } from '../../models/estimate-request';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-estimate-request-validator',
  templateUrl: './estimate-request-validator.component.html',
  styleUrls: ['./estimate-request-validator.component.scss'],
})
export class EstimateRequestValidatorComponent implements OnInit {
  @Output() validationEvent = new EventEmitter<EstimateRequest>();
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();

  public formGroup: FormGroup = null;
  public hideEstimatedCost = false;
  public hideEstimatedLaborCost = false;
  public hideEstimatedMaterialsCost = false;
  public hideJobDescription = false;
  public hideJobLocation = false;
  public hideOriginalContractAmount = false;
  public hideStartDate = false;
  public viewModel: EstimateRequest = null;

  constructor() {}

  ngOnInit(): void {
    this.initForm(new EstimateRequest());
  }

  public initForm(estimateRequest: EstimateRequest): void {
    this.viewModel = estimateRequest;

    this.formGroup = new FormGroup({
      estimatedCost: new FormControl(this.viewModel.estimatedCost || 0, [Validators.required, Validators.min(0)]),
      estimatedLaborCost: new FormControl(this.viewModel.estimatedLaborCost || 0, [
        Validators.required,
        Validators.min(0),
      ]),
      estimatedMaterialsCost: new FormControl(this.viewModel.estimatedMaterialCost || 0, [
        Validators.required,
        Validators.min(0),
      ]),
      jobDescription: new FormControl(this.viewModel.jobDescription, [Validators.required]),
      jobLocation: new FormControl(this.viewModel.jobLocation, [Validators.required]),
      originalContractAmount: new FormControl(this.viewModel.contractAmt || 0, [
        Validators.required,
        Validators.min(0),
      ]),
      startDate: new FormControl(this.viewModel.startDate, [Validators.required]),
    });
  }

  public submit(): void {
    const form = this.formGroup;
    if (!form.valid) {
      return;
    }

    const payload = { ...this.viewModel };
    payload.estimatedCost = form.value.estimatedCost;
    payload.estimatedLaborCost = form.value.estimatedLaborCost;
    payload.estimatedMaterialCost = form.value.estimatedMaterialsCost;
    payload.jobDescription = form.value.jobDescription;
    payload.jobLocation = form.value.jobLocation;
    payload.contractAmt = form.value.originalContractAmount;
    payload.startDate = form.value.startDate;

    this.validationEvent.emit(payload);
  }

  public isFieldInvalid(fieldName: string): boolean {
    return !this.formGroup.get(fieldName).valid;
  }

  public close(): void {
    this.closeEvent.emit();
  }
}
