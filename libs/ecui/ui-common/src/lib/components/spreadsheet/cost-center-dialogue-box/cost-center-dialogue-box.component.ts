import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { CostCenterDto, CostLibraryDto, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { CostCenterSelectionInfo } from './cost-center-selection-model';

@Component({
  selector: 'twineworkspace-cost-center-dialogue-box',
  templateUrl: './cost-center-dialogue-box.component.html',
  styleUrls: ['./cost-center-dialogue-box.component.scss'],
})
export class CostCenterDialogueBoxComponent implements OnInit {
  selectedCostCenter: CostCenterDto;
  applyDisabled: boolean;
  rememberCheckBox = false;
  popupMessage: string;
  costCenterSelectionInfo: CostCenterSelectionInfo;

  @Input() id: string;
  @Input() costCenterModalInfo: { costLibrary: CostLibraryDto; estimateItemDetails: {code: string, description: string} };

  @Output() close = new EventEmitter();
  @Output() applyClicked = new EventEmitter();

  constructor(public translation: TranslocoService) { }

  ngOnInit(): void {
    this.costCenterSelectionInfo = new CostCenterSelectionInfo();
  }

  init(data: { costLibrary: CostLibraryDto; estimateItemDetails: {code: string, description: string} }) {
    if (data.costLibrary?.costCenters?.length > 0 && data.estimateItemDetails) {
      this.costCenterModalInfo = { costLibrary: null, estimateItemDetails: null };
      this.costCenterModalInfo.estimateItemDetails = data.estimateItemDetails;
      this.costCenterModalInfo.costLibrary = data.costLibrary;
      this.costCenterSelectionInfo.selectedCostCenterId = data.costLibrary.costCenters[0].id;
      this.popupMessage = this.translation.translate<string>("estimates.estimate.chooseCostCenterPopup.chooseCostCenterDescription", { costLibrary: "<b>" +data.costLibrary.name+ "</b>"  });
    }
  }

  onCancel() {
    this.close.emit();
  }

  onApply() {
    this.costCenterSelectionInfo.costLibraryId = this.costCenterModalInfo.costLibrary.id;
    this.applyClicked.emit(this.costCenterSelectionInfo);
  }
  
  costCenterSelectionChanged(id: string){
    this.costCenterSelectionInfo.selectedCostCenterId = id;
  }
}

