/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { IFamilyInformationItem, Param } from '../add-family-information-types';
import { Observable } from 'rxjs';
import {
  IProjectDataFacade,
  PROJECT_DATA_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { GlobalConstants, dialogMap } from '../../../constants/global-constants';
import { SysquePopupConfig } from '../../../models/sysque-popup-config';
import { createDialog } from '../../../popup-dialog-factory/popup-dialog.facade';

@Component({
  selector: 'sysque-project-data',
  templateUrl: './project-data-component.html',
  styleUrls: ['./project-data-component.scss'],
})
export class ProjectDataComponent implements OnInit {
  @Input() componentTitle: string;
  public showCloseButton = true;
  public warningMessage = '';
  public alertType = AlertType.Warning;
  public revitDocParameterList: Param[] = [];
  public projectParameterList: Param[] = [];
  public params$: Observable<Param[]>;
  public currentCategory: string;
  public isParameterDropDownOpen = false;
  public isPushCheckBoxVisible = false;
  public item: IFamilyInformationItem;
  public selectedParameter: string;

  constructor(@Inject(PROJECT_DATA_FACADE_TOKEN) private facade: IProjectDataFacade) {}

  /**
   * Initializes the component.
   * Attaches a storage event listener, retrieves family information response,
   * and sets the visibility of the push checkbox based on the item type.
   * Initializes the revitDocParameterList and projectParameterList arrays.
   * Fills the parameters.
   */
  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.item = this.facade.getFamilyInformationResponse();
    this.isPushCheckBoxVisible = this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS;
    this.revitDocParameterList = [];
    this.projectParameterList = [];
    this.fillParams();
  }

  /**
   * Lifecycle hook that is called when the component is destroyed.
   * It removes the event listener for the 'storage' event.
   */
  ngOnDestroy(): void {
    window.removeEventListener('storage', this.storageEventListener.bind(this));
  }

  /**
   * Handles the storage event listener.
   *
   * @param event - The storage event object.
   */
  public storageEventListener(event: StorageEvent): void {
    if (event && event.key === GlobalConstants.FAMILY_INFORMATION_ITEM && event.newValue !== event.oldValue) {
      this.ngOnInit();
    }
  }

  /**
   * Fills the parameters of the item.
   * If the item's parameters are an array, it iterates through each parameter.
   * If the parameter's name matches the selected parameter, it sets the value to 'Multiple values'
   * and adds it to the projectParameterList.
   * Otherwise, it adds the parameter to the projectParameterList.
   * Finally, it calls the onParameterDropDownOpened method.
   */
  public fillParams(): void {
    if (Array.isArray(this.item.parameters)) {
      this.item.parameters.forEach((element: Param) => {
        this.projectParameterList.push(element);
      });
    }
    this.onParameterDropDownOpened();
  }

  /**
   * Retrieves the selected parameter for a project.
   * @param projectParameter - The parameter to search for.
   * @returns The index of the parameter in the `revitDocParameterList` as a string, or `undefined` if not found.
   */
  public getSelectedParameter(projectParameter: Param): string {
    const result = this.revitDocParameterList.findIndex((x) => x.name == projectParameter.name);
    if (result !== -1) return result.toString();
  }

  /**
   * Handles the event when the parameter dropdown is opened.
   * Retrieves the category based on the item type and fetches the parameters from the document.
   */
  public onParameterDropDownOpened(): void {
    if (this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS) {
      this.getCategoryForElectricalTypeItems();
    } else {
      this.getCategoryForAddDefaultItems();
    }
    this.params$ = this.facade.readParametersFromDocument(this.currentCategory);

    this.params$.subscribe((data) => {
      this.revitDocParameterList = data;
      this.isParameterDropDownOpen = false;
    });
  }

  /**
   * Gets the category for electrical type items based on the shape of the item.
   */
  private getCategoryForElectricalTypeItems(): void {
    switch (this.item.shape) {
      case 'Ladder Cable Tray':
      case 'Wire Mesh Cable Tray':
        this.currentCategory = 'Cable Trays';
        break;
      case 'Conduits':
      case 'FieldFabConduit':
        this.currentCategory = 'Conduits';
        break;
    }
  }

  /**
   * Gets the category for adding default items based on the shape of the item.
   */
  private getCategoryForAddDefaultItems(): void {
    switch (this.item.shape) {
      case 'Ladder Cable Tray':
      case 'Wire Mesh Cable Tray':
        this.currentCategory = 'Cable Tray Fittings';
        break;
      case 'Conduits':
      case 'FieldFabConduit':
        this.currentCategory = 'Conduit Fittings';
        break;
    }
  }

  /**
   * Gets the configuration for the "Add Row" button.
   * @returns The configuration object for the "Add Row" button.
   */
  public get addRowButtonValues(): ITextButton<void> {
    return {
      name: 'Add Row',
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: () => {
        this.onAddRowClick();
      },
    };
  }

  /**
   * Adds a new row to the project parameter list.
   */
  public onAddRowClick(): void {
    this.projectParameterList.push({
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: this.projectParameterList[0]?.lstSizes,
      isPushOption: this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS,
    });
  }

  /**
   * Checks if push value is enabled for the given project parameter.
   * @param projectParameter - The project parameter to check.
   * @returns A boolean indicating whether push value is enabled.
   */
  public isPushValueEnabled(projectParameter: Param): boolean {
    if (projectParameter.category) {
      if (
        projectParameter.category.split(',').length === 3 &&
        ((projectParameter.category.includes('Conduits') &&
          projectParameter.category.includes('Conduit Fittings') &&
          projectParameter.category.includes('Conduit Runs')) ||
          (projectParameter.category.includes('Cable Trays') &&
            projectParameter.category.includes('Cable Tray Fittings') &&
            projectParameter.category.includes('Cable Tray Runs')))
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Handles the event when a project parameter value is changed.
   * @param event - The event object containing the changed value.
   * @param projectParameter - The project parameter object.
   * @param rowIndex - The index of the row where the parameter value is changed.
   */
  public onProjectParameterValueChanged(event: any, projectParameter: Param, rowIndex: number): void {
    if (event.event != undefined) {
      this.pushUpdatedProjectParameterValue(projectParameter, rowIndex, event);
      this.isParameterDropDownOpen = false;
    }
  }

  /**
   * Updates the project parameter value at the specified index with the provided event data.
   *
   * @param projectParameter - The project parameter to update.
   * @param index - The index of the project parameter in the list.
   * @param event - The event data containing the updated value.
   */
  private pushUpdatedProjectParameterValue(projectParameter: Param, index: number, event: any): void {
    if (index >= 0) {
      this.projectParameterList.splice(index, 1, {
        name: event.value.name,
        value: '',
        type: event.value.type,
        category: event.value.category,
        group: event.value.group,
        groupParameterUnder: event.value.groupParameterUnder,
        isInstance: event.value.isInstance,
        isShared: event.value.isShared,
        lstSizes: event.value.lstSizes,
        isPushOption: this.item.itemType === GlobalConstants.ELECTRICAL_TYPE_ITEMS,
      });
      if (projectParameter.name == '')
        this.projectParameterList[index].value = this.isPushValueChecked(this.projectParameterList[index]) ? '-' : '';
    }
  }

  /**
   * Checks if the given project parameter is included in the push parameters of the item.
   * @param projectParameter - The project parameter to check.
   * @returns True if the project parameter is included in the push parameters, false otherwise.
   */
  public isPushValueChecked(projectParameter: Param): boolean {
    const result = this.item.pushParameters?.split(',').filter((x) => x == projectParameter.name);
    if (this.item.pushParameters != '' && result != undefined && result.length > 0) {
      return true;
    } else {
      return false;
    }
  }

  /**
   * Handles the change event when the value of a push parameter checkbox is modified.
   * @param event - The change event object.
   * @param projectParameter - The project parameter object.
   */
  public onPushValueChanged(event: any, projectParameter: Param): void {
    const itemIndex = this.projectParameterList.findIndex((x) => x.name === projectParameter.name);
    if (event.detail) {
      this.projectParameterList[itemIndex].value = '';
    }
  }

  /**
   * Deletes a project parameter from the project parameter list.
   * @param projectParameter - The project parameter to be deleted.
   */
  public deleteProjectParameter(projectParameter: Param): void {
    this.projectParameterList = this.projectParameterList.filter((x) => x !== projectParameter);
  }

  /**
   * Modifies the project parameter sizes data.
   *
   * @param projectParameter - The parameter data to be modified.
   */
  public modifyProjectParameterSizesData(projectParameter: Param): void {
    // Create a new popup dialog configuration
    if (projectParameter.name === '') {
      this.facade.changeDialogDimensions(590);
      this.warningMessage = GlobalConstants.MODIFY_PROJECT_PARAMS_ERROR;
    } else {
      let sysquePopupConfig = new SysquePopupConfig();
      this.selectedParameter = projectParameter.name;
      createDialog(sysquePopupConfig, GlobalConstants.ASSIGN_PROJECT_DIALOG);
      this.facade.updateLocalStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, projectParameter);
      this.facade.onModifyMenuItemClick(
        this.getDialogRoute(GlobalConstants.ASSIGN_PROJECT_DIALOG),
        sysquePopupConfig.width,
        sysquePopupConfig.height
      );
    }
  }

  /**
   * Get the route for the dialog
   * @param route - The route to be checked
   * @returns - The route for the dialog
   */
  private getDialogRoute(route: string): string {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter((v) => v === route).length > 0) {
      const routingKey = keys.find((key) => dialogMap.get(key) === route);
      return `dialog/${routingKey}`;
    }
  }

  saveData(): void {
    if (this.projectParameterList.filter((item) => item.name == '').length != 0) {
      this.warningMessage = GlobalConstants.INPUT_PARAMETER_NAME_ERROR;
      this.alertType = AlertType.Warning;
      this.facade.changeDialogDimensions(650);
      return;
    }
    if (this.getDuplicates(this.projectParameterList).length > 0) {
      this.warningMessage = GlobalConstants.DUPLICATE_PARAMETER_ERRORS;
      this.alertType = AlertType.Warning;
      this.facade.changeDialogDimensions(650);
      return;
    }
    if (this.projectParameterList.filter((item) => item.value == '').length != 0) {
      this.warningMessage = GlobalConstants.INPUT_PARAMETER_VALUE_ERROR;
      this.alertType = AlertType.Warning;
      this.facade.changeDialogDimensions(650);
      return;
    }

    this.saveParametersData();
  }
  
  onParameterValueChange(e: Event, index: number) {
    this.projectParameterList[index].value = e.target['value'];
  }

  saveParametersData(): void {
    this.item = this.facade.getFamilyInformationResponse();

    if (this.item.parameters instanceof Array) {
      this.item.parameters.forEach((element: Param) => {
        const parameter = this.projectParameterList.find((x) => x.name === element.name);
        if (parameter) {
          element = parameter;
        } else {
          if (Array.isArray(this.item.parameters)) {
            this.item.parameters.push(element);
          }
        }
      });
    }
    this.facade.updateLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, this.item);
    this.facade.closeWindow();
  }

  /**
   * Handles the click event when the dismiss button is clicked.
   */
  public onDismissClick(): void {
    this.facade.changeDialogDimensions(590);
    this.warningMessage = '';
  }

  private getDuplicates = (array: Param[]) => {
    return array.filter((value, index, self) => {
      return self.map((item) => item.name).indexOf(value.name) !== index;
    });
  };
}
