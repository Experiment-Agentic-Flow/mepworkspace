import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take, takeWhile } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  templateUrl: './work-breakdown-cell-template.component.html',
  styleUrls: ['./work-breakdown-cell-template.component.scss'],
})
export class WorkBreakdownCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  wbsNodes: WbsNode[];
  featureWbs: boolean;
  isAlive = true;

  constructor(private licenseFacade: LicenseFacade, private wbsFacade: WbsFacade) {
    super();
  }

  ngOnInit(): void {
    this.licenseFacade.featureWBS$.pipe(take(1)).subscribe((featureWbs) => {
      this.featureWbs = featureWbs;
    });
    this.wbsFacade.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
