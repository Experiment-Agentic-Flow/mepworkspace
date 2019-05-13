import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Breakdown, CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss']
})
export class BreakmasterComponent implements OnInit {
  @Input() currencyCode: string;
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown> = new EventEmitter();
  breakdownAsync = this.closeoutFacade.breakdown$;
  showSystemBreakdown: boolean;
  showDrawingBreakdown: boolean;
  popupVisible = false;
  modalTitle: string;


  showBreakdownDdl: boolean;

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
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
    if (e === 'System') {
      this.modalTitle = 'Remove System Breakdown?';
      this.showSystemBreakdown = true;
      this.showDrawingBreakdown = false;
    }
    else //e must = 'Drawing'
    {
      this.modalTitle = 'Remove Drawing Breakdown?';
      this.showSystemBreakdown = false;
      this.showDrawingBreakdown = true;
    }
  }

  onHideBreakdownType(e) {
    this.popupVisible = true;
  }

  onCancelBreakdownRemoveSwitch(e) {
    this.popupVisible = false;
  }

  onSwitchBreakdownType(e: boolean) {
    if (e) {
      this.showSystemBreakdown = false;
    }
    else  
    {
      this.showDrawingBreakdown = false;
    }
    this.popupVisible = false;
  }


}
