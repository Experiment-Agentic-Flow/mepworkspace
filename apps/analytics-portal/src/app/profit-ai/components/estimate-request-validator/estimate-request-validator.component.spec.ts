import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateRequestValidatorComponent } from './estimate-request-validator.component';
import { Injectable } from '@angular/core';
import { EstimateRequest } from '../../models/estimate-request';

@Injectable()
class MockNgbActiveModal {
  close = (): void => { };
  dismiss = (): void => { };
}

describe('EstimateRequestValidatorComponent', () => {
  let component: EstimateRequestValidatorComponent;
  let fixture: ComponentFixture<EstimateRequestValidatorComponent>;
  const modal = new MockNgbActiveModal();

  const getEstimateRequest = (): EstimateRequest => {
    const result = new EstimateRequest();
    result.customerId = 123456;
    result.estimatedCost = 123;
    result.estimatedLaborCost = 234;
    result.estimatedMaterialCost = 345;
    result.jobDescription = 'jobDescription';
    result.jobLocation = 'jobLocation';
    result.contractAmt = 456;
    result.startDate = '2020-10-12';
    return result;
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateRequestValidatorComponent],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateRequestValidatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set the viewModel when calling initForm()', () => {
    const estimateRequest = getEstimateRequest();
    component.initForm(estimateRequest);
    expect(component.viewModel.customerId).toEqual(estimateRequest.customerId);
    expect(component.viewModel.estimatedCost).toEqual(estimateRequest.estimatedCost);
    expect(component.viewModel.estimatedLaborCost).toEqual(estimateRequest.estimatedLaborCost);
    expect(component.viewModel.estimatedMaterialCost).toEqual(estimateRequest.estimatedMaterialCost);
    expect(component.viewModel.jobDescription).toEqual(estimateRequest.jobDescription);
    expect(component.viewModel.jobLocation).toEqual(estimateRequest.jobLocation);
    expect(component.viewModel.contractAmt).toEqual(estimateRequest.contractAmt);
    expect(component.viewModel.startDate).toEqual(estimateRequest.startDate);
  });

  it('should set the formGroup when calling initForm()', () => {
    const estimateRequest = getEstimateRequest();
    component.initForm(estimateRequest);
    expect(component.formGroup.value.estimatedCost).toEqual(estimateRequest.estimatedCost);
    expect(component.formGroup.value.estimatedLaborCost).toEqual(estimateRequest.estimatedLaborCost);
    expect(component.formGroup.value.estimatedMaterialsCost).toEqual(estimateRequest.estimatedMaterialCost);
    expect(component.formGroup.value.jobDescription).toEqual(estimateRequest.jobDescription);
    expect(component.formGroup.value.jobLocation).toEqual(estimateRequest.jobLocation);
    expect(component.formGroup.value.originalContractAmount).toEqual(estimateRequest.contractAmt);
    expect(component.formGroup.value.startDate).toEqual(estimateRequest.startDate);
  });

  it('should emit the validationEvent when calling onSubmit() as expected', () => {
    const estimateRequest = getEstimateRequest();
    component.initForm(estimateRequest);

    component.validationEvent.subscribe((result: EstimateRequest) => {
      expect(result.estimatedCost).toEqual(estimateRequest.estimatedCost);
      expect(result.estimatedLaborCost).toEqual(estimateRequest.estimatedLaborCost);
      expect(result.estimatedMaterialCost).toEqual(estimateRequest.estimatedMaterialCost);
      expect(result.jobDescription).toEqual(estimateRequest.jobDescription);
      expect(result.jobLocation).toEqual(estimateRequest.jobLocation);
      expect(result.contractAmt).toEqual(estimateRequest.contractAmt);
      expect(result.startDate).toEqual(estimateRequest.startDate);
    });

    component.submit();
  });
});
