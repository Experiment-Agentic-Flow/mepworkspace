import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Breakdown, CloseoutFacade, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/persist';
import { takeWhile, take } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss']
})
export class BreakmasterComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string;
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown> = new EventEmitter();
  breakdownAsync = this.closeoutFacade.breakdown$;
  showSystemBreakdown: boolean;
  showDrawingBreakdown: boolean;
  removeBreakdDownPopupVisible = false;
  switchBreakdDownPopupVisible = false;
  modalTitleRemove: string;
  modalSwitchBreakdown: string;
  showBreakdownDdl: boolean;
  breakdownPayloadModelCopy: BreakdownPayloadModel;
  alive = true;


  switchBreakdownType: string;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    let breakdownType: BreakdownType = null;
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if (data) {
        this.breakdownPayloadModelCopy = data;
        if (data.selectedBreakdown !== null) {
          breakdownType = data.selectedBreakdown;
          if (breakdownType.toString() === '0') {
            this.showSystemBreakdown = true;
            this.modalTitleRemove = 'Remove System Breakdown?';
            this.modalSwitchBreakdown = 'Switch to Drawing Breakdown?'

          }
          else if (breakdownType.toString() === '1') {
            this.showDrawingBreakdown = true;
            this.modalTitleRemove = 'Remove Drawing Breakdown?';
            this.modalSwitchBreakdown = 'Switch to System Breakdown?'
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
    //devnote: only need to ask them if they want to switch if a selectedBreakdown already exists
    if (existingselectedBreakdown !== null) {
      this.switchBreakdDownPopupVisible = true;
    }
    else {  //devnote: must be that this is first time setting selectedBreakdown -or- they removed selectedBreakdown via trashcan  
      //so no reason to interrupt with popup
      this.changeBreakDown();
    }
  }

  private changeBreakDown() {
    if (this.switchBreakdownType === 'System') {
      this.modalTitleRemove = 'Remove System Breakdown?';
      this.modalSwitchBreakdown = 'Switch to Drawing Breakdown?';
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;

      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;
      this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    }
    else if (this.switchBreakdownType === "Drawing") //e must = 'Drawing'
    {
      this.modalTitleRemove = 'Remove Drawing Breakdown?';
      this.modalSwitchBreakdown = 'Switch to System Breakdown?';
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

  onCancelBreakdownSwitch(e) {
    this.switchBreakdDownPopupVisible = false;
  }

  onRemoveBreakdownType(e: boolean) {
    //TODO: we may need to ..but does that kill data we may want to see on select of breakdown type again
    this.breakdownPayloadModelCopy.selectedBreakdown = null;
    this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    this.removeBreakdDownPopupVisible = false;
  }

  onSwitchBreakdownType(e: boolean) {
    this.changeBreakDown();
    this.switchBreakdDownPopupVisible = false;
  }

  ngOnDestroy() {
    this.alive = false;
  }


}
