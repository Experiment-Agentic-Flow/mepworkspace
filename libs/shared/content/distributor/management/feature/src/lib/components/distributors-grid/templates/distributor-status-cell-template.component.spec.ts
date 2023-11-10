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
        status: 'Unknown',
        expectedTranslation: 'unknown',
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
        expectedBackgroundColor: '#1e8a44',
      },
      {
        status: DistributorStatus.Rejected,
        expectedBackgroundColor: '#da212c',
      },
      {
        status: DistributorStatus.Submitted,
        expectedBackgroundColor: '#fbad26',
      },
      {
        status: DistributorStatus.Available,
        expectedBackgroundColor: '#cbcdd6',
      },
      {
        status: DistributorStatus.Failed,
        expectedBackgroundColor: '#da212c',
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
        expectedColor: '#ffffff',
      },
      {
        status: DistributorStatus.Rejected,
        expectedColor: '#ffffff',
      },
      {
        status: DistributorStatus.Submitted,
        expectedColor: '#252a2e',
      },
      {
        status: DistributorStatus.Available,
        expectedColor: '#252a2e',
      },
      {
        status: DistributorStatus.Failed,
        expectedColor: '#ffffff',
      }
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

  it('invalid status should display as Unknown', () => {
    const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getTranslation('None');

    expect(result).toEqual('unknown');
  });
});
