/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { IProjectDataFacade, PROJECT_DATA_FACADE_TOKEN } from '@hcworkspace/sysque/toolbelt/data-access';
import { GlobalConstants } from '../../constants/global-constants';
import { Item, Param, ParamSize, Parameters } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
@Component({
  selector: 'sysque-assign-project-parameter-values',
  templateUrl: './assign-project-parameter-values.component.html',
  styleUrls: ['./assign-project-parameter-values.component.scss'],
})
export class AssignProjectParameterValuesComponent implements OnInit {
  @Input() componentTitle: string;
  public alertType = AlertType.Warning;
  public warningMessage = "";
  public projectParameterValues: ParamSize[];
  public paramName = '';
  public item: Item;
  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {}
  ngOnInit(): void {
    debugger;
    window.addEventListener('storage', this.storageEventListener.bind(this));
    const param = this.facade.getStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM) as Param;
    this.paramName = param.name;
    this.item = this.facade.getFamilyInformationResponse();
    if (param.lstSizes?.length > 0 && param.name !== '') {
      this.projectParameterValues = param.lstSizes;
    } else {
      
      this.projectParameterValues = [];
      this.item.sizeRange.split(",").forEach((element) => {
        const paramSize: ParamSize = {
          id: element,
          value: '',
        };
        this.projectParameterValues.push(paramSize);
      });
    }
  }

  storageEventListener(event: StorageEvent): void {
    debugger;
    if (
      event &&
      event.key === GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE &&
      event.newValue !== event.oldValue &&
      event.newValue !== null
    ) {
      const data = JSON.parse(event.newValue);
      switch (data.response) {
        case 0:
          this.projectParameterValues = [];
          data.paramSizes.forEach((element) => {
            this.projectParameterValues.push({ id: element.Id, value: element.Value });
          });
          this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
          break;
        case 1:
          this.facade.changeDialogDimensions(660);
          this.warningMessage = 'Failed to import.';
          break;
        case 2:
          this.facade.changeDialogDimensions(660);
          this.warningMessage = 'Successfully exported @[' + this.item.name +".xls"+ '].';
          break;
        case 3:
          this.facade.changeDialogDimensions(660);
          this.warningMessage = 'Something went wrong. Please contact administrator.';
          break;
        default:
          // Code for other responses
          break;
      }      
    }
  }

  onDismissClick() {
    this.facade.changeDialogDimensions(625);
    this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
    this.warningMessage = '';
  }

  public onParameterNameValueChange(newValue: string, item: ParamSize): void {
    const index = this.projectParameterValues.findIndex((x) => x.id === item.id);
    if (index === 0) {
      this.projectParameterValues.forEach((x) => (x.value = newValue));
    } else {
      this.projectParameterValues[index].value = newValue;
    }
  }

  public get importButtonValues(): ITextButton<void> {
    return {
      name: 'Import from Excel',
      width: '100%',
      isBordered: false,
      imageSrc: 'assets/img/addCircle.png',
      click: () => {
        this.facade.importExcelClick(this.projectParameterValues);
      },
    };
  }

  public get exportButtonValues(): ITextButton<void> {
    return {
      name: 'Export',
      width: '100%',
      isBordered: false,
      imageSrc: 'assets/img/addCircle.png',
      click: () => {
        this.facade.exportExcelClick(this.projectParameterValues, this.item.name);
      },
    };
  }

  saveData(): void {
    this.item = this.facade.getFamilyInformationResponse();
    if (Array.isArray(this.item.parameters)) {
      this.item.parameters.forEach((element: Param) => {
        if (element.name === this.paramName) {
          element.lstSizes = this.projectParameterValues;
        }
      });

      this.facade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, this.item);
      this.facade.closeWindow();
    }
  }
}
