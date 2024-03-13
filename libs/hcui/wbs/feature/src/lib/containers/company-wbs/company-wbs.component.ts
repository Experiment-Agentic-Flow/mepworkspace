import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { switchMap, combineLatest } from 'rxjs';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { TranslocoService } from '@ngneat/transloco';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-company-wbs',
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule, WbsCategoryGridComponent],
  providers: [WbsCategoryGridConfig, WbsGridColumnDefinition],
})
export class CompanyWbsComponent {
  gridOptions: MEPGridOptions;
  wbsList: { id: string; name: string; treeName: string; forestId:string; industry: DiscriminatorIndustry }[];

  constructor(
    private wbsCategoryGridConfig: WbsCategoryGridConfig,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService,
    private router: Router) {
    this.gridOptions = this.wbsCategoryGridConfig.getGridOptions();

    combineLatest([this.wbsStateService.companySettings$, this.wbsStateService.featureProFixedWBS$]).pipe(
      takeUntilDestroyed(),
      switchMap(([companySettings, featureProFixedWBS]) => {
        let tier = Tier.Base;

        if (featureProFixedWBS) {
          tier = Tier.Pro;
        }

        return this.wbsFacade.getRegionalWbsReferenceDataByTier(companySettings.region, tier);
      })
    ).subscribe((wbsReferanceData) => {

      this.wbsList = cloneDeep(wbsReferanceData.map((wbs) => ({
        id: wbs.id,
        name: this.translocoService.translate('workBreakdownStructure.treeNames.' + wbs.treeName),
        treeName: wbs.treeName,
        forestId: wbs.forestId,
        industry: wbs.industry
      })));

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

  openSelectedCategory(wbsCategory: { id: string; name: string; treeName: string; forestId: string }) {
    this.wbsFacade.setSelectedCategory(wbsCategory);
    this.router.navigate(['/mycontent/companywbs/', wbsCategory.name]);
  }
}
