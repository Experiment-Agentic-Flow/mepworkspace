import { Component, OnInit, ViewChild, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators'
import * as _ from 'lodash';
import { BreakdownType } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-breakpanel',
  templateUrl: './breakpanel.component.html',
  styleUrls: ['./breakpanel.component.scss']
})
export class BreakpanelComponent implements OnInit, OnDestroy {
  @Output() showBreakdownType: EventEmitter<string> = new EventEmitter();
  @Output() hideBreakdownType: EventEmitter<string> = new EventEmitter();
  breakdownType: BreakdownType[] = [...Object.values(BreakdownType)];
  @ViewChild(DxFormComponent, { static: false }) panelform: DxFormComponent;
  breakdownTypeSelected: string;
  alive = true;
  showDefine: boolean;
  enableTrashIcon: boolean;
  enableDropdown: boolean;
  selectedBreakdownVal: string;
  constructor(private closeoutFacade: CloseoutFacade) {
    this.onValueChanged = this.onValueChanged.bind(this);

  }

  ngOnInit() {
    let breakdownTypeSel: BreakdownType = null;
    this.initShowDefineBreakdownDDL();
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if (data) {
        if (data.selectedBreakdown !== null) {
          breakdownTypeSel = data.selectedBreakdown;
          if (breakdownTypeSel.toString() === '0') {
            this.selectedBreakdownVal = "System";
          }
          else if (breakdownTypeSel.toString() === '1') {
            this.selectedBreakdownVal = "Drawing";
          }
          this.enableDropdown = true;
          this.enableTrashIcon = true;
          this.closeoutFacade.BreakdownDefineDDLShow(true);
          // else { don't believe used
          //   this.closeoutFacade.BreakdownDefineDDLShow(false);
          //   this.enableTrashIcon = false;
          // }
        }
        else {
          this.enableDropdown = true;
        }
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
    this.enableDropdown = false;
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
