import { waitForAsync, TestBed } from '@angular/core/testing';
import { ApplyDiscountComponent } from './apply-discount.component';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { cold } from 'jasmine-marbles';
import { Directive, Input, HostListener, Component } from '@angular/core';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from 'ts-key-enum';
import { PricedItem, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[routerLink]',
})
class RouterLinkTestDoubleDirective {
  // eslint-disable-next-line @angular-eslint/no-input-rename
  @Input('routerLink') linkParams: any;
  navigatedTo: any = null;

  @HostListener('click')
  onClick() {
    this.navigatedTo = this.linkParams;
  }
}

describe('ApplyDiscountComponent', () => {
  @Component({ template: '', selector: 'mep-apply-discount' })
  class FinallaborcalculatorMockComponent {
    @Input() selectedPricedItemsList: PricedItem[];
  }

  beforeEach(waitForAsync(() => {
    const summaryFacade = <any>{
      get selectedPricedItemIds$() {
        return of([]);
      },
      bulkUpdatePricedItemDiscountMultiplier(discountValue) {},
      updateSelectedPricedItems([]) {},
      updatePricedItemDiscountMultiplier() {},
      saveSummary() {},
    };

    TestBed.configureTestingModule({
      declarations: [ApplyDiscountComponent, RouterLinkTestDoubleDirective, FinallaborcalculatorMockComponent],
      imports: [DevextremeTestDoublesModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ApplyDiscountComponent,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        RouterLinkTestDoubleDirective,
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const subject = TestBed.inject(ApplyDiscountComponent);
    expect(subject).toBeTruthy();
  });

  it('selectedItemsCount$ should return the number of selected items from state', () => {
    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    spyOnProperty(summaryFacade, 'selectedPricedItemIds$').and.returnValue(cold('a', { a: ['id-1', 'id-2'] }));
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    const result = cold('a', { a: 2 });
    expect(subject.selectedItemsCount$).toBeObservable(result);
  });

  it('showApplyDiscountDialog should show the apply discount dialog', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    subject.discountControl = <any>{ format: {} };
    subject.showApplyDiscountDialog({});
    expect(subject.showDialog).toBe(true);
  });

  describe('formatValue', () => {
    it('should return empty string if value is NaN', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      expect(subject.formatValue(NaN)).toEqual('');
    });

    it('should return the value formatted to 3 decimal places if incoming value is a valid number', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      expect(subject.formatValue(1.234567)).toEqual('1.235');
    });
  });

  describe('parseValue', () => {
    it('should return undefined if the incoming value is NaN', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      expect(subject.parseValue('NaN')).toBeUndefined();
    });

    it('should return the incoming value as a number if it can be parsed as such', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      expect(subject.parseValue('1.234')).toEqual(1.234);
    });
  });

  describe('applyDiscount', () => {
    it('should not call the facade to apply discount multiplier if the validation returns false', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      subject.discountValue = '0.5';
      subject.discountValidator = <any>{
        instance: {
          // eslint-disable-next-line @typescript-eslint/no-unused-expressions
          validate: () => ({ isValid: false }),
        },
      };
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      const summaryFacadeSpy = spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake(
        (discount) => {}
      );
      subject.applyDiscount();
      expect(summaryFacadeSpy).not.toHaveBeenCalled();
    });

    it('should not hide the dialog if the validation returns false', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      subject.discountValue = '0.5';
      subject.discountValidator = <any>{
        instance: {
          // eslint-disable-next-line @typescript-eslint/no-unused-expressions
          validate: () => ({ isValid: false }),
        },
      };
      subject.discountControl = <any>{
        format: {},
      };
      subject.showApplyDiscountDialog({});
      subject.applyDiscount();
      expect(subject.showDialog).toBe(true);
    });

    it('should set the default value of the discount multiplier to 1.0', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      subject.discountValue = '';
      subject.discountControl = <any>{
        format: {},
      };
      subject.showApplyDiscountDialog({});
      expect(subject.discountValue).toBe('1.000');
    });

    it('should hide the dialog when a discount multiplier is applied', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      const pricedItemSingle = new PricedItem();
      pricedItemSingle.id = '123';
      subject.selectedPricedItemsList = new Array<PricedItem>();
      subject.selectedPricedItemsList.push(pricedItemSingle);
      subject.discountValue = '0.5';
      subject.discountValidator = <any>{
        instance: {
          // eslint-disable-next-line @typescript-eslint/no-unused-expressions
          validate: () => ({ isValid: true }),
        },
      };
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake((discount) => {});
      subject.applyDiscount();
      expect(subject.showDialog).toBe(false);
    });

    it('should call the facade to apply a discount multiplier', () => {
      const subject = TestBed.inject(ApplyDiscountComponent);
      const pricedItemSingle = new PricedItem();
      pricedItemSingle.id = '123';
      subject.selectedPricedItemsList = new Array<PricedItem>();
      subject.selectedPricedItemsList.push(pricedItemSingle);
      subject.discountValue = '0.5';
      subject.discountValidator = <any>{
        instance: <any>{
          validate: () => ({ isValid: true }),
        },
      };
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      const summaryFacadeSpy = spyOn(summaryFacade, 'bulkUpdatePricedItemDiscountMultiplier').and.callFake(
        (discount) => {}
      );
      subject.applyDiscount();
      expect(summaryFacadeSpy).toHaveBeenCalledWith(0.5);
    });
  });

  it('cancelDialog should close the dialog and not apply any discounts', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    subject.cancelDialog();
    expect(subject.showDialog).toBe(false);
  });

  it('deselectAllSelectedItems should call the facde to unselect all rows', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updateSelectedPricedItems').and.callFake(([]) => {});
    subject.deselectAllSelectedItems();
    expect(summaryFacadeSpy).toHaveBeenCalledWith([]);
  });

  it('should focus the discount control when the change discount multiplier popup is shown', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    const htmlElement = {};
    subject.discountControl = <any>{
      instance: { focus: () => {} },
      element: { nativeElement: { querySelector: () => htmlElement } },
    };
    const focusSpy = spyOn(subject.discountControl.instance, 'focus');
    subject.onPopupShown();

    expect(focusSpy).toHaveBeenCalled();
  });

  it('should do nothing when keyboard is clicked and popup is not open', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    subject.showDialog = false;
    const cancelSpy = spyOn(subject, 'cancelDialog');
    subject.onKeyup({ key: Key.Escape } as KeyboardEvent);
    const enterSpy = spyOn(subject, 'applyDiscount');
    subject.onKeyup({ key: Key.Enter } as KeyboardEvent);
    expect(cancelSpy).not.toHaveBeenCalled();
    expect(enterSpy).not.toHaveBeenCalled();
  });

  it('should cancel when escape key is pressed', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    subject.showDialog = true;
    const spy = spyOn(subject, 'cancelDialog');
    subject.onKeyup({ key: Key.Escape } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
  });

  it('should apply the discount when enter key is pressed', () => {
    const subject: ApplyDiscountComponent = TestBed.inject(ApplyDiscountComponent);
    subject.showDialog = true;
    const spy = spyOn(subject, 'applyDiscount');
    subject.onKeyup({ key: Key.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
  });
});
