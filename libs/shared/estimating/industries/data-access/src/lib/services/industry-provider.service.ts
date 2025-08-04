import { Injectable } from '@angular/core';
import { IndustriesConfigService } from '@hcworkspace/shared/estimating/industries/api';
import { Industry, IndustryData } from '@hcworkspace/shared/estimating/industries/model';
import { TranslocoService } from '@jsverse/transloco';

/**
 * A service that provides consistent industries across multiple features in the application
 */
@Injectable({
  providedIn: 'root',
})
export class IndustryProviderService {
  constructor(
    private industriesConfigService: IndustriesConfigService,
    private translocoService: TranslocoService
  ) {}

  /**
   * Gets industry options based on the application name
   * @param application The application name ('LiveCount' or 'EstimationMEP')
   */
  getIndustries(): IndustryData[] {
    return this.industriesConfigService.industries
      ? this.industriesConfigService.industries.map((industry) => this.createIndustry(industry))
      : this.getAllIndustries();
  }

  /**
   * Get all available industries
   * @returns An array of all industry options
   */
  private getAllIndustries() {
    return Object.values(Industry).map((industry) => this.createIndustry(industry));
  }

  /**
   * Creates a formatted industry object with localized label
   */
  private createIndustry(industry: Industry): IndustryData {
    return {
      type: industry,
      name: this.translocoService.translate(`sharedIndustries.industry.${industry.toLowerCase()}`),
    };
  }
}
