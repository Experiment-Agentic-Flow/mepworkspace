// UI: https://projects.invisionapp.com/d/main?origin=v7#/console/20171250/442713497/preview?scrollOffset=735.5556030273438
import { Component, Output, EventEmitter, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateValidator } from '../create/estimate-validator';
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { DuplicateEstimateData } from './duplicate-estimate-data';

@Component({
  selector: 'duplicate-estimate',
  templateUrl: './duplicate-estimate.component.html',
  styleUrls: [
    './duplicate-estimate.component.css',
    '../../../../../../../ui-common/src/lib/components/modals/bs-modal.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DuplicateEstimateComponent {
  @Output() close = new EventEmitter<boolean>();

  data: DuplicateEstimateData = new DuplicateEstimateData();
  estimateItems: DropdownItem[] = [];

  copyOfTemplate: '';
  copyCountOfTemplate: '';

  // All estimates, not just a project's
  private estimates: MEPEstimateDto[];

  consts = {
    name: {
      maxLength: MEPEstimateDto.constraints.name.maxLength,
    },
  };

  nameLogic: TextInputLogic = new TextInputLogic();

  get toolTipName() {
    return this.nameLogic.hasValue ? this.nameLogic.value : '';
  }

  get okDisabled() {
    return this.nameLogic.hasError || !this.nameLogic.hasValue;
  }

  constructor(private readonly translation: TranslocoService) {
    this.copyOfTemplate = this.translation.translate('copyOf');
    this.copyCountOfTemplate = this.translation.translate('copyCountOf');

    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  nameEditingComplete() {
    this.data.name = this.nameLogic.value;
  }

  init(data: DuplicateEstimateData, estimates: MEPEstimateDto[]) {
    this.data = data;
    this.estimates = estimates;

    const newName = FieldUtils.getCopyOfName(
      this.data.sourceEstimate.name,
      this.estimates.map((e) => e.name),
      MEPEstimateDto.constraints.name.maxLength,
      this.copyOfTemplate,
      this.copyCountOfTemplate
    );

    this.data.name = this.nameLogic.value = newName;
  }

  checkBoxClicked(fieldName: string) {
    this.data[fieldName] = !this.data[fieldName];
    if (fieldName == this.data.includeItemsFieldName && !this.data.includeItems) {
      this.data.clearQuantities = false;
    }
  }

  private validateNameKey(): boolean {
    return EstimateValidator.validateNameKey(this.nameLogic, this.consts.name.maxLength);
  }

  private validateNameBlur(): boolean {
    return this.validateNameKey() ? EstimateValidator.validateNameBlur(this.nameLogic, this.estimates) : false;
  }
}
