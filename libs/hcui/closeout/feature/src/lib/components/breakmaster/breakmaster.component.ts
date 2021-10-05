import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { Breakdown, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss'],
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
  showWbsBreakdown: boolean;
  showWbsBreakdown2: boolean;
  showWbsBreakdown3: boolean;
  showWbsBreakdown4: boolean;

  constructor(
    private closeoutFacade: CloseoutFacade, 
    private translocoService: TranslocoService
    ) {}

  ngOnInit() {
    let breakdownType: BreakdownType = null;

    this.closeoutFacade.breakdown$
    .pipe(takeWhile(() => this.alive))
    .subscribe((data) => {
      
      if (data) {
        this.breakdownPayloadModelCopy = data;
        if (data.selectedBreakdown !== null) {
          breakdownType = data.selectedBreakdown;
          if (breakdownType === BreakdownType.System) {
            this.showSystemBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
          } else if (breakdownType === BreakdownType.Drawing) {
            this.showDrawingBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
          } else if (breakdownType === BreakdownType.WorkBreakdown) {
            this.showWbsBreakdown = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
          } else if (breakdownType === BreakdownType.WorkBreakdown2) {
            this.showWbsBreakdown2 = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
          } else if (breakdownType === BreakdownType.WorkBreakdown3) {
            this.showWbsBreakdown3 = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
          } else if (breakdownType === BreakdownType.WorkBreakdown4) {
            this.showWbsBreakdown4 = true;
            this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
          }
        } else {
          this.showSystemBreakdown = false;
          this.showDrawingBreakdown = false;
          this.showWbsBreakdown = false;
          this.showWbsBreakdown2 = false;
          this.showWbsBreakdown3 = false;
          this.showWbsBreakdown4 = false;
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
    this.closeoutFacade.updateDrawingBreakdowns(e);
  }

  onWbsBreakdownsChanged(e) {
    this.closeoutFacade.updateWbsBreakdowns(e);
  }

  onShowBreakdownType(e) {
    this.switchBreakdownType = e; 
    this.changeBreakDown();
  }

  private changeBreakDown() {
    this.showSystemBreakdown = false;
    this.showDrawingBreakdown = false;
    this.showWbsBreakdown = false;
    this.showWbsBreakdown2 = false;
    this.showWbsBreakdown3 = false;
    this.showWbsBreakdown4 = false;

    if (this.switchBreakdownType === 'System') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
      this.showSystemBreakdown = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.System;
    } else if (this.switchBreakdownType === 'Drawing') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
      this.showDrawingBreakdown = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.Drawing;
    } else if (this.switchBreakdownType === 'Work Breakdown') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      this.showWbsBreakdown = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown;
    } else if (this.switchBreakdownType === 'WorkBreakdown2') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      this.showWbsBreakdown2 = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown2;
    } else if (this.switchBreakdownType === 'WorkBreakdown3') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      this.showWbsBreakdown3 = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown3;
    } else if (this.switchBreakdownType === 'WorkBreakdown4') {
      this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      this.showWbsBreakdown4 = true;
      this.breakdownPayloadModelCopy.selectedBreakdown = BreakdownType.WorkBreakdown4;
    }
    this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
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
    this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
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
