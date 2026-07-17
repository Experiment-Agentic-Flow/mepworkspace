import { TestBed } from '@angular/core/testing';
import { RegionService } from './region.service';
describe('RegionService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RegionService],
    });
  });

  it('should be created', () => {
    const regionService = TestBed.inject(RegionService);

    expect(regionService).toBeTruthy();
  });

  describe('getCurrencyBasedOnRegion', () => {
    [
      { region: 'UK', expected: '£' },
      { region: 'US', expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it(`should return currency symbol ${testCase.expected} on when region is  ${testCase.region}`, () => {
        const regionService = TestBed.inject(RegionService);

        expect(regionService.getCurrencySymbolBasedOnRegion(testCase.region)).toEqual(testCase.expected);
      });
    });
  });
});
