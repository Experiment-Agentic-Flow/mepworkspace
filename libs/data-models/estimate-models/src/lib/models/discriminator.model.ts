export enum Discriminator {
  US = 'US',
  UK = 'UK',
  CH = 'CH',
  CA = 'CA'
}

export enum DiscriminatorIndustry {
  Mechanical = 'Mechanical',
  Electrical = 'Electrical'
}

export class RegionIndustryOption {
  public name: string;
  public region: Discriminator;
  public industry: DiscriminatorIndustry;
}
