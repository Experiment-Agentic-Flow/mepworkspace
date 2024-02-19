import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsCategoryGridComponent, WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { Subject, takeUntil, Observable, switchMap, combineLatest } from 'rxjs';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Component({
  selector: 'mep-company-wbs',
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepGridModule, WbsCategoryGridComponent],
  providers: [WbsCategoryGridConfig, WbsGridColumnDefinition],
})
export class CompanyWbsComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  wbsList: WbsReferenceData[];
  wbsReferenceDataList$: Observable<WbsReferenceData[]>;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private wbsCategoryGridConfig: WbsCategoryGridConfig,
    private wbsFacade: WbsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,) { }

  ngOnInit() {
    this.gridOptions = this.wbsCategoryGridConfig.getGridOptions();

    this.wbsReferenceDataList$ = combineLatest([this.applicationSettingsFacade.region$, this.licenseFacade.featureProFixedWBS$]).pipe(
      takeUntil(this.unsubscribe$),
      switchMap(([region, featureProFixedWBS]) => {
        let tier = Tier.Base;

        if (featureProFixedWBS) {
          tier = Tier.Pro;
        }

        return this.wbsFacade.getRegionalWbsReferenceDataByTier(region, tier);
      })
    );

    this.wbsReferenceDataList$.pipe(
      takeUntil(this.unsubscribe$))
      .subscribe((wbsList) => {
      this.wbsList = cloneDeep(wbsList);

      this.sortWbsListByNameAndIndustry(this.wbsList);

       this.gridOptions.dataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: this.wbsList
          }),
        });
      });
  }

  sortWbsListByNameAndIndustry(list: WbsReferenceData[]) {
    list.sort((a, b) => {
      if (a.treeName === b.treeName) {
        return a.industry.localeCompare(b.industry);
      }
      return a.treeName.localeCompare(b.treeName);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

