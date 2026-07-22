import { Component } from '@angular/core';
import { PriceRequestDetails, AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Component({
  selector: 'mep-response-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'responseActionsCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="action-icons-wrapper"
    >
      <div *transloco="let t; read: 'jobAnalysis.jobAnalysisListGrid'">
        <div class="icon-wrapper">
          <a
            id="altItemCrossReference{{ cell.rowIndex }}"
            (click)="onCrossReferenceClick(cell.data, cell.row.node.children)"
            ><img src="/assets/images/alternate-management.svg" />
          </a>
          <dx-tooltip
            target="#altItemCrossReference{{ cell.rowIndex }}"
            showEvent="dxhoverstart"
            hideEvent="dxhoverend"
            position="top"
          >
            <div *dxTemplate="let data of 'content'">
              <p>{{ t('crossReferenceTooltip') }}</p>
            </div>
          </dx-tooltip>
        </div>
      </div>
    </div>
  `,
  standalone: false,
})
export class ResponseActionsCellTemplateComponent {
  breadcrumbList: Breadcrumb[] = [];

  constructor(
    private router: Router,
    private translocoService: TranslocoService
  ) {
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  onCrossReferenceClick(data: PriceRequestDetails, altItems: AltItem[]) {
    data['altItems'] = altItems?.length ? altItems.map((res: any) => res.data) : [];
    localStorage.setItem('jobRequestDetails', JSON.stringify(data));
    this.router.navigate(['/jobAnalysis/priceRequestDetails/alternateItemManagement'], {
      state: {
        data: data,
      },
    });
  }
}
