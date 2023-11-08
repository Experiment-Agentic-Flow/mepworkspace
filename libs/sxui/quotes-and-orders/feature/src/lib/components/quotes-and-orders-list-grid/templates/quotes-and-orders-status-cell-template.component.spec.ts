import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { QuotesAndOrdersStatus } from '@hcworkspace/sxui/quotes-and-orders/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { QuotesAndOrdersStatusCellTemplateComponent } from './quotes-and-orders-status-cell-template.component';

describe('QuotesAndOrdersStatusCellTemplateComponent', () => {
  let component: QuotesAndOrdersStatusCellTemplateComponent;
  let fixture: ComponentFixture<QuotesAndOrdersStatusCellTemplateComponent>;

  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [QuotesAndOrdersStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(QuotesAndOrdersStatusCellTemplateComponent);
      component = fixture.componentInstance;
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: QuotesAndOrdersStatus.Approved,
        expectedTranslationKey: 'approved',
      },
      {
        status: QuotesAndOrdersStatus.Canceled,
        expectedTranslationKey: 'canceled',
      },
      {
        status: QuotesAndOrdersStatus.Declined,
        expectedTranslationKey: 'declined',
      },
      {
        status: QuotesAndOrdersStatus.Pending,
        expectedTranslationKey: 'pending',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status ${testData.status}`, () => {
        const result = component.getTranslation(testData.status);

        expect(result).toEqual(testData.expectedTranslationKey);
      });
    });
  });

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: QuotesAndOrdersStatus.Approved,
        expectedBackgroundColor: '#006638',
      },
      {
        status: QuotesAndOrdersStatus.Canceled,
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: QuotesAndOrdersStatus.Declined,
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: QuotesAndOrdersStatus.Pending,
        expectedBackgroundColor: '#0063A3',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  describe('getTextColor', () => {
    const cases = [
      {
        status: QuotesAndOrdersStatus.Approved,
        expectedColor: '#FFFFFF',
      },
      {
        status: QuotesAndOrdersStatus.Canceled,
        expectedColor: '#FFFFFF',
      },
      {
        status: QuotesAndOrdersStatus.Declined,
        expectedColor: '#FFFFFF',
      },
      {
        status: QuotesAndOrdersStatus.Pending,
        expectedColor: '#FFFFFF',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct color for status ${testData.status}`, () => {
        const result = component.getTextColor(testData.status);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });

});
