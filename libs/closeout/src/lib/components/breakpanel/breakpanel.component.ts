import { Component, OnInit, ViewChild, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { BreakdownType, CloseoutFacade, BreakdownPayloadModel } from '@hcworkspace/persist';
import {
  DxFormComponent 
} from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators'
import * as _ from 'lodash';
@Component({
  selector: 'mep-breakpanel',
  templateUrl: './breakpanel.component.html',
  styleUrls: ['./breakpanel.component.scss']
})
export class BreakpanelComponent implements OnInit, OnDestroy {
  @Output() showBreakdownType: EventEmitter<string> = new EventEmitter();
  @Output() hideBreakdownType: EventEmitter<string> = new EventEmitter();
  breakdownType: BreakdownType[] = [...Object.values(BreakdownType)];
  @ViewChild(DxFormComponent) panelform: DxFormComponent;
  breakdownTypeSelected: string;
  alive = true;
  showDefine: boolean;
  enableTrashIcon: boolean;
  breakdownPayloadModelCopy: BreakdownPayloadModel;
  selectedBreakdownVal: string;
  constructor(private closeoutFacade: CloseoutFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

  }

  ngOnInit() {
   
    this.initShowDefineBreakdownDDL();
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data=>{
    if (data.selectedBreakdown === BreakdownType.System.toString() ||  data.selectedBreakdown.toString() === '0'){
      this.selectedBreakdownVal = "System";
      this.enableTrashIcon = true;
      this.closeoutFacade.BreakdownDefineDDLShow(true);
    }
    else if (data.selectedBreakdown === BreakdownType.Drawing.toString() ||  data.selectedBreakdown.toString() === '1'){
      this.selectedBreakdownVal = "Drawing";
      this.enableTrashIcon = true;
      this.closeoutFacade.BreakdownDefineDDLShow(true);
    }
    else{
      this.closeoutFacade.BreakdownDefineDDLShow(false);
      this.enableTrashIcon = false;
    }
    });
  }

  initShowDefineBreakdownDDL() {
    //behavior subject to tell us what to show in the html
    this.closeoutFacade.onshowDefineBreakdownDDL.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.showDefine = data;
    });
  }
  onValueChanged(e) {
    this.enableTrashIcon = true;
    this.breakdownTypeSelected = e.value;
    this.selectedBreakdownVal = e.value;
    this.showBreakdownType.emit(e.value);
  }

  removeBreakdown() {
    this.hideBreakdownType.emit(this.breakdownTypeSelected); 
  }

  addBreakdownClicked() {
    this.selectedBreakdownVal = null;
    this.closeoutFacade.BreakdownDefineDDLShow(true);
    this.enableTrashIcon = false;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
