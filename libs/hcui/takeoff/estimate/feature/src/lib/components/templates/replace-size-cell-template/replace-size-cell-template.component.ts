import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-replace-size-cell-template',
  templateUrl: './replace-size-cell-template.component.html',
  styleUrls: ['./replace-size-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReplaceSizeCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  showMultipleSizes: boolean;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {
    super();
  }

  ngOnInit(): void {
    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => item != null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((selectedLineItem) => {
        this.showMultipleSizes =
          selectedLineItem.sizes?.length > 1 && selectedLineItem.catalog !== Catalog.Custom ? true : false;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
