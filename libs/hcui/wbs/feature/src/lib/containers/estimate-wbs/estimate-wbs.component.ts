import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCategoryGridConfig } from './configuration/estimate-category-grid-config';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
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
  wbsList: { id: string; name: string; treeName: string; forestId: string; industry: DiscriminatorIndustry }[];
  selectedEstimate: Estimate;

  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);
  wbsInfoMessage: string;
  wbsInfoMessageBoldPart: string;
  wbsInfoMessageSuffix: string;
  
  constructor(
    private wbsStateService: WbsStateService,
    private wbsFacade: WbsFacade,
    private estimateCategoryGridConfig: EstimateCategoryGridConfig,
    private translocoService: TranslocoService,
    private router: Router,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([
      this.wbsStateService.estimateWbsTreeList$,
      this.wbsStateService.estimateIndustry$,
      this.wbsFacade.customerForestId$,
      this.translocoService.selectTranslate('grid.name', {}, this.translationScope),
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(([estimateWbsTreeList, estimateIndustry, customerForestId]) => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.estimateCategoryGridConfig.getGridOptions();

        this.wbsList = estimateWbsTreeList.map((category) => ({
          id: category.id,
          name: this.translocoService.translate('workBreakdownStructure.treeNames.' + category.name),
          treeName: category.name,
          forestId: customerForestId,
          industry: estimateIndustry,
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
    industry: DiscriminatorIndustry;
  }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/estimatewbs/', wbsCategory.name]);
  }

  sortWbsByNameAndIndustry(list: { id: string; name: string; treeName: string; industry: DiscriminatorIndustry }[]) {
    list.sort((a, b) => {
      if (a.name === b.name) {
        return a.industry.localeCompare(b.industry);
      }
      return a.name.localeCompare(b.name);
    });
  }
}
