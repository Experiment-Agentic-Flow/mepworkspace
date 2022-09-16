// UI: https://projects.invisionapp.com/d/main?origin=v7#/console/20171250/442713497/preview?scrollOffset=735.5556030273438
import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { EstimateValidator } from '../create/create-estimate.component';
import { BsComboBoxComponent } from 'libs/ecui/ui-common/src/lib/components/bs-combobox/bs-combobox.component';
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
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
  static readonly panelHeightImportWithSource = 515;
  static readonly panelHeightImportWithoutSource = 284;
  static readonly panelHeightNoImport = 197;

  // h0=197px, h1=284px, h2=515px
  get panelHeight() {
    if (!this.isImport)
      return ImportEstimateData.panelHeightNoImport;
    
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
  ]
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

  name: TextInputLogic = new TextInputLogic();

  static getFreeName(est: MEPEstimateDto, estimates: MEPEstimateDto[]): string {
    let temp: string;
    for (let i = 1; ; i++) {
      temp = `${est.name}_${i}`;
      if (!estimates.any(est => est.name === temp)) {
        break;
      }
    }
    //Due to MEPTW-2813 when duplicate name is above maxlength then removed last 2 char of alphavalue
    //TODO: can make this as generic...
    if (temp.length > MEPEstimateDto.constraints.name.maxLength) {
      const index = temp.indexOf('_');
      const output = temp.substring(index + 1);

      const str =  temp.replace(/[^a-zA-Z]+/g, '');
      const newValue = str.substring(0, str.length-2);
      const name = newValue.concat("_" + output);
      let replace: string;

      if (estimates.any(est => est.name === name)) {
        for (let i = 1; ; i++) {
          let newIndex: number = i;
          replace = name.replace(/.$/, newIndex.toString());
          if (!estimates.any(est => est.name === replace)) {
            break;
          }
        }
        return replace;
      }
      else
        return name;
    }
    else
     return temp;
  }

  get toolTipName() {
    return this.name.hasValue ? this.name.value : '';
  }

  get okDisabled() {
    return this.data.isImport? (!this.data.sourceProjectId || !this.data.sourceEstimate || this.name.hasError) : !this.data.sourceProjectId;
  }

  constructor(private readonly translation: TranslocoService) {
    this.copyOfTemplate = this.translation.translate("copyOf");
    this.copyCountOfTemplate = this.translation.translate("copyCountOf");
    
    this.name.validatorKey = () => this.validateNameKey();
    this.name.validatorBlur = () => this.validateNameBlur();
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

    this.data.name = this.name.value = newName;//ImportEstimateComponent.getFreeName(this.data.sourceEstimate, this.estimates);
  }

  checkBoxClicked(key: string) {
    switch (key) {
      case 'item':
        this.data.includeItems = !this.data.includeItems;
        //if (!this.data.includeItems) 
        //  this.data.clearQuantities = false;
        break;
      case 'quant':
        this.data.clearQuantities = !this.data.clearQuantities;
        break;
      case 'wbs':
        this.data.includeWbses = !this.data.includeWbses;
        break;
      case 'totalspageitem':
        this.data.includeTotalsPageItems = !this.data.includeTotalsPageItems;
        break;
      }
  }

  private validateNameKey(): boolean {
    return EstimateValidator.validateNameKey(this.name, this.consts.name.maxLength);
  }

  private validateNameBlur(): boolean {
    return this.validateNameKey()? EstimateValidator.validateNameBlur(this.name, this.estimates) : false;
  }
}
