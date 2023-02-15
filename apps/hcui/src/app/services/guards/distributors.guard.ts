import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { environment } from '../../../environments/environment';
import { ApplicationSettingsService } from '@hcworkspace/shared/application-settings/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DistributorsGuard implements CanActivate, CanActivateChild {
  constructor(
    private licenseFacade: LicenseFacade,
    private applicationSettingsService: ApplicationSettingsService,
    private customerFacade: CustomerFacade,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  canActivateChild(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.activateRoute(next);
  }

  activateRoute(next: ActivatedRouteSnapshot) {
    let redirect = 'projects';
    const redirectTo = next.data?.distributorGuard?.redirectTo;
    const useDefaultRedirect = next.data?.distributorGuard?.useDefaultRedirect;
    if (useDefaultRedirect === false && redirectTo !== '') {
      redirect = redirectTo;
    }

    return combineLatest([
      this.applicationSettingsService.getApplicationSettings(),
      this.licenseFacade.featureDistributorManagement$,
      this.licenseFacade.featureDistributorManagementUK$,
      this.customerFacade.sku$,
      this.licenseFacade.featureImproveIndustrySelection$,
    ]).pipe(
      take(1),
      switchMap(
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
                ? of(true)
                : this.buildTree(redirect);
            case ContentViewType.UK:
              return featureDistributorManagementUK && !this.isTrialCustomer(selectedCustomerSku)
                ? of(true)
                : this.buildTree(redirect);
            case ContentViewType.NAMechanical:
            case ContentViewType.Swiss:
            default:
              return this.buildTree(redirect);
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
