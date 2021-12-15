import { Component, OnInit } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-replace-size-header-cell-template',
  templateUrl: './replace-size-header-cell-template.component.html',
  styleUrls: ['./replace-size-header-cell-template.component.scss'],
})
export class ReplaceSizeHeaderCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
  selectedItemData: EstimateLineItem;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {
    super();
  }

  ngOnInit(): void {
    this.estimateTakeoffFacade.selectedLineItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedItemData = selectedLineItem;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
