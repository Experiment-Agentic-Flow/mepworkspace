import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take, takeWhile } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Component({
  template: `
    <div
      id="workbreakdown-template"
      *dxTemplate="let cell of 'workBreakdownTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="workBreakdownSection" *transloco="let t; read: 'workBreakdownStructure.workBreakdownSelection'">
        <ng-select
          #workBreakdownSelection
          class="wbs-select"
          [items]="wbsNodes"
          bindLabel="nodeName"
          [placeholder]="t('workBreakdownPlaceholder')"
          [addTag]="onCreateNewWbs"
          addTagText=""
          [selectOnTab]="true"
          [clearable]="false"
          (change)="onNodeChange($event)"
          [(ngModel)]="cell.data.workBreakdown1"
          [appendTo]="'#workbreakdown-template'"
        >
          <ng-template ng-label-tmp let-item="item" let-clear="clear">
            <div class="wbs-tag">
              <div class="wbs-tag-wrapper">
                <div class="ng-value-label text-truncate" class="wbsDisplayValue">
                  {{ item.nodeName }}
                  <span (click)="clear(item)" aria-hidden="true"><i class="ticons ticons-clear"></i></span>
                </div>
              </div>
            </div>
          </ng-template>
        </ng-select>
      </div>
    </div>
  `,
  styleUrls: ['./work-breakdown-cell-template.component.scss'],
})
export class WorkBreakdownCellTemplateComponent
  extends BaseCellTemplateComponent
  implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  wbsNodes: WbsNode[];
  featureWbs: boolean;
  isAlive = true;

  constructor(private licenseFacade: LicenseFacade, private wbsFacade: WbsFacade) {
    super();
  }
  ngOnInit(): void {    this.licenseFacade.featureWBS$.pipe(take(1)).subscribe((featureWbs) => {
      this.featureWbs = featureWbs;
    });
    this.wbsFacade.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });
  }
  ngOnDestroy() {
    this.isAlive = false;
  }
  onCreateNewWbs(name: string) {
    const wbsNode: WbsNode = {
      id: null,
      nodeName: name,
      treeId: null,
      forestId: null,
    };
    return wbsNode;
  }

  onNodeChange(event: WbsNode) {
    //when a new wbs is created, the wbsNodes list is sorted alphabetically
    if (event != null && !this.wbsNodes.find((item) => item.nodeName === event.nodeName)) {
      this.wbsNodes = [...this.wbsNodes, event];
      this.wbsNodes = this.sortItems(this.wbsNodes);
    }
  }

  private sortItems(items: WbsNode[]): WbsNode[] {
    return items.sort((a, b) => (a.nodeName.toLowerCase() < b.nodeName.toLowerCase() ? -1 : 1));
  }
}
