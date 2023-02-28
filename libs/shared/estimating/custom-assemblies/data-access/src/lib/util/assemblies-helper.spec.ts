import { TestBed, inject } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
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
      const result = assembliesHelper.checkRegionWithIndustries(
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
      const result = assembliesHelper.checkRegionWithIndustries(
        testCase.regionsIndustries,
        testCase.region,
        testCase.industry
      );
      expect(result).toEqual(testCase.expected);
    })
  );

  [
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      ],
      region: Discriminator.US,
      estimateIndustry: DiscriminatorIndustry.Electrical,
    },
    {
      expected: false,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      ],
      region: Discriminator.US,
      estimateIndustry: DiscriminatorIndustry.Mechanical,
    },
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      ],
      region: Discriminator.CA,
      estimateIndustry: DiscriminatorIndustry.Electrical,
    },
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      ],
      region: Discriminator.UK,
      estimateIndustry: DiscriminatorIndustry.Mechanical,
    },
    {
      expected: true,
      regionsIndustries: [
        { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
        { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      ],
      region: Discriminator.UK,
      estimateIndustry: DiscriminatorIndustry.Mechanical,
    },
  ].forEach((testCase) =>
    it(`should return ${testCase.expected} based on region ${testCase.region}, estimate industry ${testCase.estimateIndustry} and ${testCase.regionsIndustries}`, () => {
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);
      const result = assembliesHelper.checkRegionWithEstimate(
        testCase.regionsIndustries,
        testCase.region,
        testCase.estimateIndustry
      );
      expect(result).toEqual(testCase.expected);
    })
  );
});
