import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, Inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CompanyCategoryGridConfig } from './configuration/company-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { switchMap, combineLatest, of, Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../wbs-flags';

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
  readonly hvacIndustryEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);
  wbsInfoMessage: string;

  constructor(
    private companyCategoryGridConfig: CompanyCategoryGridConfig,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService,
    private router: Router,
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]) {

    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.wbsStateService.companySettings$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope)
    ]).pipe(
      takeUntilDestroyed(),
      switchMap(([companySettings]) => {
        const availableIndustry = this.setAvailableIndustry(this.hvacIndustryEnabled());
        return this.wbsFacade.getCompanyCategoriesWithoutTier(companySettings.region, availableIndustry)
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

      this.wbsInfoMessage = this.translocoService.translate('wbs.wbsInfoMessage.companyWbsInfo');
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

  private setAvailableIndustry(hvacEnabled: boolean): DiscriminatorIndustry[] {
    // Electrical and Mechanical are always enabled
    const industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
    if (hvacEnabled) {
      industries.push(DiscriminatorIndustry.HVAC);
    }
    return industries;
  }
}
