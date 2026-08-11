import { CommonModule } from '@angular/common';
import { Component, Inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import {
  featureScopeFactory,
  featureScopeName,
  WbsCategoryGridComponent,
  WbsGridColumnDefinition,
} from '@hcworkspace/shared/estimating/wbs/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Observable, of, switchMap } from 'rxjs';
import { FeatureFlags } from '../../../../../wbs-flags';
import { CompanyCategoryGridConfig } from './configuration/company-category-grid-config';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

@Component({
  selector: 'mep-company-wbs',
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule, WbsCategoryGridComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    CompanyCategoryGridConfig,
    WbsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class CompanyWbsComponent {
  gridOptions: MEPGridOptions;
  wbsList: { id: string; name: string; treeName: string; forestId: string; industry: Industry }[];
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);
  readonly hvacIndustryEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);
  wbsInfoMessage: string;

  constructor(
    private companyCategoryGridConfig: CompanyCategoryGridConfig,
    private wbsFacade: WbsFacade,
    private applicationSettingsApi: ApplicationSettingsApi,
    private translocoService: TranslocoService,
    private router: Router,
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.applicationSettingsApi.applicationSettings$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope),
    ])
      .pipe(
        takeUntilDestroyed(),
        switchMap(([companySettings]) => {
          const availableIndustry = this.setAvailableIndustry(this.hvacIndustryEnabled());
          return this.wbsFacade.getCompanyCategoriesWithoutTier(companySettings.region, availableIndustry);
        })
      )
      .subscribe((companyCategories) => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.companyCategoryGridConfig.getGridOptions();

        this.wbsList = companyCategories.map((category) => ({
          id: category.id,
          name: this.translocoService.translate('workBreakdownStructure.treeNames.' + category.name),
          treeName: category.name,
          forestId: category.forestId,
          industry: category.industry,
        }));

        this.sortWbsByNameAndIndustry(this.wbsList);

        this.gridOptions.dataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: this.wbsList,
          }),
        });

        this.wbsInfoMessage = this.translocoService.translate('wbs.wbsInfoMessage.companyWbsInfo');
      });
  }

  sortWbsByNameAndIndustry(list: { id: string; name: string; treeName: string; industry: Industry }[]) {
    list.sort((a, b) => {
      if (a.name === b.name) {
        return a.industry.localeCompare(b.industry);
      }
      return a.name.localeCompare(b.name);
    });
  }

  openSelectedCategory(wbsCategory: {
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: Industry;
  }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/mycontent/companywbs/', wbsCategory.name]);
  }

  private setAvailableIndustry(hvacEnabled: boolean): Industry[] {
    // Electrical and Mechanical are always enabled
    const industries = [Industry.Electrical, Industry.Mechanical];
    if (hvacEnabled) {
      industries.push(Industry.HVAC);
    }
    return industries;
  }
}
