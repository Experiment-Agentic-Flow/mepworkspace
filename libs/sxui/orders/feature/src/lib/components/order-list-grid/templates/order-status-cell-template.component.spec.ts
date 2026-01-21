import { TestBed, waitForAsync } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { OrderStatusEnum } from "@hcworkspace/sxui/orders/model";
import { TranslocoLocaleService } from "@jsverse/transloco-locale";
import { OrderStatusCellTemplateComponent } from "./order-status-cell-template.components";

describe('OrderStatusCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any> {
    localizeNumber() {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [OrderStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub
          },
        provideZoneChangeDetection()
      ]
      }).compileComponents();
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: OrderStatusEnum.Draft,
        expectedTranslation: 'draft'
      },
      {
        status: OrderStatusEnum.Submitted,
        expectedTranslation: 'submitted'
      },
      {
        status: OrderStatusEnum.Ordered,
        expectedTranslation: 'ordered'
      },
      {
        status: OrderStatusEnum.Declined,
        expectedTranslation: 'declined'
      },
      {
        status: OrderStatusEnum.ChangesPending,
        expectedTranslation: 'review'
      },
      {
        status: 'Unknown',
        expectedTranslation: 'unknown',
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslation(testData.status);

        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getTextColor', () => {
    const cases = [
      {
        status: OrderStatusEnum.Draft,
        expectedTextColor: '#252A2E'
      },
      {
        status: OrderStatusEnum.Submitted,
        expectedTextColor: '#FFFFFF'
      },
      {
        status: OrderStatusEnum.Ordered,
        expectedTextColor: '#FFFFFF'
      },
      {
        status: OrderStatusEnum.Declined,
        expectedTextColor: '#FFFFFF'
      },
      {
        status: OrderStatusEnum.ChangesPending,
        expectedTextColor: '#252A2E'
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct text color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getTextColor(testData.status);

        expect(result).toEqual(testData.expectedTextColor);
      });
    });
  });

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: OrderStatusEnum.Draft,
        expectedBackgroundColor: '#CBCDD6'
      },
      {
        status: OrderStatusEnum.Submitted,
        expectedBackgroundColor: '#0063A3'
      },
      {
        status: OrderStatusEnum.Ordered,
        expectedBackgroundColor: '#006638'
      },
      {
        status: OrderStatusEnum.Declined,
        expectedBackgroundColor: '#DA212C'
      },
      {
        status: OrderStatusEnum.ChangesPending,
        expectedBackgroundColor: '#FBAD26'
      },
      {
        status: 'unknown',
        expectedBackgroundColor: ''
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  it('invalid status should display as Unknown', () => {
    const fixture = TestBed.createComponent(OrderStatusCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getTranslation('None');

    expect(result).toEqual('unknown');
  });
});
