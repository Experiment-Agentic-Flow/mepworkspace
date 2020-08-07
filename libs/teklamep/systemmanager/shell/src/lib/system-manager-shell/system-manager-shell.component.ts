/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DataManagerService } from '../data-manager/data-manager.service';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  private readonly unselectIndex = -1;

  isDeleteWarningVisible = false;
  isCancelWarningVisible = false;
  itemToDelete: string;
  disciplineList: Array<ListProperty>;
  systemTypeList: Array<ListProperty>;
  systemNameCodeList: Array<ListProperty>;
  selectedDisciplineIndex = this.unselectIndex;
  selectedSystemTypeIndex = this.unselectIndex;
  selectedSystemNameCodeIndex = this.unselectIndex;
  newButtonDisabled = true;
  deleteButtonDisabled = true;
  deleteButtonOnEditDisabled = false;
  userInputButtonsVisible = false;
  userInputFieldsDisabled = true;
  userInputTitleText = 'systemNameCode';
  userInputSystemName: string;
  userInputSystemCode: string;
  userInputButtonsDisabled = true;
  systemNameCodeListDisabled = false;

  constructor(private dataManager: DataManagerService) {}

  ngOnInit() {
    this.populateLists();
  }

  /**
   * Populates disciplines and system types lists
   */
  private populateLists() {
    this.dataManager.getData();
    this.disciplineList = this.dataManager.disciplines;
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
    this.setUserInputs(this.systemNameCodeList[index].name, this.systemNameCodeList[index].code, false, true);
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
      this.systemNameCodeListDisabled = false;
      this.resetInputsTitleAndNameCodeIndex('systemNameCode');
    }
  }

  newButtonClicked() {
    this.setUserInputs('', '', false, true);
    this.disableDeleteButtonAndNameCodeList();
    this.resetInputsTitleAndNameCodeIndex('newSystemNameCode');
  }

  deleteButtonClicked() {
    this.itemToDelete = this.systemNameCodeList[this.selectedSystemNameCodeIndex].name;
    this.isDeleteWarningVisible = true;
  }

  saveUserChanges(listProperty: ListProperty) {
    if (listProperty === undefined) {
      return;
    }
    this.setDisabledStateOnDeleteButtons(false, false);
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

  cancelUserChanges(areChanges: boolean) {
    if (areChanges) {
      this.isCancelWarningVisible = true;
    } else {
      this.setUserInputs(undefined, undefined);
      this.setDisabledStateOnDeleteButtons(true, true);
      this.resetInputsTitleAndNameCodeIndex('systemNameCode');
      this.systemNameCodeListDisabled = false;
    }
  }

  private setUserInputs(systemName: string, systemCode: string, fieldsDisabled = true, buttonsVisible = false) {
    this.userInputSystemName = systemName;
    this.userInputSystemCode = systemCode;
    this.userInputFieldsDisabled = fieldsDisabled;
    this.userInputButtonsVisible = buttonsVisible;
  }

  private setDisabledStateOnDeleteButtons(disabled: boolean, disabledOnEditMode: boolean) {
    this.deleteButtonDisabled = disabled;
    this.deleteButtonOnEditDisabled = disabledOnEditMode;
  }

  private disableDeleteButtonAndNameCodeList(disableDelete = true, disableList = true) {
    this.deleteButtonDisabled = disableDelete;
    this.systemNameCodeListDisabled = disableList;
  }

  private resetInputsTitleAndNameCodeIndex(title: string) {
    this.userInputTitleText = title;
    this.selectedSystemNameCodeIndex = this.unselectIndex;
  }
}
