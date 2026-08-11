// UI: https://projects.invisionapp.com/d/main?origin=v7#/console/20171250/442713497/preview?scrollOffset=735.5556030273438
import { Component, Output, EventEmitter, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { EstimateValidator } from '../create/estimate-validator';
import { BsComboBoxComponent } from '@hcworkspace/ecui/ui-common';
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { ImportEstimateData } from './import-estimate-data';

@Component({
  selector: 'import-estimate',
  templateUrl: './import-estimate.component.html',
  styleUrls: [
    './import-estimate.component.css',
    '../../../../../../../ui-common/src/lib/components/modals/bs-modal.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ImportEstimateComponent {
  @ViewChild('combo1') combo1: BsComboBoxComponent;
  @ViewChild('combo2') combo2: BsComboBoxComponent;
  @Output() close = new EventEmitter<boolean>();

  data: ImportEstimateData = new ImportEstimateData();
  projectItems: DropdownItem[] = [];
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
    return this.data.isImport
      ? !this.data.sourceProjectId || !this.data.sourceEstimate || this.nameLogic.hasError
      : !this.data.sourceProjectId;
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

  init(data: ImportEstimateData, projects: ProjectDto[], estimates: MEPEstimateDto[]) {
    this.data = data;
    this.estimates = estimates;
    this.projectItems.clear();
    this.combo1._selectedItem = undefined;
    this.combo2._selectedItem = undefined;

    projects.forEach((pr) => {
      if (pr.id !== this.data.projectId) {
        const item = new DropdownItem(pr.name);
        item.key = pr.id;
        this.projectItems.push(item);
      }
    });
  }

  projectChanged(pid: string) {
    this.data.sourceProjectId = pid;
    this.estimateItems.clear();

    this.estimates
      .filter((es) => es.projectId === this.data.sourceProjectId)
      .forEach((es) => {
        const item = new DropdownItem(es.name);
        item.key = es.id;
        this.estimateItems.push(item);
      });
  }

  estimateChanged(id: string) {
    this.data.sourceEstimate = this.estimates.mustFind((es) => es.id === id);
    const newName = FieldUtils.getCopyOfName(
      this.data.sourceEstimate.name,
      this.estimates.map((e) => e.name),
      MEPEstimateDto.constraints.name.maxLength,
      this.copyOfTemplate,
      this.copyCountOfTemplate
    );

    this.data.name = this.nameLogic.value = newName; //ImportEstimateComponent.getFreeName(this.data.sourceEstimate, this.estimates);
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
