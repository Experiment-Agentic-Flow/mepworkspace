import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesHelper {
  checkRegionWithIndustries(
    regionsIndustries: RegionIndustries[],
    region: string,
    industries: DiscriminatorIndustry[]
  ): boolean {
    if (!region || regionsIndustries?.length === 0) {
      return false;
    }
    const industriesResult = this.getOrderedRegionIndustries(regionsIndustries, region, industries);

    return industriesResult.length > 0;
  }

  getOrderedRegionIndustries(
    regionsIndustries: RegionIndustries[],
    region: string,
    industries: DiscriminatorIndustry[]
  ): DiscriminatorIndustry[] {
    for (let i = 0; i < regionsIndustries.length; i++) {
      if (regionsIndustries[i].region === region) {
        const allIndustries = [industries, regionsIndustries[i].industries];
        // checked if selectedIndustries contains the industries accepted by the application
        const industriesResult = allIndustries.reduce((a, b) => a.filter((c) => b.includes(c)));

        if (industriesResult.length > 0) {
          return this.sortIndustriesByPreferredOrder(industriesResult as DiscriminatorIndustry[]);
        }
      }
    }
    return [];
  }

  private sortIndustriesByPreferredOrder(industries: DiscriminatorIndustry[]) {
    const orderedIndustries: DiscriminatorIndustry[] = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
      DiscriminatorIndustry.HVAC,
    ];
    industries.sort((a, b) => orderedIndustries.indexOf(a) - orderedIndustries.indexOf(b));
    return industries;
  }
}
