import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsService } from '@hcworkspace/shared/application-settings/data-access';

@Injectable({ providedIn: 'root' })
export class MyDistributorsMenuService {
  distributorManagement$: Observable<Menu[]>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private applicationSettingsService: ApplicationSettingsService
  ) {
    this.distributorManagement$ = combineLatest([
      this.applicationSettingsService.getApplicationSettings(),
      this.licenseFacade.featureDistributorManagement$,
      this.licenseFacade.featureDistributorManagementUK$,
      this.licenseFacade.featureDistributorManagementNAMech$,
    ]).pipe(
      map(
        ([
          companySettings,
          featureDistributorManagement,
          featureDistributorManagementUK,
          featureDistributorManagementNAMech,
        ]) => {
          const viewTypeIndustry = this.getViewTypeIndustry(companySettings);
          switch (viewTypeIndustry) {
            case ContentViewType.NAElectrical:
              return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];
            case ContentViewType.UK:
              return featureDistributorManagementUK ? [this.menuDefinition.myDistributors()] : [];
            case ContentViewType.NAMechanical:
              return featureDistributorManagementNAMech ? [this.menuDefinition.myDistributors()] : [];
            default:
              return [];
          }
        }
      )
    );
  }

  private getViewTypeIndustry(companySettings: CompanySettings): ContentViewType {
    switch (companySettings.region) {
      case 'UK':
        return ContentViewType.UK;

      case 'US':
      case 'CA':
        if (companySettings.selectedIndustries?.length > 0) {
          return companySettings.selectedIndustries.includes(DiscriminatorIndustry.Electrical)
            ? ContentViewType.NAElectrical
            : ContentViewType.NAMechanical;
        }

        return companySettings.industry === DiscriminatorIndustry.Electrical
          ? ContentViewType.NAElectrical
          : ContentViewType.NAMechanical;

      case 'CH':
        return ContentViewType.Swiss;
    }
  }
}
