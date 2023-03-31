import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesHelper {
  checkIfSelectedRegionAndIndustriesAreSupported(
    supportedRegionsWithIndustries: RegionIndustries[],
    selectedRegion: string,
    selectedIndustries: DiscriminatorIndustry[]
  ): boolean {
    if (!selectedRegion || !this.isValidList(supportedRegionsWithIndustries) || !this.isValidList(selectedIndustries)) {
      return false;
    }

    const industriesResult = this.getSelectedSupportedIndustries(
      supportedRegionsWithIndustries,
      selectedRegion,
      selectedIndustries
    );

    return industriesResult.length > 0;
  }

  getOrderedSelectedSupportedIndustries(
    supportedRegionsWithIndustries: RegionIndustries[],
    selectedRegion: string,
    selectedIndustries: DiscriminatorIndustry[]
  ): DiscriminatorIndustry[] {
    if (!selectedRegion || !this.isValidList(supportedRegionsWithIndustries) || !this.isValidList(selectedIndustries)) {
      return [];
    }

    const selectedAndSupportedIndustries = this.getSelectedSupportedIndustries(
      supportedRegionsWithIndustries,
      selectedRegion,
      selectedIndustries
    );

    return this.sortIndustriesByPreferredOrder(selectedAndSupportedIndustries);
  }

  private getSelectedSupportedIndustries(
    supportedRegionsWithIndustries: RegionIndustries[],
    selectedRegion: string,
    selectedIndustries: DiscriminatorIndustry[]
  ): DiscriminatorIndustry[] {
    for (let i = 0; i < supportedRegionsWithIndustries.length; i++) {
      if (supportedRegionsWithIndustries[i].region === selectedRegion) {
        const supportedIndustries = supportedRegionsWithIndustries[i].industries;
        // checked if selectedIndustries contains the industries accepted by the application
        const selectedSupportedIndustriesResult = selectedIndustries.filter((item) =>
          supportedIndustries.includes(item)
        );

        return selectedSupportedIndustriesResult;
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

  private isValidList(list: {}[]): boolean {
    if (!list || list.length === 0) {
      return false;
    }
    return true;
  }
}
