import * as _ from 'lodash';
import { Breakdown, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss'],
})
export class BreakmasterComponent implements OnInit, OnDestroy {
  @Input() isV2Estimate: boolean;
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown> = new EventEmitter();
  breakdownAsync = this.closeoutFacade.breakdown$;
  showSystemBreakdown: boolean;
  showDrawingBreakdown: boolean;
  removeBreakdDownPopupVisible = false;
  modalTitleRemove: string;
  showBreakdownDdl: boolean;
  breakdownPayloadModelCopy: BreakdownPayloadModel;
  alive = true;
  switchBreakdownType: string;
  showWbsBreakdown: boolean;
  estimateId: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService,
    private estimatesFacade: EstimatesFacade
  ) {}

  ngOnInit() {
    let breakdownType: BreakdownType = null;

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      if (data) {
        this.breakdownPayloadModelCopy = data;
        if (data.selectedBreakdown !== null) {
          breakdownType = data.selectedBreakdown;
          if (breakdownType.toString() === '0') {
            this.showSystemBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
          } else if (breakdownType.toString() === '1') {
            this.showDrawingBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
          } else if (breakdownType.toString() === '2') {
            this.showWbsBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
          }
        } else {
          this.showSystemBreakdown = false;
          this.showDrawingBreakdown = false;
          this.showWbsBreakdown = false;
        }
      }
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
    });
  }

  onGlobalFactorsChanged(e) {
    this.isV2Estimate
      ? this.closeoutFacade.updateGlobalFactorsUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateGlobalFactors(e);
  }

  onSystemBreakdownsChanged(e) {
    this.closeoutFacade.updateSystemBreakdowns(e);
  }

  onDrawingBreakdownsChanged(e) {
    this.isV2Estimate
      ? this.closeoutFacade.updateDrawingBreakdownsUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateDrawingBreakdowns(e);
  }

  onWbsBreakdownsChanged(e) {
    this.closeoutFacade.updateWbsBreakdownsUsingLineItemData(e, this.estimateId);
  }

  onShowBreakdownType(e) {
    this.switchBreakdownType = e;
    const existingselectedBreakdown = this.breakdownPayloadModelCopy.selectedBreakdown;

    if (existingselectedBreakdown === BreakdownType.Drawing) {
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;
      this.showWbsBreakdown = false;
    } else if (existingselectedBreakdown === BreakdownType.System) {
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;
      this.showWbsBreakdown = false;
    } else if (existingselectedBreakdown === BreakdownType.WorkBreakdown) {
      this.showWbsBreakdown = true;
      this.showDrawingBreakdown = false;
      this.showSystemBreakdown = false;
    }
    this.changeBreakDown();
  }

  private changeBreakDown() {
    if (this.switchBreakdownType === 'System') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;
      this.showWbsBreakdown = false;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;
      this.isV2Estimate
        ? this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId)
        : this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    } else if (this.switchBreakdownType === 'Drawing') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;
      this.showWbsBreakdown = false;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
      this.isV2Estimate
        ? this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId)
        : this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    } else if (this.switchBreakdownType === 'Work Breakdown') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = false;
      this.showWbsBreakdown = true;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown;
      this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId);
    }
  }

  onHideBreakdownType(e) {
    this.removeBreakdDownPopupVisible = true;
  }

  onCancelBreakdownRemove(e) {
    this.removeBreakdDownPopupVisible = false;
  }

  onRemoveBreakdownType() {
    //TODO: we may need to ..but does that kill data we may want to see on select of breakdown type again
    this.breakdownPayloadModelCopy.selectedBreakdown = null;
    this.isV2Estimate
      ? this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId)
      : this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    this.removeBreakdDownPopupVisible = false;
  }

  onSwitchBreakdownType(e: boolean) {
    this.changeBreakDown();
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //set padding to 0 for content element - this is a devextreme property
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
