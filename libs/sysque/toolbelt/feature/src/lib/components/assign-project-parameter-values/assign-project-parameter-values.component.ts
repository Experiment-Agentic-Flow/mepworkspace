/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import {
  IProjectDataFacade,
  PROJECT_DATA_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { GlobalConstants } from '../../constants/global-constants';
import { Item, Param, ParamSize } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
@Component({
  selector: 'sysque-assign-project-parameter-values',
  templateUrl: './assign-project-parameter-values.component.html',
  styleUrls: ['./assign-project-parameter-values.component.scss'],
})
export class AssignProjectParameterValuesComponent implements OnInit {
  @Input() componentTitle: string;
  public alertType = AlertType.Warning;
  public warningMessage = '';
  public projectParameters: ParamSize[];
  public paramName = '';
  public item: Item;

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    const projectParam = this.facade.getStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM) as Param;
    this.paramName = projectParam.name;
    this.item = this.facade.getFamilyInformationResponse();
    this.initializeProjectParameters(projectParam);
  }

  private initializeProjectParameters(projectParam: Param) {
    if (projectParam.lstSizes?.length > 0 && projectParam.name !== '') {
      this.projectParameters = projectParam.lstSizes;
    } else {
      this.projectParameters = [];
      this.item.sizeRange.split(',').forEach((element) => {
        const paramSize: ParamSize = {
          id: element,
          value: '',
        };
        this.projectParameters.push(paramSize);
      });
    }
  }

  public storageEventListener(event: StorageEvent): void {
    if (
      event &&
      event.key === GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE &&
      event.newValue !== event.oldValue &&
      event.newValue !== null
    ) {
      const data = JSON.parse(event.newValue);
      switch (data.response) {
        case 0:
          this.projectParameters = [];
          data.paramSizes.forEach((element) => {
            this.projectParameters.push({ id: element.Id, value: element.Value });
          });
          this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
          break;
        case 1:
          this.facade.changeDialogDimensions(660);
          this.warningMessage = GlobalConstants.FAILED_TO_IMPORT;
          break;
        case 2:
          this.facade.changeDialogDimensions(660);
          this.alertType = AlertType.Success;
          this.warningMessage = GlobalConstants.EXPORTED_SUCCESSFULLY + this.item.name + '.xls.';
          break;
        case 3:
          this.facade.changeDialogDimensions(660);
          this.warningMessage = GlobalConstants.ASSIGN_PROJECT_PARAMETER_ERROR;
          break;
      }
    }
  }

  public onDismissClick(): void {
    this.facade.changeDialogDimensions(625);
    this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
    this.warningMessage = '';
  }

  public onParameterNameValueChange(newValue: string, parameterSize: ParamSize): void {
    const index = this.projectParameters.findIndex((x) => x.id === parameterSize.id);
    if (index === 0) {
      this.projectParameters.forEach((x) => (x.value = newValue));
    } else {
      this.projectParameters[index].value = newValue;
    }
  }

  public get importButtonValues(): ITextButton<void> {
    return {
      name: 'Import from Excel',
      width: '100%',
      isBordered: false,
      imageSrc: 'assets/img/addCircle.png',
      click: () => {
        this.facade.importExcelClick(this.projectParameters);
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
        this.facade.exportExcelClick(this.projectParameters, this.item.name);
      },
    };
  }

  public saveData(): void {
    this.item = this.facade.getFamilyInformationResponse();
    if (this.item.parameters instanceof Array) {
      const parameter = this.item.parameters.find((element: Param) => element.name === this.paramName);
      if (parameter) {
        parameter.lstSizes = this.projectParameters;
      }
    }

    this.facade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, this.item);
    this.facade.closeWindow();
  }
}
