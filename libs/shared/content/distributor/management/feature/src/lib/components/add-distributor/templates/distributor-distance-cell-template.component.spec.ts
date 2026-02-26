import { waitForAsync, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DistributorDistanceCellTemplateComponent } from './distributor-distance-cell-template.component';

describe('DistributorDistanceCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorDistanceCellTemplateComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  describe('convertMetresToMiles', () => {
    const cases = [
      {
        distance: undefined,
        expectedMiles: undefined,
      },
      {
        distance: 1234.56,
        expectedMiles: 0.77,
      },
      {
        distance: 1609,
        expectedMiles: 1,
      },
      {
        distance: 3219,
        expectedMiles: 2.01,
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct distance converted to miles for ${testData.distance} metres`, () => {
        const fixture = TestBed.createComponent(DistributorDistanceCellTemplateComponent);
        const component = fixture.componentInstance;

        const result = component.convertMetresToMiles(testData.distance);

        expect(result).toEqual(testData.expectedMiles);
      });
    });
  });
});
