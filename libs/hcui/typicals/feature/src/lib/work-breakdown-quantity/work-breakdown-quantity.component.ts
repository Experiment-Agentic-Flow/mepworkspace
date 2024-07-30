import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { NgSelectModule } from '@ng-select/ng-select';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownQuantityGridComponent } from '../work-breakdown-quantity-grid/work-breakdown-quantity-grid.component';

@Component({
  selector: 'mep-work-breakdown-quantity',
  templateUrl: './work-breakdown-quantity.component.html',
  styleUrl: './work-breakdown-quantity.component.scss',
  standalone: true,
  imports: [
    TranslocoDirective,
    HcuiSharedLegacyUiModule,
    TranslocoModule,
    WorkBreakdownQuantityGridComponent,
    NgSelectModule,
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
  wbsList: { id: string; name: string }[];
  selectedCategoryId: string;

  constructor(public hcuiEstimatesApi: HcuiEstimatesApi, private translocoService: TranslocoService) {
    this.hcuiEstimatesApi.estimateWbsTreeList$.subscribe((estimateWbsTreeList) => {
      this.wbsList = estimateWbsTreeList.map((category) => ({
        id: category.id,
        name: this.translocoService.translate('typicals.workBreakdown.treeNames.' + category.name),
      }));
      this.wbsList = this.wbsList.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  changeCategory(value: { id: string; name: string; }) {
    this.selectedCategoryId = value.id;
  }
}
