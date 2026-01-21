import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PriceFileProcessingStatusCellTemplateComponent } from './price-file-processing-status-cell-template.component';

describe('PriceFileProcessingStatusCellTemplateComponent', () => {
  let component: PriceFileProcessingStatusCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingStatusCellTemplateComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PriceFileProcessingStatusCellTemplateComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
      fixture = TestBed.createComponent(PriceFileProcessingStatusCellTemplateComponent);
      component = fixture.componentInstance;
    })
  );

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: "Completed",
        expectedBackgroundColor: '#006638',
        processedPercentage: 100
      },
      {
        status: "Failed",
        expectedBackgroundColor: '#DA212C',
        processedPercentage: 0
      },
      {
        status: "Completed",
        expectedBackgroundColor: '#FBAD26',
        processedPercentage: 99
      },
      {
        status: "statusTest",
        expectedBackgroundColor: '',
        processedPercentage: 0
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const result = component.getBackgroundColor(testData.status, testData.processedPercentage);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  describe('getTextColor', () => {
    const cases = [
      {
        status: "Completed",
        expectedColor: '#FFFFFF',
        processedPercentage: 100
      },
      {
        status: "Failed",
        expectedColor: '#FFFFFF',
        processedPercentage: 0
      },
      {
        status: "Completed",
        expectedColor: '#252A2E',
        processedPercentage: 99
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct color for status ${testData.status}`, () => {
        const result = component.getTextColor(testData.status, testData.processedPercentage);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });
});
