import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CopyEstimateComponent } from './copy-estimate.component';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { ElementRef } from '@angular/core';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

describe('CopyEstimateComponent', () => {
  let component: CopyEstimateComponent;
  let fixture: ComponentFixture<CopyEstimateComponent>;
  let estimateFacadeMock: jest.Mocked<HcuiEstimatesFacade>;
  const isCopyEstimateWithTakeoffSuccessSubject = new BehaviorSubject<boolean>(false);

  const mockEstimateInfo: EstimateInfo = {
    id: '123',
    name: 'Test Estimate',
  } as EstimateInfo;

  beforeEach(async () => {
    estimateFacadeMock = {
      isCopyEstimateWithTakeoffSuccess$: isCopyEstimateWithTakeoffSuccessSubject.asObservable(),
      setIsOnCopyEstimateWithTakeoff: jest.fn(),
    } as unknown as jest.Mocked<HcuiEstimatesFacade>;

    await TestBed.configureTestingModule({
      imports: [
        CopyEstimateComponent,
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DxPopupModule,
        DxTemplateModule,
        TranslocoModule,
        SharedLegacyUiModule,
        SharedUserInterfaceMepSpinnerModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: HcuiEstimatesFacade, useValue: estimateFacadeMock },

      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CopyEstimateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('duplicateEstimate', mockEstimateInfo);
    fixture.componentRef.setInput('isPopUpVisible', true);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty estimate name and whitespace validator', () => {
    expect(component.duplicateEstimateForm).toBeDefined();
    expect(component.duplicateEstimateForm.get('estimateName')).toBeDefined();
    expect(component.duplicateEstimateForm.get('id')).toBeDefined();

    // Test whitespace validator
    component.duplicateEstimateForm.get('estimateName').setValue('   ');
    expect(component.duplicateEstimateForm.get('estimateName').errors).toHaveProperty('whitespace');

    component.duplicateEstimateForm.get('estimateName').setValue('Valid Name');
    expect(component.duplicateEstimateForm.get('estimateName').errors).toBeNull();
  });

  it('should map estimate info to form on showing', () => {
    // Arrange
    fixture.componentRef.setInput('duplicateEstimate',  { id: '456', name: 'Another Estimate' } as EstimateInfo);

    // Act
    component.onShowing();

    // Assert
    expect(component.duplicateEstimateForm.get('id').value).toBe('456');
    expect(component.duplicateEstimateForm.get('estimateName').value).toBe('Another Estimate');
  });

  it('should focus on estimate name input when shown', () => {
    // Arrange
    const mockElementRef = { nativeElement: { focus: jest.fn() } };
    component.estimateNameInput = mockElementRef as unknown as ElementRef;

    // Act
    component.onShown();

    // Assert
    expect(mockElementRef.nativeElement.focus).toHaveBeenCalled();
  });

  it('should close popup when closePopUp is called', () => {
    // Arrange
    jest.spyOn(component.close, 'emit');

    // Act
    component.closePopUp();

    // Assert
    expect(component.close.emit).toHaveBeenCalledWith(false);
    expect(component.isPopUpVisible).toBe(false);
  });

  it('should close popup when copy is successful', () => {
    // Arrange
    jest.spyOn(component, 'closePopUp');

    // Act
    isCopyEstimateWithTakeoffSuccessSubject.next(true);

    // Assert
    expect(component.closePopUp).toHaveBeenCalled();
  });

  it('should not close popup when copy fails', () => {
    // Arrange
    jest.spyOn(component, 'closePopUp');

    fixture.componentRef.setInput('isPopUpVisible', true);
    // Act
    isCopyEstimateWithTakeoffSuccessSubject.next(false);

    // Assert
    expect(component.closePopUp).not.toHaveBeenCalled();
    expect(component.isPopUpVisible).toBe(true);
  });

  it('should not submit when form is invalid', () => {
    // Arrange
    component.duplicateEstimateForm.get('estimateName').setValue('   ');

    // Act
    component.onSubmit();

    // Assert
    expect(estimateFacadeMock.setIsOnCopyEstimateWithTakeoff).not.toHaveBeenCalled();
  });

  it('should submit when form is valid', () => {
    // Arrange
    component.duplicateEstimateForm.get('estimateName').setValue('New Estimate Name');
    component.duplicateEstimateForm.get('id').setValue('123');

    // Act
    component.onSubmit();

    // Assert
    expect(estimateFacadeMock.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalledWith(true, 'New Estimate Name');
  });

  it('should trim estimate name when submitting', () => {
    // Arrange
    component.duplicateEstimateForm.get('estimateName').setValue('  Trimmed Name  ');
    component.duplicateEstimateForm.get('id').setValue('123');

    // Act
    component.onSubmit();

    // Assert
    expect(estimateFacadeMock.setIsOnCopyEstimateWithTakeoff).toHaveBeenCalledWith(true, 'Trimmed Name');
  });


  it('should correctly determine if whitespace error should be shown', () => {

    component.duplicateEstimateForm.get('estimateName').setValue('Valid Name');
    expect(component.showErrorForWhitespaceInvalidEstimateName).toBeFalsy();

    component.duplicateEstimateForm.get('estimateName').setValue('   ');
    expect(component.showErrorForWhitespaceInvalidEstimateName).toBeTruthy();
  });
});
