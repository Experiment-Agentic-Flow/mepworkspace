import { Injectable, OnDestroy } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { CompanySettingsService } from '@hcworkspace/application-settings';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig implements OnDestroy {
  unsubscribe$ = new Subject();
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private companySettingsService: CompanySettingsService
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const distributorManagement$ = combineLatest([
      this.companySettingsService.getCompanySettings(),
      this.licenseFacade.featureDistributorManagement$,
    ]).pipe(
      map(([companySettings, featureDistributorManagement]) => {
        const viewTypeIndustry = this.getViewTypeIndustry(companySettings);
        switch (viewTypeIndustry) {
          case ContentViewType.NAElectrical:
          case ContentViewType.UK:
            return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];

          case ContentViewType.NAMechanical:
          case ContentViewType.Swiss:
          default:
            return [];
        }
      }),
      takeUntil(this.unsubscribe$)
    );

    const projectsLink = [this.menuDefinition.projects()];
    this.menuOptions$ = combineLatest([projectsLink, distributorManagement$]).pipe(
      map(([projectOrEstimates, distributorManagement]) => {
        const menuTopItems: Menu[] = [].concat(projectOrEstimates);

        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          distributorManagement,
          this.menuDefinition.contacts()
        );

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuButtomItems,
        };

        return menuOptions;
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
