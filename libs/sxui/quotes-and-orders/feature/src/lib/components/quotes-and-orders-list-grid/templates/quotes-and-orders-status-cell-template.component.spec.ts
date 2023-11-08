import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { QuotesAndOrdersStatusCellTemplateComponent } from './quotes-and-orders-status-cell-template.component';

describe('QuotesAndOrdersStatusCellTemplateComponent', () => {
  let component: QuotesAndOrdersStatusCellTemplateComponent;
  let fixture: ComponentFixture<QuotesAndOrdersStatusCellTemplateComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [QuotesAndOrdersStatusCellTemplateComponent],
      }).compileComponents();
      fixture = TestBed.createComponent(QuotesAndOrdersStatusCellTemplateComponent);
      component = fixture.componentInstance;
    })
  );

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: "Approved",
        expectedBackgroundColor: '#006638',
      },
      {
        status: "Canceled",
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: "Declined",
        expectedBackgroundColor: '#DA212C',
      },
      {
        status: "Pending",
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
        status: "Approved",
        expectedColor: '#FFFFFF',
      },
      {
        status: "Canceled",
        expectedColor: '#FFFFFF',
      },
      {
        status: "Declined",
        expectedColor: '#FFFFFF',
      },
      {
        status: "Pending",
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
