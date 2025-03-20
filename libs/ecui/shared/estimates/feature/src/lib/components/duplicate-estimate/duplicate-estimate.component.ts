// UI: https://projects.invisionapp.com/d/main?origin=v7#/console/20171250/442713497/preview?scrollOffset=735.5556030273438
import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateValidator } from '../create/create-estimate.component';
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { FieldPath, FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";

export class DuplicateEstimateData {
  sourceEstimate: MEPEstimateDto;
  name: string;
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;
  
  includeItemsFieldName = FieldPath.nameof<DuplicateEstimateData>("includeItems");
  clearQuantitiesFieldName = FieldPath.nameof<DuplicateEstimateData>("clearQuantities");
  includeWbsesFieldName = FieldPath.nameof<DuplicateEstimateData>("includeWbses");
  includeTotalsPageItemsFieldName = FieldPath.nameof<DuplicateEstimateData>("includeTotalsPageItems");
  
  static readonly panelHeight = 340;

  get panelHeight() {
    return DuplicateEstimateData.panelHeight;
  }

  init(sourceEstimate: MEPEstimateDto) {
    this.sourceEstimate = sourceEstimate;
    this.name = undefined;
    this.includeItems = true;
    this.includeTotalsPageItems = true;
    this.clearQuantities = false;
    this.includeWbses = true;
  }
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'duplicate-estimate',
  templateUrl: './duplicate-estimate.component.html',
  styleUrls: [
    './duplicate-estimate.component.css',
    '../../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
  ],
  standalone: false
})
export class DuplicateEstimateComponent {
  @Output() close = new EventEmitter<boolean>();

  data: DuplicateEstimateData = new DuplicateEstimateData();
  estimateItems: DropdownItem[] = [];

  copyOfTemplate: "";
  copyCountOfTemplate: "";

  // All estimates, not just a project's
  private estimates: MEPEstimateDto[];

  consts = {
    name: {
      maxLength: MEPEstimateDto.constraints.name.maxLength
    }
  };

  nameLogic: TextInputLogic = new TextInputLogic();

  get toolTipName() {
    return this.nameLogic.hasValue ? this.nameLogic.value : '';
  }

  get okDisabled() {
    return this.nameLogic.hasError || ! this.nameLogic.hasValue;
  } 

  constructor(private readonly translation: TranslocoService) {
    this.copyOfTemplate = this.translation.translate("copyOf");
    this.copyCountOfTemplate = this.translation.translate("copyCountOf");
    
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  nameEditingComplete() {
    this.data.name = this.nameLogic.value;
  }

  init(data: DuplicateEstimateData, estimates: MEPEstimateDto[]) {
    this.data = data;
    this.estimates = estimates;
    
    const newName = FieldUtils.getCopyOfName(this.data.sourceEstimate.name, this.estimates.map(e => e.name), MEPEstimateDto.constraints.name.maxLength, this.copyOfTemplate, this.copyCountOfTemplate);

    this.data.name = this.nameLogic.value = newName;
  }

  checkBoxClicked(fieldName: string) {
    this.data[fieldName] = ! this.data[fieldName];
    if (fieldName == this.data.includeItemsFieldName && ! this.data.includeItems) 
        this.data.clearQuantities = false;
  }

  private validateNameKey(): boolean {
    return EstimateValidator.validateNameKey(this.nameLogic, this.consts.name.maxLength);
  }

  private validateNameBlur(): boolean {
    return this.validateNameKey() ? EstimateValidator.validateNameBlur(this.nameLogic, this.estimates) : false;
  }
}
