import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-replace-size-edit-cell-template',
  templateUrl: './replace-size-edit-cell-template.component.html',
  styleUrls: ['./replace-size-edit-cell-template.component.scss'],
})
export class ReplaceSizeEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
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

  onSizeChanged(size: string) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(size);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
