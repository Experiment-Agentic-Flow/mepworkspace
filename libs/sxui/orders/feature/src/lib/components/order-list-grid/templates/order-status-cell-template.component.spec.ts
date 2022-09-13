import { TestBed, waitForAsync } from "@angular/core/testing";
import { OrderStatusEnum } from "@hcworkspace/sxui/orders/model";
import { TranslocoLocaleService } from "@ngneat/transloco-locale";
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
          }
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
        expectedTranslation: 'changesPending'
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

  it('invalid status should display as Unknown', () => {
    const fixture = TestBed.createComponent(OrderStatusCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getTranslation('None');

    expect(result).toEqual('unknown');
  });
});
