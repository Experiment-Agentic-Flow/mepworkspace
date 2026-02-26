import { TestBed, waitForAsync } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { OrderErpSyncStatusCellTemplateComponent } from "./order-erp-sync-status-cell-template.component";
import { ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";

describe('OrderErpSyncStatusCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [OrderErpSyncStatusCellTemplateComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: ProgressStatusEnum.InProgress,
        expectedBackgroundColor: '#0063A3'
      },
      {
        status: ProgressStatusEnum.Completed,
        expectedBackgroundColor: '#006638'
      },
      {
        status: ProgressStatusEnum.Failed,
        expectedBackgroundColor: '#DA212C'
      },
      {
        status: 'unknown',
        expectedBackgroundColor: ''
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct border color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(OrderErpSyncStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });
});
