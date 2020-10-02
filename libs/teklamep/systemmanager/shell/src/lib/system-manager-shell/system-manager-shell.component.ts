/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DataManagerService } from '../data-manager/data-manager.service';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';
import { SystemManagerReceiveController } from './system-manager-receive.controller';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import { SortingCriteria } from '@hcworkspace/teklamep/shared/single-option-list';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  private readonly unselectIndex = -1;
  private readonly uniqueNameStartingIndex = 2;

  itemToDelete: string;
  isDeleteWarningVisible = false;
  isCancelWarningVisible = false;
  disciplineList: Array<ListProperty>;
  preselectedDiscipline: string;
  systemTypeList: Array<ListProperty>;
  systemNameCodeList: Array<ListProperty>;
  selectedDisciplineIndex = this.unselectIndex;
  selectedSystemTypeIndex = this.unselectIndex;
  selectedSystemNameCodeIndex = this.unselectIndex;
  systemNameCodeListDisabled = false;
  newButtonDisabled = true;
  deleteButtonDisabled = true;
  deleteButtonOnEditDisabled = false; //Used in communication with user-defined-sys-props component
  userInputTitleText = 'systemNameCode';
  userInputSystemName: string;
  userInputSystemCode: string;
  userInputFieldsDisabled = true;
  userInputButtonsDisabled = true;
  userInputButtonsVisible = false;
  userInputBorderEnabled = true;
  showLoadingScreenOnDisciplineList = false;
  sortListsProperty = 'name';
  sortListsCriteria = SortingCriteria.Ascending;

  constructor(
    private readonly dataManager: DataManagerService,
    private readonly controller: SystemManagerRequestController,
    private cdr: ChangeDetectorRef,
    receiveMessageService: ReceiveMessageHandler
  ) {
    const recieveController = new SystemManagerReceiveController();
    receiveMessageService.registerController(recieveController);
  }

  ngOnInit() {
    this.populateLists();

    if (this.disciplineList) {
      this.preselectedDiscipline = this.getSelectedDiscipline();
      if (this.preselectedDiscipline) {
        this.preselectDiscipline(this.preselectedDiscipline);
      }
    }

    this.cdr.detectChanges();
  }

  /**
   * Function called on selecting/deselecting a discipline
   * @param index
   * @returns
   */
  onSelectDiscipline(index: number) {
    this.selectedDisciplineIndex = index;
    if (index === this.unselectIndex) {
      this.systemTypeList = [];
      this.onSelectSystemType(this.unselectIndex);
      return;
    }
    this.setUserInputs(undefined, undefined);
    this.disableDeleteButtonAndNameCodeList(true, false);
    this.newButtonDisabled = true;
    this.userInputTitleText = 'systemNameCode';
    this.systemTypeList = this.dataManager.filterSystemTypes(this.disciplineList[index].key);
    this.selectedSystemTypeIndex = this.unselectIndex;
    this.systemNameCodeList = [];
  }

  /**
   * Function called on selecting/deselecting a system type
   * @param index
   * @returns
   */
  onSelectSystemType(index: number) {
    this.selectedSystemTypeIndex = index;
    this.setUserInputs(undefined, undefined);
    this.disableDeleteButtonAndNameCodeList(true, false);
    this.resetInputsTitleAndNameCodeIndex('systemNameCode');
    if (index === this.unselectIndex) {
      this.systemNameCodeList = [];
      this.selectedSystemNameCodeIndex = index;
      this.newButtonDisabled = true;
      return;
    }
    this.newButtonDisabled = false;
    this.systemNameCodeList = this.dataManager.filterSystemNameCodes(this.systemTypeList[index].key);
    this.deleteButtonOnEditDisabled = this.systemNameCodeList.length === 1;
  }

  /**
   * Function called on selecting/deselecting a system nameCode
   * @param index
   */
  onSelectSystemNameCode(index: number) {
    this.selectedSystemNameCodeIndex = index;
    if (index === this.unselectIndex) {
      this.userInputTitleText = 'systemNameCode';
      this.deleteButtonDisabled = true;
      this.setUserInputs(undefined, undefined);
      return;
    }
    this.setUserInputs(this.systemNameCodeList[index].name, this.systemNameCodeList[index].code, false, true, true);
    this.setDisabledStateOnDeleteButtons(false, this.systemNameCodeList.length === 1);
    this.userInputTitleText = 'editSystemNameCode';
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  deleteWarningConfirmation(confirmation: boolean) {
    this.isDeleteWarningVisible = false;
    if (confirmation) {
      this.dataManager.deleteSystemProperty(
        this.systemNameCodeList[this.selectedSystemNameCodeIndex],
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );
      this.onSelectSystemNameCode(this.unselectIndex);
      this.deleteButtonOnEditDisabled = this.systemNameCodeList.length === 1;
    }
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  cancelWarningConfirmation(confirmation: boolean) {
    this.isCancelWarningVisible = false;
    if (confirmation) {
      this.setUserInputs(undefined, undefined);
      this.setDisabledStateOnDeleteButtons(true, false);
      this.newButtonDisabled = false;
      this.systemNameCodeListDisabled = false;
      this.resetInputsTitleAndNameCodeIndex('systemNameCode');
    }
  }

  /**
   * Method called when New button is pressed.
   */
  newButtonClicked() {
    this.setUserInputs('', '', false, true, false);
    this.disableDeleteButtonAndNameCodeList();
    this.newButtonDisabled = true;
    this.resetInputsTitleAndNameCodeIndex('newSystemNameCode');
  }

  /**
   * Method called when Delete button is pressed.
   */
  deleteButtonClicked() {
    this.itemToDelete = this.systemNameCodeList[this.selectedSystemNameCodeIndex].name;
    this.isDeleteWarningVisible = true;
  }

  /**
   * Method called when the Save button is clicked.
   * Handles both new and edit events.
   * @param listProperty
   */
  saveUserChanges(listProperty: ListProperty) {
    if (listProperty === undefined) {
      return;
    }
    this.setUniqueSystemName(listProperty);
    this.setDisabledStateOnDeleteButtons(false, false);
    this.newButtonDisabled = false;
    if (this.selectedSystemNameCodeIndex === this.unselectIndex) {
      //New mode
      this.setUserInputs(undefined, undefined);
      this.systemNameCodeListDisabled = false;
      this.dataManager.createSystemProperty(
        listProperty,
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );
      this.onSelectSystemNameCode(this.systemNameCodeList.length - 1);
    } else {
      //Edit mode
      const oldListProperty = this.systemNameCodeList[this.selectedSystemNameCodeIndex];
      this.dataManager.updateSystemProperty(
        oldListProperty,
        listProperty,
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );
      this.deleteButtonOnEditDisabled = this.systemNameCodeList.length === 1;
    }
  }

  /**
   * Method called when the cancel button is pressed
   * @param areChanges Specifies if there are any changes to the input fields
   */
  cancelUserChanges(areChanges: boolean) {
    if (areChanges) {
      this.isCancelWarningVisible = true;
    } else {
      this.setUserInputs(undefined, undefined);
      this.setDisabledStateOnDeleteButtons(true, true);
      this.newButtonDisabled = false;
      this.resetInputsTitleAndNameCodeIndex('systemNameCode');
      this.systemNameCodeListDisabled = false;
    }
  }

  /**
   * Splits a given string into a name and index pair (ex: "String 3" => ["String", 3])
   * @param str String to be split into name and index
   * @param separator Separator to be considered when splitting the string (default = " ")
   * @returns A tuple of string and number, representing the name and the index of the given string (index = -1 if inexistent)
   */
  private getStringNameIndex(str: string, separator: string = ' '): [string, number] {
    const splitString = str.split(separator);
    const indexSlot = +splitString[splitString.length - 1];
    const invalidIndexSlot = isNaN(indexSlot);
    const indexLength = invalidIndexSlot ? 0 : indexSlot.toString().length;

    return invalidIndexSlot ? [str, -1] : [str.substring(0, str.length - indexLength - 1), indexSlot];
  }

  /**
   * Sorts the elements of a given array by a specific property and criteria
   * @param data The array that want to be sorted (in place)
   * @param byProperty The property that should be taken into consideration when sorting
   * @param criteria Sorting criteria (ex: ascending, descending)
   */
  private sortData(data: any[], byProperty: string, criteria: SortingCriteria) {
    const criteriaNumber = criteria === SortingCriteria.Ascending ? 1 : -1;
    data.sort(function(first: any, second: any): number {
      const result = String(first[byProperty]).toLowerCase() < String(second[byProperty]).toLowerCase() ? -1 : 1;
      return result * criteriaNumber;
    });
  }

  /**
   * Ensures that the system name of the list property that will be added or modified is unique
   * @param listProperty The list property that will be added or modified
   */
  private setUniqueSystemName(listProperty: ListProperty) {
    if (!this.systemNameCodeList) return;

    // ensure that systemNameCodeListAux is sorted in ascending order
    const systemNameCodeListAux = this.systemNameCodeList;
    if (this.sortListsCriteria !== SortingCriteria.Ascending) {
      this.sortData(systemNameCodeListAux, 'name', SortingCriteria.Ascending);
    }

    // verify if value already exists, if not leave it unchanged
    const alreadyPresent = systemNameCodeListAux.find(systemNameCode => {
      return systemNameCode.name === listProperty.name;
    });
    if (!alreadyPresent) return;

    // else, start with targetIndex from -1 and find smallest available one
    const targetNameIndex = this.getStringNameIndex(listProperty.name);
    for (const systemNameCode of systemNameCodeListAux) {
      const currentNameIndex = this.getStringNameIndex(systemNameCode.name);

      const targetBiggerThanCurrent = targetNameIndex[0].toLowerCase() > currentNameIndex[0].toLowerCase();
      if (targetBiggerThanCurrent) {
        continue;
      } else if (targetNameIndex[0] === currentNameIndex[0]) {
        if (targetNameIndex[1] === currentNameIndex[1]) {
          targetNameIndex[1] = targetNameIndex[1] === -1 ? this.uniqueNameStartingIndex : targetNameIndex[1] + 1;
        } else if (currentNameIndex[1] < this.uniqueNameStartingIndex) {
          continue;
        } else {
          break;
        }
      } else if (!targetBiggerThanCurrent) {
        break;
      }
    }

    listProperty.name =
      targetNameIndex[1] === -1 ? targetNameIndex[0] : `${targetNameIndex[0]} ${targetNameIndex[1].toString()}`;
  }

  /**
   * Populates disciplines and system types lists
   */
  private populateLists() {
    this.disciplineList = this.dataManager.getData();
    this.showLoadingScreenOnDisciplineList = !this.disciplineList || this.disciplineList.length === 0 ? true : false;
  }

  /**
   * Gets selected discipline
   */
  private getSelectedDiscipline() {
    return this.dataManager.getSelectedDiscipline();
  }

  /**
   * Preselects discipline
   * @param preselectedDiscipline
   */
  private preselectDiscipline(preselectedDiscipline: string) {
    const preslectedDisciplineIndex = this.disciplineList.findIndex(
      discipline => discipline.name === preselectedDiscipline
    );
    if (preslectedDisciplineIndex !== -1) {
      this.onSelectDiscipline(preslectedDisciplineIndex);
    }
  }

  /**
   * Sets the user input fields content, the disabled status and user input buttons visibility
   * @param systemName String shown in the system name input field
   * @param systemCode String shown in the system code input field
   * @param [fieldsDisabled] Specifies if the fields should be disabled. Default true
   * @param [buttonsVisible] Specifies if the user input buttons should be visible. Default false
   */
  private setUserInputs(
    systemName: string,
    systemCode: string,
    fieldsDisabled = true,
    buttonsVisible = false,
    enableBorder = true
  ) {
    this.userInputSystemName = systemName;
    this.userInputSystemCode = systemCode;
    this.userInputFieldsDisabled = fieldsDisabled;
    this.userInputButtonsVisible = buttonsVisible;
    this.userInputBorderEnabled = enableBorder;
  }

  /**
   * Sets the delete buttons disabled status
   * @param deleteDisabled Specifies if the Delete button should be disabled
   * @param deleteOnEditModeDisabled Specifies if the Delete button should be disabled on edit mode
   */
  private setDisabledStateOnDeleteButtons(deleteDisabled: boolean, deleteOnEditModeDisabled: boolean) {
    this.deleteButtonDisabled = deleteDisabled;
    this.deleteButtonOnEditDisabled = deleteOnEditModeDisabled;
  }

  /**
   * Disables delete button and the system nameCode list
   * @param [disableDelete] Specifies if the Delete button should be disabled. Default true.
   * @param [disableList] Specifies if the system nameCode list should be disabled. Default true.
   */
  private disableDeleteButtonAndNameCodeList(disableDelete = true, disableList = true) {
    this.deleteButtonDisabled = disableDelete;
    this.systemNameCodeListDisabled = disableList;
  }

  /**
   * Resets the selected nameCode index to the default unselected index and sets the title of the user input form.
   * @param title The title text
   */
  private resetInputsTitleAndNameCodeIndex(title: string) {
    this.userInputTitleText = title;
    this.selectedSystemNameCodeIndex = this.unselectIndex;
  }
}
