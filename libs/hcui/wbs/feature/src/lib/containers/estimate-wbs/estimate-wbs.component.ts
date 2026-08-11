import { CommonModule } from '@angular/common';
import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import {
  WbsCategoryGridComponent,
  WbsGridColumnDefinition,
  featureScopeFactory,
  featureScopeName,
} from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Observable, combineLatest, of } from 'rxjs';
import { EstimateCategoryGridConfig } from './configuration/estimate-category-grid-config';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

@Component({
  selector: 'mep-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss'],
  imports: [CommonModule, WbsCategoryGridComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    EstimateCategoryGridConfig,
    WbsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class EstimateWbsComponent {
  gridOptions: MEPGridOptions;
  wbsList: { id: string; name: string; treeName: string; forestId: string; industry: Industry }[];
  selectedEstimate: Estimate;

  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);
  wbsInfoMessage: string;
  wbsInfoMessageBoldPart: string;
  wbsInfoMessageSuffix: string;

  constructor(
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private wbsFacade: WbsFacade,
    private estimateApi: EstimatesApi,
    private estimateCategoryGridConfig: EstimateCategoryGridConfig,
    private translocoService: TranslocoService,
    private router: Router,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.hcuiEstimatesApi.estimateWbsTreeList$,
      this.wbsFacade.customerForestId$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope),
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(([estimateWbsTreeList, customerForestId]) => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.estimateCategoryGridConfig.getGridOptions();

        this.wbsList = estimateWbsTreeList.map((category) => ({
          id: category.id,
          name: this.translocoService.translate('workBreakdownStructure.treeNames.' + category.name),
          treeName: category.name,
          forestId: customerForestId,
          industry: this.estimateApi.selectedEstimateIndustry(),
        }));

        this.sortWbsByNameAndIndustry(this.wbsList);

        this.gridOptions.dataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: this.wbsList,
          }),
        });

        this.addWbsInfoMessage();
      });
  }

  private addWbsInfoMessage() {
    this.wbsInfoMessageBoldPart = this.translocoService.translate('wbs.wbsInfoMessage.estimateWbsInfoBoldPart');
    const fullText = this.translocoService.translate('wbs.wbsInfoMessage.estimateWbsInfo', {
      boldPart: this.wbsInfoMessageBoldPart,
    });
    const parts = fullText.split(this.wbsInfoMessageBoldPart);

    this.wbsInfoMessage = parts[0];
    this.wbsInfoMessageBoldPart = this.translocoService.translate('wbs.wbsInfoMessage.estimateWbsInfoBoldPart');
    this.wbsInfoMessageSuffix = parts[1];
  }

  openSelectedCategory(wbsCategory: {
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: Industry;
  }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/estimatewbs/', wbsCategory.name]);
  }

  sortWbsByNameAndIndustry(list: { id: string; name: string; treeName: string; industry: Industry }[]) {
    list.sort((a, b) => {
      if (a.name === b.name) {
        return a.industry.localeCompare(b.industry);
      }
      return a.name.localeCompare(b.name);
    });
  }
}
