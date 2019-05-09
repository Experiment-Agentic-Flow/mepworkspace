import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { BreakdownType } from '@hcworkspace/persist';
import {
  DxSelectBoxModule,
  DxFormComponent
} from 'devextreme-angular';
@Component({
  selector: 'mep-breakpanel',
  templateUrl: './breakpanel.component.html',
  styleUrls: ['./breakpanel.component.scss']
})
export class BreakpanelComponent implements OnInit {
  @Output() showBreakdownType: EventEmitter<string> = new EventEmitter();
  @Output() hideBreakdownType: EventEmitter<string> = new EventEmitter();
  breakdownType: BreakdownType[] = [...Object.values(BreakdownType)];
  @ViewChild(DxFormComponent) panelform: DxFormComponent;
  breakdownTypeSelected: string;
  constructor() {
    this.onValueChanged = this.onValueChanged.bind(this);

  }

  ngOnInit() {
  }

  onValueChanged(e) {
    this.breakdownTypeSelected = e.value;
    this.showBreakdownType.emit(e.value);
  }

  removeBreakdown() {
    this.hideBreakdownType.emit(this.breakdownTypeSelected);
  }
}
