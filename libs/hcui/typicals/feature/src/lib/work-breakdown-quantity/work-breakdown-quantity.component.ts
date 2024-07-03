import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { TypicalsStateService } from '../application-services/typicals-state.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { combineLatest, switchMap, withLatestFrom } from 'rxjs';

@Component({
  selector: 'mep-work-breakdown-quantity',
  templateUrl: './work-breakdown-quantity.component.html',
  styleUrl: './work-breakdown-quantity.component.scss',
  standalone: true,
  imports: [
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    NgSelectModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class TypicalsWorkBreakdownQuantityComponent {
  workBreakdownStorageKey = 'typicals-panel';
  wbsList: { id: string; name: string; }[];

  companyWbsList: { id: string, name: string }[];

  constructor(
    private typicalsStateService: TypicalsStateService,
    private translocoService: TranslocoService,
  ) {

    combineLatest([
      this.typicalsStateService.companySettings$,
      this.typicalsStateService.selectedEstimate$,
    ])
      .pipe(
        switchMap(([companySettings, selectedEstimate]) => {
          const availableIndustry = [selectedEstimate.industry];
          const companyCategories = this.typicalsStateService.getCompanyCategoriesWithoutTier(
            companySettings.region,
            availableIndustry
          );
          return companyCategories;
        }),
        withLatestFrom(this.typicalsStateService.estimateWbsTreeList$)
      ).subscribe(([companyCategories, estimateWbsTreeList]) => {
        this.companyWbsList = companyCategories.map((category) => ({
          id: category.id,
          name: category.name
        })
        );
        const isEstimateWithCompanyWbs =
          estimateWbsTreeList &&
          estimateWbsTreeList.some((wbs) => this.companyWbsList.some((cWbs) => cWbs.id === wbs.id));

        if (!isEstimateWithCompanyWbs) {
          this.wbsList = estimateWbsTreeList.map((category) => ({
            id: category.id,
            name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
          }));
        }
        else {
          this.wbsList = this.companyWbsList.map((category) => ({
            id: category.id,
            name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
          }));
        }

        this.wbsList = this.wbsList.sort((a, b) => a.name.localeCompare(b.name));
      });
  }
}
