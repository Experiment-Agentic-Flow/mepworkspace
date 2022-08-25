import { Injectable } from '@angular/core';
import { CompanySettingsService } from '@hcworkspace/application-settings';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Menu } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuDefinition } from '../menu/menu-definition';

@Injectable({ providedIn: 'root' })
export class MyDistributorsMenuService {
  distributorManagement$: Observable<Menu[]>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private companySettingsService: CompanySettingsService,
    private customerFacade: CustomerFacade
  ) {
    this.distributorManagement$ = combineLatest([
      this.companySettingsService.getCompanySettings(),
      this.licenseFacade.featureDistributorManagement$,
      this.customerFacade.sku$,
    ]).pipe(
      map(([companySettings, featureDistributorManagement, selectedCustomerSku]) => {
        const viewTypeIndustry = this.getViewTypeIndustry(companySettings);
        switch (viewTypeIndustry) {
          case ContentViewType.NAElectrical:
            return featureDistributorManagement && !this.isTrialCustomer(selectedCustomerSku)
              ? [this.menuDefinition.myDistributors()]
              : [];
          case ContentViewType.UK:
          case ContentViewType.NAMechanical:
          case ContentViewType.Swiss:
          default:
            return [];
        }
      })
    );
  }

  private getViewTypeIndustry(companySettings: CompanySettings): ContentViewType {
    switch (companySettings.region) {
      case 'UK':
        return ContentViewType.UK;

      case 'US':
      case 'CA':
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
