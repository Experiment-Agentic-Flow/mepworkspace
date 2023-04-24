import { TestBed, waitForAsync } from "@angular/core/testing";
import { OrderErpSyncStatusCellTemplateComponent } from "./order-erp-sync-status-cell-template.component";
import { ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";

describe('OrderErpSyncStatusCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [OrderErpSyncStatusCellTemplateComponent],
      }).compileComponents();
    })
  );

  describe('getTextColor', () => {
    const cases = [
      {
        status: ProgressStatusEnum.Pending,
        expectedTextColor: '#464B52'
      },
      {
        status: ProgressStatusEnum.InProgress,
        expectedTextColor: '#0063A3'
      },
      {
        status: ProgressStatusEnum.Completed,
        expectedTextColor: '#006638'
      },
      {
        status: ProgressStatusEnum.Failed,
        expectedTextColor: '#AB1F26'
      },
      {
        status: 'unknown',
        expectedTextColor: ''
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct text color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderErpSyncStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getTextColor(testData.status);

        expect(result).toEqual(testData.expectedTextColor);
      });
    });
  });

  describe('getBorderColor', () => {
    const cases = [
      {
        status: ProgressStatusEnum.Pending,
        expectedBorderColor: '#464B52'
      },
      {
        status: ProgressStatusEnum.InProgress,
        expectedBorderColor: '#0063A3'
      },
      {
        status: ProgressStatusEnum.Completed,
        expectedBorderColor: '#1E8A44'
      },
      {
        status: ProgressStatusEnum.Failed,
        expectedBorderColor: '#DA212C'
      },
      {
        status: 'unknown',
        expectedBorderColor: ''
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct border color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderErpSyncStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getBorderColor(testData.status);

        expect(result).toEqual(testData.expectedBorderColor);
      });
    });
  });
});
