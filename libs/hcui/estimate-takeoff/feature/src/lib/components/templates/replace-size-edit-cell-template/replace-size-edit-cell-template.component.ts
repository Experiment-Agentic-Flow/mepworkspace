import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-replace-size-edit-cell-template',
  templateUrl: './replace-size-edit-cell-template.component.html',
  styleUrls: ['./replace-size-edit-cell-template.component.scss'],
})
export class ReplaceSizeEditCellTemplateComponent implements OnInit, OnDestroy {
  selectedItemData: EstimateLineItem;
  availableLineItemSizes$: Observable<string[]>;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {}

  ngOnInit(): void {
    this.estimateTakeoffFacade.selectedLineItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedItemData = selectedLineItem;
    });

    this.availableLineItemSizes$ = this.estimateTakeoffFacade.availableLineItemSizes$;
  }

  onSizeChanged(size: string) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(size);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
