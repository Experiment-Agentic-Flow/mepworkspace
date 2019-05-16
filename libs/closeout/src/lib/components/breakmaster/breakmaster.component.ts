import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Breakdown, CloseoutFacade, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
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
  popupVisible = false;
  modalTitle: string;
  showBreakdownDdl: boolean;
  breakdownPayloadModelCopy: BreakdownPayloadModel;
  alive=true;
  showSystem=false;
  showDrawing=false;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data=>{
      this.breakdownPayloadModelCopy = data;
      if ( data.selectedBreakdown === BreakdownType.System.toString() ||  data.selectedBreakdown.toString() === '0'){
        this.showSystem = true; 
        this.showDrawing = false; 
      }
      else if ( data.selectedBreakdown === BreakdownType.Drawing.toString() ||  data.selectedBreakdown.toString() === '1'){
        this.showDrawing = true; 
        this.showSystem = false; 
      }
     
    });
  }

  onGlobalFactorsChanged(e) {
    this.closeoutFacade.updateGlobalFactors(e);
  }

  onSystemBreakdownsChanged(e) {
    const foo = 'foo';
    this.closeoutFacade.updateSystemBreakdowns(e);
  }

  onDrawingBreakdownsChanged(e) {
    const foo = 'foo';
    this.closeoutFacade.updateDrawingBreakdowns(e)
  }

  onShowBreakdownType(e) {
    if (e === 'System') {
      this.modalTitle = 'Remove System Breakdown?';
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;
      this.showSystem = true
      this.showDrawing = false; 
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;
      this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    }
    else if(e === "Drawing") //e must = 'Drawing'
    {
      this.modalTitle = 'Remove Drawing Breakdown?';
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;
      this.showSystem = false
      this.showDrawing = true; 
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
      this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    }
  }

  onHideBreakdownType(e) {
    this.popupVisible = true;
  }

  onCancelBreakdownRemoveSwitch(e) {
    this.popupVisible = false;
  }

  onSwitchBreakdownType(e: boolean) {
    // if (e) {
    //   this.showSystemBreakdown = false;
      
    // }
    // else  
    // {
    //   this.showDrawingBreakdown = false;
    // }
    this.showSystem = false;
    this.showDrawing = false;
    //TODO: we may need to ..but does that kill data we may want to see on select of breakdown type again
    this.breakdownPayloadModelCopy.selectedBreakdown = null;
    this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
    this.popupVisible = false;
  }
  ngOnDestroy() {
    this.alive = false;
  }


}
