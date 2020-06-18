export class CompanySettings {
  constructor(region: string, industry: string, countryCode?: string, tenant?: string) {
    this.CountryCode = countryCode;
    this.Industry = industry;
    this.Region = region;
    this.Tenant = tenant;
  }

  CountryCode: string;
  Industry: string;
  Region: string;
  Tenant: string;
}
