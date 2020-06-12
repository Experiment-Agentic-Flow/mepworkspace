export class CompanySettings {
  constructor(region: string, industry: string) {
    this.Industry = industry;
    this.Region = region;
  }

  Industry: string;
  Region: string;
}
