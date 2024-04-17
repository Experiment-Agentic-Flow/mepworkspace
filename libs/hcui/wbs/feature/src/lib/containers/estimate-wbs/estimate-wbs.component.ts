import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateWbsCategoryGridConfig } from './configuration/estimate-wbs-category-grid-config';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable, combineLatest, of } from 'rxjs';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsCategoryGridComponent],
  providers: [
    EstimateWbsCategoryGridConfig,
    WbsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class EstimateWbsComponent {
  gridOptions: MEPGridOptions;
  wbsList: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }[];
  selectedEstimate: Estimate;

  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private wbsStateService: WbsStateService,
    private estimateFacade: HcuiEstimatesFacade,
    private wbsFacade: WbsFacade,
    private estimateWbsCategoryGridConfig: EstimateWbsCategoryGridConfig,
    private translocoService: TranslocoService,
    private router: Router,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.wbsStateService.companySettings$,
      this.wbsStateService.estimateWbsTreeList$,
      this.wbsStateService.estimateIndustry$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope)])
      .pipe(takeUntilDestroyed())
      .subscribe(([companySettings, estimateWbsTreeList, estimateIndustry]) => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.estimateWbsCategoryGridConfig.getGridOptions();

        this.wbsList = estimateWbsTreeList.map((category) => ({
          id: category.id,
          name: this.translocoService.translate('workBreakdownStructure.treeNames.' + category.name),
          treeName: category.name,
          forestId: companySettings.estimationSettings.wbsForestId,
          industry: estimateIndustry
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

  openSelectedCategory(wbsCategory: { id: string; name: string; treeName: string; forestId: string, industry: DiscriminatorIndustry }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/estimatewbs/', wbsCategory.name]);
  }

  private sortWbsByNameAndIndustry(list: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[]) {
    list.sort((a, b) => {
      if (a.name === b.name) {
        return a.industry.localeCompare(b.industry);
      }
      return a.name.localeCompare(b.name);
    });
  }
}
