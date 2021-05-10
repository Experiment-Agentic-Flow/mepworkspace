import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { take, takeWhile } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { FormBuilder, FormGroup } from '@angular/forms';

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
  itemForm: FormGroup;

  constructor(private formBuilder: FormBuilder, private licenseFacade: LicenseFacade, private wbsFacade: WbsFacade) {
    super();
  }
  ngOnInit(): void {
    this.licenseFacade.featureWBS$.pipe(take(1)).subscribe((featureWbs) => {
      this.featureWbs = featureWbs;
    });
    this.wbsFacade.customerWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });

    this.itemForm = this.formBuilder.group({
      workBreakdown: '',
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
