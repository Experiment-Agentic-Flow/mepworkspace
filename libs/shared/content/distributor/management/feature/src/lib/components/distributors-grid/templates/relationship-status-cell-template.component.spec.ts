import { waitForAsync, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { RelationshipStatusCellTemplateComponent } from './relationship-status-cell-template.component';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';

describe('RelationshipStatusCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [RelationshipStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        provideZoneChangeDetection()
      ],
      }).compileComponents();
    })
  );

  describe('getTranslation', () => {
    const cases = [
      {
        status: RelationshipStatus.Approved,
        expectedTranslation: 'approved',
      },
      {
        status: RelationshipStatus.Rejected,
        expectedTranslation: 'rejected',
      },
      {
        status: RelationshipStatus.Submitted,
        expectedTranslation: 'submitted',
      },
      {
        status: RelationshipStatus.Available,
        expectedTranslation: 'available',
      },
      {
        status: 'Unknown',
        expectedTranslation: 'unknown',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getTranslation(testData.status);

        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getBackgroundColor', () => {
    const cases = [
      {
        status: RelationshipStatus.Approved,
        expectedBackgroundColor: '#1e8a44',
      },
      {
        status: RelationshipStatus.Rejected,
        expectedBackgroundColor: '#da212c',
      },
      {
        status: RelationshipStatus.Submitted,
        expectedBackgroundColor: '#fbad26',
      },
      {
        status: RelationshipStatus.Available,
        expectedBackgroundColor: '#cbcdd6',
      },
      {
        status: RelationshipStatus.Failed,
        expectedBackgroundColor: '#da212c',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct background color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getBackgroundColor(testData.status);

        expect(result).toEqual(testData.expectedBackgroundColor);
      });
    });
  });

  describe('getColor', () => {
    const cases = [
      {
        status: RelationshipStatus.Approved,
        expectedColor: '#ffffff',
      },
      {
        status: RelationshipStatus.Rejected,
        expectedColor: '#ffffff',
      },
      {
        status: RelationshipStatus.Submitted,
        expectedColor: '#252a2e',
      },
      {
        status: RelationshipStatus.Available,
        expectedColor: '#252a2e',
      },
      {
        status: RelationshipStatus.Failed,
        expectedColor: '#ffffff',
      }
    ];

    cases.forEach((testData) => {
      it(`should display the correct color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipStatusCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.getColor(testData.status);

        expect(result).toEqual(testData.expectedColor);
      });
    });
  });

  it('invalid status should display as Unknown', () => {
    const fixture = TestBed.createComponent(RelationshipStatusCellTemplateComponent);
    const component = fixture.componentInstance;

    const result = component.getTranslation('None');

    expect(result).toEqual('unknown');
  });
});
