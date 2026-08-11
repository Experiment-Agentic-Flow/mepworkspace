import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-replace-size-edit-cell-template',
  templateUrl: './replace-size-edit-cell-template.component.html',
  styleUrls: ['./replace-size-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReplaceSizeEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
  selectedItemData: EstimateLineItem;
  showMultipleSizes: boolean;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {
    super();
  }

  ngOnInit(): void {
    this.estimateTakeoffFacade.selectedLineItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedItemData = selectedLineItem;
      this.showMultipleSizes =
        this.selectedItemData != null &&
        this.selectedItemData.sizes?.length > 1 &&
        this.selectedItemData.catalog !== Catalog.Custom
          ? true
          : false;
    });
  }

  onSizeChanged(size) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(size.value);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
