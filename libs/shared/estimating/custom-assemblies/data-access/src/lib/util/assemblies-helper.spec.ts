import { TestBed, inject } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssembliesHelper } from './assemblies-helper';

describe('Service: AssembliesHelper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssembliesHelper],
    });
  });

  it('should ...', inject([AssembliesHelper], (service: AssembliesHelper) => {
    expect(service).toBeTruthy();
  }));

  [
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ],
      region: Discriminator.US,
      industry: [DiscriminatorIndustry.Electrical],
    },
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ],
      region: Discriminator.US,
      industry: [DiscriminatorIndustry.Electrical],
    },
  ].forEach((testCase) =>
    it(`should return ${testCase.expected} when region ${testCase.region} and industry ${testCase.industry} are in ${testCase.regionsIndustries}`, () => {
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);
      const result = assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
        testCase.regionsIndustries,
        testCase.region,
        testCase.industry
      );
      expect(result).toEqual(testCase.expected);
    })
  );

  [
    {
      expected: false,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ],
      region: Discriminator.US,
      industry: [DiscriminatorIndustry.Mechanical],
    },
    {
      expected: false,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      ],
      region: Discriminator.UK,
      industry: [DiscriminatorIndustry.Electrical],
    },
  ].forEach((testCase) =>
    it(`should return ${testCase.expected} when region ${testCase.region} and industry ${testCase.industry} are not in ${testCase.regionsIndustries}`, () => {
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);
      const result = assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
        testCase.regionsIndustries,
        testCase.region,
        testCase.industry
      );
      expect(result).toEqual(testCase.expected);
    })
  );

  it('getOrderedRegionIndustries should return the region industries in the preferred order', () => {
    const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);
    const expectedIndustries: DiscriminatorIndustry[] = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ];
    const regionsIndustries: RegionIndustries[] = [
      { region: Discriminator.UK, industries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical] },
    ];
    const industries: DiscriminatorIndustry[] = [
      DiscriminatorIndustry.HVAC,
      DiscriminatorIndustry.Mechanical,
      DiscriminatorIndustry.Electrical,
    ];
    const result = assembliesHelper.getOrderedSelectedSupportedIndustries(regionsIndustries, Discriminator.UK, industries);
    expect(result).toEqual(expectedIndustries);
  });
});
