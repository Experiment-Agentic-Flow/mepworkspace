import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DuplicateEstimateComponent } from './duplicate-estimate.component';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('DuplicateEstimateComponent', () => {
  let component: DuplicateEstimateComponent;
  let fixture: ComponentFixture<DuplicateEstimateComponent>;

  beforeEach(async () => {
    const estimatesFacadeStub = {
      duplicateEstimate() {},
      duplicateEstimateInformation$: of(false),
    };

    await TestBed.configureTestingModule({
      declarations: [DuplicateEstimateComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [{ provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DuplicateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isPopUpVisible on false and emit false when closePopUp() is called', () => {
    const fixture = TestBed.createComponent(DuplicateEstimateComponent);
    const component = fixture.componentInstance;
    component.isPopUpVisible = true;
    fixture.detectChanges();
    spyOn(component.close, 'emit');

    component.closePopUp();

    expect(component.close.emit).toHaveBeenCalledWith(false);
    expect(component.isPopUpVisible).toBeFalse();
  });

  it('should set isPopUpVisible on false and emit close event when the duplicate is successful', () => {
    const hcuiEstimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    hcuiEstimateFacade.duplicateEstimateInformation$ = of({ success: true, estimateId: '112' });

    const fixture = TestBed.createComponent(DuplicateEstimateComponent);
    const component = fixture.componentInstance;
    component.isPopUpVisible = true;
    const closeSpy = spyOn(component.close, 'emit');

    fixture.detectChanges();

    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(component.isPopUpVisible).toBeFalse();
  });

  [null, undefined, { success: false, errorMessage: 'error' }].forEach((duplicateInformation) => {
    it('should not set isPopUpVisible on false and emit close event when the duplicate fails', () => {
      const hcuiEstimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      hcuiEstimateFacade.duplicateEstimateInformation$ = of(duplicateInformation);

      const fixture = TestBed.createComponent(DuplicateEstimateComponent);
      const component = fixture.componentInstance;
      component.isPopUpVisible = true;
      const closeSpy = spyOn(component.close, 'emit');

      fixture.detectChanges();

      expect(closeSpy).not.toHaveBeenCalled();
      expect(component.isPopUpVisible).toBeTrue();
    });
  });

  it('should set call duplicate estimate on submit', () => {
    const hcuiEstimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const duplicateSpy = spyOn(hcuiEstimateFacade, 'duplicateEstimate');

    const fixture = TestBed.createComponent(DuplicateEstimateComponent);
    const component = fixture.componentInstance;
    const estimateId = '112';
    component.estimateId = estimateId;
    fixture.detectChanges();

    component.onSubmit();

   expect(duplicateSpy).toHaveBeenCalledOnceWith(estimateId, false);
  });
});
