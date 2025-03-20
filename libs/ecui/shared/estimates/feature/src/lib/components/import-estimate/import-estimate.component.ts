// UI: https://projects.invisionapp.com/d/main?origin=v7#/console/20171250/442713497/preview?scrollOffset=735.5556030273438
import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { EstimateValidator } from '../create/create-estimate.component';
import { BsComboBoxComponent } from 'libs/ecui/ui-common/src/lib/components/bs-combobox/bs-combobox.component';
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { FieldPath, FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";

export class ImportEstimateData {
  sourceProjectId: string;
  sourceEstimate: MEPEstimateDto;
  projectId: string;
  name: string;
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;
  isImport = true;

  includeItemsFieldName = FieldPath.nameof<ImportEstimateData>("includeItems");
  clearQuantitiesFieldName = FieldPath.nameof<ImportEstimateData>("clearQuantities");
  includeWbsesFieldName = FieldPath.nameof<ImportEstimateData>("includeWbses");
  includeTotalsPageItemsFieldName = FieldPath.nameof<ImportEstimateData>("includeTotalsPageItems");  
  
  static readonly panelHeightBase = 197;
  static readonly panelHeightImportWithoutSource = ImportEstimateData.panelHeightBase + 87; // add room for import
  static readonly panelHeightImportWithSource = ImportEstimateData.panelHeightImportWithoutSource + 228; // add room for source and 'include' checkboxes

  // h0=197px, h1=284px, h2=515px
  get panelHeight() {
    if (!this.isImport)
      return ImportEstimateData.panelHeightBase;
    
    return this.sourceEstimate ? ImportEstimateData.panelHeightImportWithSource : ImportEstimateData.panelHeightImportWithoutSource;
  }

  init(pid: string) {
    this.projectId = pid;

    this.sourceProjectId = undefined;
    this.sourceEstimate = undefined;
    this.name = undefined;
    this.includeItems = true;
    this.includeTotalsPageItems = true;
    this.clearQuantities = false;
    this.includeWbses = true;
  }
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'import-estimate',
  templateUrl: './import-estimate.component.html',
  styleUrls: [
    './import-estimate.component.css',
    '../../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
  ],
  standalone: false
})
export class ImportEstimateComponent {
  @ViewChild('combo1') combo1: BsComboBoxComponent;
  @ViewChild('combo2') combo2: BsComboBoxComponent;
  @Output() close = new EventEmitter<boolean>();

  data: ImportEstimateData = new ImportEstimateData();
  projectItems: DropdownItem[] = [];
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
    return this.data.isImport? (!this.data.sourceProjectId || !this.data.sourceEstimate || this.nameLogic.hasError) : !this.data.sourceProjectId;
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

  init(data: ImportEstimateData, projects: ProjectDto[], estimates: MEPEstimateDto[]) {
    this.data = data;
    this.estimates = estimates;
    this.projectItems.clear();
    this.combo1._selectedItem = undefined;
    this.combo2._selectedItem = undefined;

    projects.forEach(pr => {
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
      .filter(es => es.projectId === this.data.sourceProjectId)
      .forEach(es => {
        const item = new DropdownItem(es.name);
        item.key = es.id;
        this.estimateItems.push(item);
      });
  }

  estimateChanged(id: string) {
    this.data.sourceEstimate = this.estimates.mustFind(es => es.id === id);
    const newName = FieldUtils.getCopyOfName(this.data.sourceEstimate.name, this.estimates.map(e => e.name), MEPEstimateDto.constraints.name.maxLength, this.copyOfTemplate, this.copyCountOfTemplate);

    this.data.name = this.nameLogic.value = newName;//ImportEstimateComponent.getFreeName(this.data.sourceEstimate, this.estimates);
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
    return this.validateNameKey()? EstimateValidator.validateNameBlur(this.nameLogic, this.estimates) : false;
  }
}
