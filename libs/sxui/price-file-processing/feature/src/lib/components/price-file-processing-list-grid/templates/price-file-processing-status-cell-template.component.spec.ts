import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PriceFileStatus } from '@hcworkspace/sxui/price-file-processing/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { PriceFileProcessingStatusCellTemplateComponent } from './price-file-processing-status-cell-template.component';

describe('PriceFileProcessingStatusCellTemplateComponent', () => {
  let component: PriceFileProcessingStatusCellTemplateComponent;
  let fixture: ComponentFixture<PriceFileProcessingStatusCellTemplateComponent>;

  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PriceFileProcessingStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
      fixture = TestBed.createComponent(PriceFileProcessingStatusCellTemplateComponent);
      component = fixture.componentInstance;
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: PriceFileStatus.Completed,
        expectedTranslationKey: 'completed',
      },
      {
        status: PriceFileStatus.Failed,
        expectedTranslationKey: 'failed',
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
        status: PriceFileStatus.Completed,
        expectedBackgroundColor: '#006638',
        processedPercentage: 100
      },
      {
        status: PriceFileStatus.Failed,
        expectedBackgroundColor: '#DA212C',
        processedPercentage: 0
      },
      {
        status: PriceFileStatus.Completed,
        expectedBackgroundColor: '#FBAD26',
        processedPercentage: 99
      },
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
        status: PriceFileStatus.Completed,
        expectedColor: '#FFFFFF',
        processedPercentage: 100
      },
      {
        status: PriceFileStatus.Failed,
        expectedColor: '#FFFFFF',
        processedPercentage: 0
      },
      {
        status: PriceFileStatus.Completed,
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
