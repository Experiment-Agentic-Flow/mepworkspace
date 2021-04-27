import { Component, OnInit, ViewChild, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile, take } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import * as _ from 'lodash';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

export class LocalizedBreakdownType {
  text: string;
  value: string;
}
@Component({
  selector: 'mep-breakpanel',
  templateUrl: './breakpanel.component.html',
  styleUrls: ['./breakpanel.component.scss'],
})
export class BreakpanelComponent implements OnInit, OnDestroy {
  @Output() showBreakdownType: EventEmitter<string> = new EventEmitter();
  @Output() hideBreakdownType: EventEmitter<string> = new EventEmitter();
  breakdownType: LocalizedBreakdownType[] = [];
  @ViewChild(DxFormComponent) panelform: DxFormComponent;
  breakdownTypeSelected: string;
  translator: any;
  alive = true;
  showDefine: boolean;
  enableTrashIcon: boolean;
  enableDropdown: boolean;
  selectedBreakdownVal: string;
  hideSystems: boolean;
  isBaseManageWbsEnabled = false;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService,
    private closeoutStateService: CloseoutStateService
  ) {
    this.onValueChanged = this.onValueChanged.bind(this);
    this.translator = this.translocoService.translateObject('breakdownFactoring');

    combineLatest([
      this.closeoutStateService.hideSystems$,
      this.closeoutStateService.selectedEstimate$,
      this.closeoutStateService.isBaseManageWbsEnabled$,
    ])
      .pipe(take(1))
      .subscribe(([hideSystems, selectedEstimate, isBaseManageWbsEnabled]) => {
        let isV2Estimate = false;
        if (selectedEstimate?.version === 2) {
          isV2Estimate = true;
        }

        this.breakdownType = this.getBreakdownTypes(hideSystems, isV2Estimate, isBaseManageWbsEnabled);
      });
  }

  ngOnInit() {
    let breakdownTypeSel: BreakdownType = null;
    this.initShowDefineBreakdownDDL();

    combineLatest([this.closeoutFacade.breakdown$, this.closeoutStateService.isBaseManageWbsEnabled$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([data, isBaseManageWbsEnabled]) => {
        if (data) {
          if (data.selectedBreakdown !== null) {
            breakdownTypeSel = data.selectedBreakdown;
            if (breakdownTypeSel.toString() === '0') {
              this.selectedBreakdownVal = 'System';
            } else if (breakdownTypeSel.toString() === '1') {
              this.selectedBreakdownVal = 'Drawing';
            } else if (breakdownTypeSel.toString() === '2' && isBaseManageWbsEnabled) {
              this.selectedBreakdownVal = 'Work Breakdown';
            }
            this.enableDropdown = true;
            this.enableTrashIcon = true;
            this.closeoutFacade.BreakdownDefineDDLShow(true);
          } else {
            this.enableDropdown = true;
          }
        }
      });
  }

  getBreakdownTypes(
    hideSystems: boolean,
    isV2Estimate: boolean,
    isBaseManageWbsEnabled: boolean
  ): LocalizedBreakdownType[] {
    const breakdownList: LocalizedBreakdownType[] = [];

    if (!hideSystems) {
      breakdownList.push({
        value: BreakdownType.System.toString(),
        text: this.translator[BreakdownType.System.toLowerCase()],
      });
    }

    breakdownList.push({
      value: BreakdownType.Drawing.toString(),
      text: this.translator[BreakdownType.Drawing.toLowerCase()],
    });

    if (isV2Estimate && isBaseManageWbsEnabled) {
      breakdownList.push({
        value: BreakdownType.WorkBreakdown.toString(),
        text: this.translator['workBreakdown'],
      });
    }

    return breakdownList;
  }

  initShowDefineBreakdownDDL() {
    //behavior subject to tell us what to show in the html
    this.closeoutFacade.onshowDefineBreakdownDDL.pipe(takeWhile(() => this.alive)).subscribe((data) => {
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
    this.closeoutFacade.BreakdownDefineDDLShow(false);
  }
}
