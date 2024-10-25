export enum Discriminator {
  US = 'US',
  UK = 'UK',
  CA = 'CA',
}

// TODO - HON-29038 - Remove/move this duplicated enum
// Contains all possible industries for an estimate/job
export enum DiscriminatorIndustry {
  Mechanical = 'Mechanical',
  Electrical = 'Electrical',
  HVAC = 'HVAC',
  ICT = 'ICT',
  SheetMetal = 'SheetMetal',
  SpecialtyConstruction = 'SpecialtyConstruction',
  GeneralConstruction = 'GeneralConstruction',
}

export enum ContentLanguage {
  EN = 'en',
  DECH = 'de-CH',
  FRCH = 'fr-CH',
}

export class RegionIndustryOption {
  public name: string;
  public region: Discriminator;
  public industry: DiscriminatorIndustry;
}
