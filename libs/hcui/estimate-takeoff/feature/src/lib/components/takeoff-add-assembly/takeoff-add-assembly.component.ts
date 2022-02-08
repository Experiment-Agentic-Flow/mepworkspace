import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Subject } from 'rxjs';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { filter, takeUntil } from 'rxjs/operators';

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

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() takeoffCancelled = new EventEmitter();

  estimateLineItem: EstimateLineItem;
  private unsubscribe = new Subject();

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {}

  ngOnInit() {
    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((selectedItem) => this.isOpen && this.estimateLineItem && selectedItem == null),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.isOpen = false;
        this.isOpenChange.emit(this.isOpen);
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => item != undefined),
        takeUntil(this.unsubscribe)
      )
      .subscribe((lineItem) => {
        this.showBusy = false;
        this.estimateLineItem = lineItem;
      });
  }

  ngOnDestroy() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }
}
