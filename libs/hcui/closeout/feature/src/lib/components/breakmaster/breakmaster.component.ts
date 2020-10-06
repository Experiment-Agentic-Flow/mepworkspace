import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { Breakdown, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss']
})
export class BreakmasterComponent implements OnInit, OnDestroy {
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
  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }

  ngOnInit() {
    let breakdownType: BreakdownType = null;
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if (data) {
        this.breakdownPayloadModelCopy = data;
        if (data.selectedBreakdown !== null) {
          breakdownType = data.selectedBreakdown;
          if (breakdownType.toString() === '0') {
            this.showSystemBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');

          }
          else if (breakdownType.toString() === '1') {
            this.showDrawingBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
          }
        }
        else{
          this.showSystemBreakdown = false;
          this.showDrawingBreakdown = false;
        }
      }
    });
  }

  onGlobalFactorsChanged(e) {
    this.closeoutFacade.updateGlobalFactors(e);
  }

  onSystemBreakdownsChanged(e) {
    this.closeoutFacade.updateSystemBreakdowns(e);
  }

  onDrawingBreakdownsChanged(e) {
    this.closeoutFacade.updateDrawingBreakdowns(e)
  }

  onShowBreakdownType(e) {
    this.switchBreakdownType = e;
    const existingselectedBreakdown = this.breakdownPayloadModelCopy.selectedBreakdown;

    if(existingselectedBreakdown === BreakdownType.Drawing){
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;
    }
    else if(existingselectedBreakdown === BreakdownType.System){
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;
    }
    this.changeBreakDown();
  }

  private changeBreakDown() {
    if (this.switchBreakdownType === 'System') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;
      this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    }
    else if (this.switchBreakdownType === "Drawing") //e must = 'Drawing'
    {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
      this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    }
  }

  onHideBreakdownType(e) {
    this.removeBreakdDownPopupVisible = true;
  }

  onCancelBreakdownRemove(e) {
    this.removeBreakdDownPopupVisible = false;
  }

  onRemoveBreakdownType(e: boolean) {
    //TODO: we may need to ..but does that kill data we may want to see on select of breakdown type again
    this.breakdownPayloadModelCopy.selectedBreakdown = null;
    this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    this.removeBreakdDownPopupVisible = false;
  }

  onSwitchBreakdownType(e: boolean) {
    this.changeBreakDown();
  }

  ngOnDestroy() {
    this.alive = false;
  }


}
