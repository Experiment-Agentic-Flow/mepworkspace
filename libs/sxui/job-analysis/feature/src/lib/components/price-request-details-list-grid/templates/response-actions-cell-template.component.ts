import { Component } from "@angular/core";
import { PriceRequestDetails, CrossReferencePopUp, AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';

@Component({
    selector:'mep-response-actions-cell-template',
    template:`
    <div
      *dxTemplate="let cell of 'responseActionsCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="action-icons-wrapper"
    >
    <div *transloco="let t; read: 'jobAnalysis.jobAnalysisListGrid'">
      <div class="icon-wrapper">
        <a id="alt{{ cell.rowIndex }}" (click)="onCrossReferenceClick(cell.data, cell.row.node.children)"><img src="/assets/images/alternate-management.svg"/>
        </a>
        <dx-tooltip target="#alt{{ cell.rowIndex }}" showEvent="dxhoverstart" hideEvent="dxhoverend" position="top">
          <div *dxTemplate="let data of 'content'">
            <p>{{t('crossReferenceTooltip')}}</p>
          </div>
        </dx-tooltip>
      </div>
    </div>
    </div>
    `
})
export class ResponseActionsCellTemplateComponent{
    constructor(private jobAnalysisFacade: JobAnalysisFacade) {};

    onCrossReferenceClick(data: PriceRequestDetails, cell:AltItem[]) {
      const altItems = cell.length ? cell.map((res:any)=>res.data) : [];
      data['altItems'] = altItems;
      if(data.altItems.length===0) {
        const crossReferencePopup: CrossReferencePopUp = {
          flag: true,
          data
        };
        this.jobAnalysisFacade.openCrossReferencePopUp(crossReferencePopup);
      }
    }
}
