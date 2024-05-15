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
import { IFamilyInformationItem, Param, ParamSize } from '../add-family-information/add-family-information-types';;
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
  public item: IFamilyInformationItem;

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {}

  /**
   * Initializes the component after Angular has initialized all data-bound properties.
   * It sets up a storage event listener, retrieves project parameters from storage,
   * and initializes the component's properties.
   */
  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    const projectParam = this.facade.getStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM) as Param;
    this.paramName = projectParam.name;
    this.item = this.facade.getFamilyInformationResponse();
    this.initializeProjectParameters(projectParam);
  }

  /**
   * Lifecycle hook that is called when the component is destroyed.
   * It removes the event listener for the 'storage' event.
   */
  ngOnDestroy(): void {
    window.removeEventListener('storage', this.storageEventListener.bind(this));
  }

  /**
   * Initializes the project parameters based on the provided `projectParam`.
   * If `projectParam.lstSizes` is not empty and `projectParam.name` is not empty,
   * the `projectParameters` will be set to `projectParam.lstSizes`.
   * Otherwise, the `projectParameters` will be populated with `ParamSize` objects
   * created from the `item.sizeRange` property.
   * @param projectParameter The project parameter to initialize.
   */
  private initializeProjectParameters(projectParameter: Param): void {
    if (projectParameter.lstSizes?.length > 0 && projectParameter.name !== '') {
      this.projectParameters = projectParameter.lstSizes;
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

  /**
   * Handles the storage event and updates the project parameters based on the event data.
   * @param event - The storage event object.
   */
  public storageEventListener(event: StorageEvent): void {
    if (
      event &&
      event.key === GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE &&
      event.newValue !== event.oldValue &&
      event.newValue !== null
    ) {
      const data = JSON.parse(event.newValue);
      switch (data.response) {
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
        case 4:
          this.projectParameters = [];
          data.paramSizes.forEach((element) => {
            this.projectParameters.push({ id: element.Id, value: element.Value });
          });
          this.facade.changeDialogDimensions(660);
          this.warningMessage = GlobalConstants.IMPORTED_SUCCESSFULLY;
          this.alertType = AlertType.Success;
          break;
      }
    }
    this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
  }

  /**
   * Handles the click event when the dismiss button is clicked.
   */
  public onDismissClick(): void {
    this.facade.changeDialogDimensions(625);
    this.facade.updateLocalStorage(GlobalConstants.IMPORT_EXPORT_EXCEL_RESPONSE, null);
    this.warningMessage = '';
  }

  public onParameterNameValueChange(newSizeValue: string, parameterSize: ParamSize): void {
    const index = this.projectParameters.findIndex((x) => x.id === parameterSize.id);
    if (index === 0) {
      this.projectParameters.forEach((x) => (x.value = newSizeValue));
    } else {
      this.projectParameters[index].value = newSizeValue;
    }
  }

  /**
   * Gets the import button values.
   * @returns The import button values.
   */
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

  /**
   * Gets the configuration for the export button.
   * @returns The configuration object for the export button.
   */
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

  /**
   * Saves the data by updating the project parameter values and closing the window.
   */
  public saveData(): void {
    this.item = this.facade.getFamilyInformationResponse();
    if (this.item.parameters instanceof Array) {
      const parameter = this.item.parameters.find((element: Param) => element.name === this.paramName);
      if (parameter) {
        parameter.lstSizes = this.projectParameters;
        parameter.value=GlobalConstants.PARAMETER_TEXT_MULTIPLE_VALUES;
      }
    }

    this.facade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, this.item);
    this.facade.closeWindow();
  }
}
