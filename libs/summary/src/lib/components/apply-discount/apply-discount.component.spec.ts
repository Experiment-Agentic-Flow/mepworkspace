import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplyDiscountComponent } from './apply-discount.component';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SummaryFacade } from '../../+state/summary.facade';
import { cold } from 'jasmine-marbles';

describe('ApplyDiscountComponent', () => {

  beforeEach(async(() => {
    const summaryFacade = <any>{
      get selectedPricedItemIds$() { return of([]); },
      bulkUpdatePricedItemDiscountMultiplier(discountValue) { },
    };

    TestBed.configureTestingModule({
      declarations: [ApplyDiscountComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        ApplyDiscountComponent,
        { provide: SummaryFacade, useFactory: () => summaryFacade }
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {

    const subject = TestBed.get(ApplyDiscountComponent);
    expect(subject).toBeTruthy();

  });
 
  it('selectedItemsCount$ should return the number of selected items from state', () => {

    const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
    spyOnProperty(summaryFacade, 'selectedPricedItemIds$').and.returnValue(cold('a', { a: ['id-1', 'id-2'] }));
    const subject: ApplyDiscountComponent = TestBed.get(ApplyDiscountComponent);
    const result = cold('a', { a: 2 });
    expect(subject.selectedItemsCount$).toBeObservable(result);

  });

  it('showApplyDiscountDialog should show the apply discount dialog', () => {

    const subject: ApplyDiscountComponent = TestBed.get(ApplyDiscountComponent);
    subject.showApplyDiscountDialog({});
    expect(subject.showDialog).toBe(true);

  });

  describe('applyDiscount', () => {

    it('should not call the facade to apply discount multiplier if the validation returns false', () => {

      const subject = TestBed.get(ApplyDiscountComponent);
      subject.discountValue = 0.5;
      subject.discountValidator = {
        instance: {
          // tslint:disable-next-line: no-unused-expression
          validate: () => ({ isValid: false })
        }
      };
      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      const summaryFacadeSpy = spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake(discount => { });
      subject.applyDiscount({});
      expect(summaryFacadeSpy).not.toHaveBeenCalled();
    });

    it('should not hide the dialog if the validation returns false', () => {

      const subject = TestBed.get(ApplyDiscountComponent);
      subject.discountValue = 0.5;
      subject.discountValidator = {
        instance: {
          // tslint:disable-next-line: no-unused-expression          
          validate: () => ({ isValid: false })
        }
      };
      subject.showApplyDiscountDialog();
      subject.applyDiscount({});
      expect(subject.showDialog).toBe(true);
    });


    it('should set the default value of the discount multiplier to 1.0', () => {

      const subject = TestBed.get(ApplyDiscountComponent);
      subject.discountValue = '';
      subject.showApplyDiscountDialog();
      expect(subject.discountValue).toBe('1.0');
    });

    it('should hide the dialog when a discount multiplier is applied', () => {

      const subject = TestBed.get(ApplyDiscountComponent);
      subject.discountValue = 0.5;
      subject.discountValidator = {
        instance: {
          // tslint:disable-next-line: no-unused-expression
          validate: () => ({ isValid: true })
        }
      };
      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake(discount => { });
      subject.applyDiscount({});
      expect(subject.showDialog).toBe(false);

    });
    
    it('should call the facade to apply a discount multiplier', () => {

      const subject = TestBed.get(ApplyDiscountComponent);
      subject.discountValue = '0.5';
      subject.discountValidator = {
        instance: {
          // tslint:disable-next-line: no-unused-expression
          validate: () => ({ isValid: true })
        }
      };
      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      const summaryFacadeSpy = spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake(discount => { });
      subject.applyDiscount({});
      expect(summaryFacadeSpy).toHaveBeenCalledWith(0.5);
      
    });

  });

  it('cancelDialog should close the dialog and not apply any discounts', () => {

    const subject: ApplyDiscountComponent = TestBed.get(ApplyDiscountComponent);
    subject.cancelDialog({});
    expect(subject.showDialog).toBe(false);
    
  });
});
