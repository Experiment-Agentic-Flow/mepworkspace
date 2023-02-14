import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { environment } from '../../environments/environment';
import { ApplicationSettingsService } from 'libs/shared/application-settings/data-access/src/lib/services/application-settings.service';

@Injectable({ providedIn: 'root' })
export class MyDistributorsMenuService {
  distributorManagement$: Observable<Menu[]>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private applicationSettingsService: ApplicationSettingsService,
    private customerFacade: CustomerFacade
  ) {
    this.distributorManagement$ = combineLatest([
      this.applicationSettingsService.getApplicationSettings(),
      this.licenseFacade.featureDistributorManagement$,
      this.licenseFacade.featureDistributorManagementUK$,
      this.customerFacade.sku$,
      this.licenseFacade.featureImproveIndustrySelection$,
    ]).pipe(
      map(
        ([
          companySettings,
          featureDistributorManagement,
          featureDistributorManagementUK,
          selectedCustomerSku,
          featureImproveIndustrySelection,
        ]) => {
          const viewTypeIndustry = this.getViewTypeIndustry(companySettings, featureImproveIndustrySelection);
          switch (viewTypeIndustry) {
            case ContentViewType.NAElectrical:
              return featureDistributorManagement && !this.isTrialCustomer(selectedCustomerSku)
                ? [this.menuDefinition.myDistributors()]
                : [];
            case ContentViewType.UK:
              return featureDistributorManagementUK && !this.isTrialCustomer(selectedCustomerSku)
                ? [this.menuDefinition.myDistributors()]
                : [];
            case ContentViewType.NAMechanical:
            case ContentViewType.Swiss:
            default:
              return [];
          }
        }
      )
    );
  }

  private getViewTypeIndustry(companySettings: CompanySettings, featureImproveIndustrySelection): ContentViewType {
    switch (companySettings.region) {
      case 'UK':
        return ContentViewType.UK;

      case 'US':
      case 'CA':
        if (featureImproveIndustrySelection && companySettings.selectedIndustries?.length > 0) {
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

  private isTrialCustomer(selectedCustomerSku: string): boolean {
    return environment.productSKUs.filter((productSKU) => productSKU.sku === selectedCustomerSku).length === 0
      ? true
      : false;
  }
}
