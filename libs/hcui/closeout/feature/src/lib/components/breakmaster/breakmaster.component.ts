import { Component, OnInit, Output, EventEmitter, OnDestroy, Input, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile } from 'rxjs/operators';
import { Breakdown, BreakdownPayloadModel, BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-breakmaster',
  templateUrl: './breakmaster.component.html',
  styleUrls: ['./breakmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BreakmasterComponent implements OnInit, OnDestroy {
  @Input() isV2Estimate: boolean;
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown> = new EventEmitter();
  breakdownAsync = this.closeoutFacade.breakdown$;
  showSystemBreakdown: boolean;
  showDrawingBreakdown: boolean;
  removeBreakdDownPopupVisible = false;
  modalTitleRemove: string;
  showBreakdownDdl: boolean;
  breakdownPayloadModelCopy: BreakdownPayloadModel;
  alive = true;
  breakdownType: BreakdownType;
  showWbsBreakdown: boolean;
  showWbsBreakdown2: boolean;
  showWbsBreakdown3: boolean;
  showWbsBreakdown4: boolean;
  showWbsBreakdown5: boolean;
  showWbsBreakdown6: boolean;
  estimateId: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit() {
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      if (data) {
        this.breakdownPayloadModelCopy = data;
        this.breakdownType = data.selectedBreakdown;
        this.determineSelectedBreakdown();
      }
    });

    this.estimatesApi.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
    });
  }

  onGlobalFactorsChanged(e) {
    this.isV2Estimate
      ? this.closeoutFacade.updateGlobalFactorsUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateGlobalFactors(e);
  }

  onSystemBreakdownsChanged(e) {
    this.closeoutFacade.updateSystemBreakdowns(e);
  }

  onDrawingBreakdownsChanged(e) {
    this.isV2Estimate
      ? this.closeoutFacade.updateDrawingBreakdownsUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateDrawingBreakdowns(e);
  }

  onWbsBreakdownsChanged(e) {
    this.closeoutFacade.updateWbsBreakdownsUsingLineItemData(e, this.estimateId);
  }

  onShowBreakdownType(e) {
    this.breakdownType = e;
    this.changeBreakDown();
  }

  private changeBreakDown() {
    this.determineSelectedBreakdown();
    const newBreakdownPayloadModelCopy = { ...this.breakdownPayloadModelCopy };
    newBreakdownPayloadModelCopy.selectedBreakdown = this.breakdownType;
    this.breakdownPayloadModelCopy = newBreakdownPayloadModelCopy;
    this.isV2Estimate
      ? this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId)
      : this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
  }

  private determineSelectedBreakdown() {
    this.showSystemBreakdown = false;
    this.showDrawingBreakdown = false;
    this.showWbsBreakdown = false;
    this.showWbsBreakdown2 = false;
    this.showWbsBreakdown3 = false;
    this.showWbsBreakdown4 = false;
    this.showWbsBreakdown5 = false;
    this.showWbsBreakdown6 = false;
    if (this.breakdownType != null) {
      if (this.breakdownType === BreakdownType.System) {
        this.showSystemBreakdown = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeSystemBreakdown');
      } else if (this.breakdownType === BreakdownType.Drawing) {
        this.showDrawingBreakdown = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeDrawingBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown) {
        this.showWbsBreakdown = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown2) {
        this.showWbsBreakdown2 = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown3) {
        this.showWbsBreakdown3 = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown4) {
        this.showWbsBreakdown4 = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown5) {
        this.showWbsBreakdown5 = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      } else if (this.breakdownType === BreakdownType.WorkBreakdown6) {
        this.showWbsBreakdown6 = true;
        this.modalTitleRemove = this.translocoService.translate('breakdownFactoring.removeWbsBreakdown');
      }
    }
  }

  onHideBreakdownType(e) {
    this.removeBreakdDownPopupVisible = true;
  }

  onCancelBreakdownRemove(e) {
    this.removeBreakdDownPopupVisible = false;
  }

  onRemoveBreakdownType() {
    //TODO: we may need to ..but does that kill data we may want to see on select of breakdown type again
    const newBreakdownPayloadModelCopy = { ...this.breakdownPayloadModelCopy };
    newBreakdownPayloadModelCopy.selectedBreakdown = null;
    this.breakdownPayloadModelCopy = newBreakdownPayloadModelCopy;
    this.isV2Estimate
      ? this.closeoutFacade.saveBreakdownUsingLineItemData(this.breakdownPayloadModelCopy, this.estimateId)
      : this.closeoutFacade.saveBreakdown(this.breakdownPayloadModelCopy);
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
