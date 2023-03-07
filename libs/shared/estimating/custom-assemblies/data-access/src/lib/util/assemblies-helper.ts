import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesHelper {
  availableIndustries: DiscriminatorIndustry[];

  checkRegionWithIndustries(
    regionsIndustries: RegionIndustries[],
    region: string,
    industries: DiscriminatorIndustry[]
  ): boolean {
    for (let i = 0; i < regionsIndustries.length; i++) {
      if (regionsIndustries[i].region === region) {
        const allIndustries = [industries, regionsIndustries[i].industries];
        // checked if selectedIndustries contains the industries accepted by the application
        const industriesResult = allIndustries.reduce((a, b) => a.filter((c) => b.includes(c)));
        this.availableIndustries = industriesResult as DiscriminatorIndustry[];

        if (industriesResult.length > 0) {
          return true;
        }
      }
    }
    return false;
  }
}
