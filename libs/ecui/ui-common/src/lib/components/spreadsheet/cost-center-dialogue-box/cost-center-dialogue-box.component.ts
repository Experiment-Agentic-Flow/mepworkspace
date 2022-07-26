import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { CostCenterDto, CostLibraryDto, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { selectionInfo, SourceInfo } from './cost-center-selection-model';

@Component({
  selector: 'twineworkspace-cost-center-dialogue-box',
  templateUrl: './cost-center-dialogue-box.component.html',
  styleUrls: ['./cost-center-dialogue-box.component.scss'],
})
export class CostCenterDialogueBoxComponent implements OnInit {
  selectedCostCenter: CostCenterDto;
  applyDisabled: boolean;
  rememberCheckBox = false;
  dropdownSelectionInfo: selectionInfo[];
  popupMessage: string;
  modalInfo: SourceInfo;
  title: string;
  translationString: string;

  @Input() id: string;
  @Output() close = new EventEmitter();
  @Output() applyClicked = new EventEmitter();

  constructor(public translation: TranslocoService) { }

  ngOnInit(): void {}

  init(data: {sourceInfo: SourceInfo, translationString: string, popupMessage: string }) {
    this.dropdownSelectionInfo = [];
    this.modalInfo = new SourceInfo();
    if (data.sourceInfo?.itemsSourceList?.length > 0 && data.sourceInfo?.estimateItemDetails) {
      this.modalInfo = data.sourceInfo;
      this.modalInfo.estimateItemDetails = data.sourceInfo.estimateItemDetails;
      this.modalInfo.itemsSourceList = [...data.sourceInfo.itemsSourceList];
      data.sourceInfo.itemsSourceList.forEach((itemSource, index) => {
        if(itemSource.dropdownList?.length > 0){
          this.dropdownSelectionInfo[index] = new selectionInfo();
          this.dropdownSelectionInfo[index].selectedId = itemSource.dropdownList[0].id;
        }
      });
      this.dropdownSelectionInfo?.forEach(info => info.sourceId = this.modalInfo.sourceId);
      this.translationString = data.translationString;
      this.popupMessage = data.popupMessage;
    }
  }

  onCancel() {
    this.close.emit();
  }

  onApply() {
    this.applyClicked.emit(this.dropdownSelectionInfo);
  }

  selectionChange(index: number, id: string) {
    this.dropdownSelectionInfo[index].selectedId = id;
  }
}

