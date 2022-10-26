export enum Discriminator {
  US = 'US',
  UK = 'UK',
  CH = 'CH',
  CA = 'CA',
}

export enum DiscriminatorIndustry {
  Mechanical = 'Mechanical',
  Electrical = 'Electrical',
  HVAC = 'HVAC',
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
