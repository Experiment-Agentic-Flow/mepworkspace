import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { DistributorStatusCellTemplateComponent } from './distributor-status-cell-template.component';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorStatusCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: DistributorStatus.Approved,
        expectedTranslation: 'approved',
      },
      {
        status: DistributorStatus.Rejected,
        expectedTranslation: 'rejected',
      },
      {
        status: DistributorStatus.Submitted,
        expectedTranslation: 'submitted',
      },
      {
        status: DistributorStatus.Available,
        expectedTranslation: 'available',
      },
      {
        status: DistributorStatus.ContractorRequested,
        expectedTranslation: 'requested',
      },
      {
        status: DistributorStatus.AuthorizedForApproval,
        expectedTranslation: 'authorized',
      },
      {
        status: 'Unknown',
        expectedTranslation: 'unknownStatus',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslation(testData.status);

        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: DistributorStatus.Approved,
        expectedBackgroundColor: '#76A030',
      },
      {
        status: DistributorStatus.Rejected,
        expectedBackgroundColor: '#C81922',
      },
      {
        status: DistributorStatus.Submitted,
        expectedBackgroundColor: '#FFBE00',
      },
      {
        status: DistributorStatus.Available,
        expectedBackgroundColor: '#E2E2E7',
      },
      {
        status: DistributorStatus.ContractorRequested,
        expectedBackgroundColor: undefined,
      },
      {
        status: DistributorStatus.AuthorizedForApproval,
        expectedBackgroundColor: undefined,
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  describe('getColor', () => {
    const cases = [
      {
        status: DistributorStatus.Approved,
        expectedColor: 'white',
      },
      {
        status: DistributorStatus.Rejected,
        expectedColor: 'white',
      },
      {
        status: DistributorStatus.Submitted,
        expectedColor: 'black',
      },
      {
        status: DistributorStatus.Available,
        expectedColor: 'black',
      },
      {
        status: DistributorStatus.ContractorRequested,
        expectedColor: 'black',
      },
      {
        status: DistributorStatus.AuthorizedForApproval,
        expectedColor: 'black',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getColor(testData.status);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });
});
