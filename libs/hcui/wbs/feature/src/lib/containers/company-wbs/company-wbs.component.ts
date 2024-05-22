import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CompanyCategoryGridConfig } from './configuration/company-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { switchMap, combineLatest, of, Observable } from 'rxjs';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService } from '@ngneat/transloco';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';

@Component({
  selector: 'mep-company-wbs',
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule, WbsCategoryGridComponent],
  providers: [
    CompanyCategoryGridConfig,
    WbsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
})
export class CompanyWbsComponent {
  gridOptions: MEPGridOptions;
  wbsList: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }[];
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private companyCategoryGridConfig: CompanyCategoryGridConfig,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService,
    private router: Router,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]) {

    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.wbsStateService.companySettings$,
      this.wbsStateService.featureProFixedWBS$,
      this.wbsStateService.featureHvacIndustry$,
      this.wbsStateService.featureEstimateLevelWBS$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope)
    ]).pipe(
      takeUntilDestroyed(),
      switchMap(([companySettings, featureProFixedWBS, hvacIndustryEnabled, featureEstimateLevelWBS]) => {
        if(!featureEstimateLevelWBS) {
          const tier = featureProFixedWBS ? Tier.Pro : Tier.Base;

        return this.wbsFacade.getCompanyCategories(companySettings.region, tier, this.setAvailableIndustry(companySettings.selectedIndustries, hvacIndustryEnabled));
        }
        else{
          const availableIndustry = this.setAvailableIndustry(companySettings.selectedIndustries, hvacIndustryEnabled);
          return this.wbsFacade.getCompanyCategoriesWithoutTier(companySettings.region, availableIndustry)
        }   
      })
    ).subscribe((companyCategories) => {
      this.isTranslationLoaded$ = of(true);
      this.gridOptions = this.companyCategoryGridConfig.getGridOptions();

      this.wbsList = companyCategories.map((category) => ({
        id: category.id,
        name: this.translocoService.translate('workBreakdownStructure.treeNames.' + category.name),
        treeName: category.name,
        forestId: category.forestId,
        industry: category.industry
      }));

      this.sortWbsByNameAndIndustry(this.wbsList);

      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.wbsList
        }),
      });
    });
  }

  sortWbsByNameAndIndustry(list: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[]) {
    list.sort((a, b) => {
      if (a.name === b.name) {
        return a.industry.localeCompare(b.industry);
      }
      return a.name.localeCompare(b.name);
    });
  }

  openSelectedCategory(wbsCategory: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/mycontent/companywbs/', wbsCategory.name]);
  }

  private setAvailableIndustry(companyIndustries: DiscriminatorIndustry[] = [], hvacEnabled: boolean): DiscriminatorIndustry[] {
    if (!hvacEnabled) {
      return companyIndustries.filter(industry => industry !== DiscriminatorIndustry.HVAC);
    }
    return companyIndustries
  }
}
