import { Injectable, OnDestroy } from '@angular/core';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { CompanySettingsService } from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class MyDistributorsMenuService implements OnDestroy {
  unsubscribe$ = new Subject();
  distributorManagement$: Observable<Menu[]>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private companySettingsService: CompanySettingsService
  ) {
    this.distributorManagement$ = combineLatest([
      this.companySettingsService.getCompanySettings(),
      this.licenseFacade.featureDistributorManagement$,
    ]).pipe(
      map(([companySettings, featureDistributorManagement]) => {
        const viewTypeIndustry = this.getViewTypeIndustry(companySettings);
        switch (viewTypeIndustry) {
          case ContentViewType.NAElectrical:
            return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];
          case ContentViewType.UK:          
          case ContentViewType.NAMechanical:
          case ContentViewType.Swiss:
          default:
            return [];
        }
      }),
      takeUntil(this.unsubscribe$)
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
