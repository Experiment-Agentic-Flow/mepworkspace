import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-takeoff-add-assembly',
  templateUrl: './takeoff-add-assembly.component.html',
  styleUrls: ['./takeoff-add-assembly.component.scss'],
})
export class TakeoffAddAssemblyComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = true;

  estimateLineItem: EstimateLineItem;
  isLengthCountAssembliesEnabled$: Observable<boolean>;
  private unsubscribe = new Subject();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {}

  ngOnInit() {
    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => !!item),
        takeUntil(this.unsubscribe)
      )
      .subscribe((lineItem) => {
        this.showBusy = false;
        this.estimateLineItem = lineItem;
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.isOpen = false;
  }
}
