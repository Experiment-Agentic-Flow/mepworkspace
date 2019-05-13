import { Component, OnInit, ViewChild, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { BreakdownType, CloseoutFacade } from '@hcworkspace/persist';
import {
  DxFormComponent
} from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';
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
  constructor(private closeoutFacade: CloseoutFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

  }

  ngOnInit() {
    this.initShowDefineBreakdownDDL();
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
    this.showBreakdownType.emit(e.value);
  }

  removeBreakdown() {
    this.enableTrashIcon = false;
    this.hideBreakdownType.emit(this.breakdownTypeSelected); 
  }

  addBreakdownClicked() {
    this.closeoutFacade.BreakdownDefineDDLShow(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
