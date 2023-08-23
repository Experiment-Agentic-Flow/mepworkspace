import { TestBed, inject } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { RegionsIndustriesHelper } from './regions-industries-helper';

describe('Service: RegionsIndustriesHelper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RegionsIndustriesHelper],
    });
  });

  it('should ...', inject([RegionsIndustriesHelper], (service: RegionsIndustriesHelper) => {
    expect(service).toBeTruthy();
  }));

  describe('checkIfSelectedRegionAndIndustriesAreSupported', () => {
    [
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [
              DiscriminatorIndustry.Electrical,
              DiscriminatorIndustry.Mechanical,
              DiscriminatorIndustry.HVAC,
            ],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
    ].forEach((testCase) =>
      it(`should return true when region=${testCase.region} and industry=${testCase.industry} are in ${JSON.stringify(
        testCase.regionsIndustries
      )}`, () => {
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        const result = regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
          testCase.regionsIndustries,
          testCase.region,
          testCase.industry
        );
        expect(result).toBeTrue();
      })
    );

    [
      {
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical],
      },
      {
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.UK,
        industry: [DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
          {
            region: Discriminator.CA,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
        ],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical],
      },
      {
        regionsIndustries: [],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: null,
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: undefined,
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: null,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: undefined,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: null,
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: undefined,
      },
    ].forEach((testCase) =>
      it(`should return false when region=${testCase.region} and industry=${JSON.stringify(
        testCase.industry
      )} are not in: ${JSON.stringify(testCase.regionsIndustries)}`, () => {
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        const result = regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
          testCase.regionsIndustries,
          testCase.region,
          testCase.industry
        );
        expect(result).toBeFalse();
      })
    );
  });

  describe('getOrderedSelectedSupportedIndustries', () => {
    [
      {
        regionsIndustries: [],
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: null,
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: undefined,
        region: Discriminator.US,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: null,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: undefined,
        industry: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: [],
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: null,
      },
      {
        regionsIndustries: [
          {
            region: Discriminator.US,
            industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
          },
          { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        ],
        region: Discriminator.US,
        industry: undefined,
      },
    ].forEach((testCase) =>
      it(`should return empty array when region=${testCase.region} and industry=${JSON.stringify(
        testCase.industry
      )} are not in: ${JSON.stringify(testCase.regionsIndustries)}`, () => {
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        const result = regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
          testCase.regionsIndustries,
          testCase.region,
          testCase.industry
        );
        expect(result).toEqual([]);
      })
    );

    it('should return the region industries in the preferred order', () => {
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      const expectedIndustries: DiscriminatorIndustry[] = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ];
      const supportedRegionsWithIndustries: RegionIndustries[] = [
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical] },
      ];
      const industries: DiscriminatorIndustry[] = [
        DiscriminatorIndustry.HVAC,
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ];
      const result = regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
        supportedRegionsWithIndustries,
        Discriminator.UK,
        industries
      );
      expect(result).toEqual(expectedIndustries);
    });
  });
});
