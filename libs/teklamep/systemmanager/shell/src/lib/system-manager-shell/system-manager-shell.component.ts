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
    this.deleteButtonDisabled = true;
    this.userInputSystemName = undefined;
    this.userInputSystemCode = undefined;
    this.userInputFieldsDisabled = true;
    this.userInputButtonsVisible = false;
    this.systemNameCodeListDisabled = false;
    this.userInputTitleText = 'systemNameCode';
    if (index === this.unselectIndex) {
      this.systemTypeList = [];
      this.onSelectSystemType(this.unselectIndex);
      return;
    }
    this.userInputButtonsDisabled = true;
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
    this.deleteButtonDisabled = true;
    this.userInputSystemName = undefined;
    this.userInputSystemCode = undefined;
    this.userInputFieldsDisabled = true;
    this.userInputButtonsVisible = false;
    this.systemNameCodeListDisabled = false;
    this.userInputTitleText = 'systemNameCode';
    if (index === this.unselectIndex) {
      this.systemNameCodeList = [];
      this.onSelectSystemNameCode(this.unselectIndex);
      this.newButtonDisabled = true;
      return;
    }
    this.selectedSystemNameCodeIndex = this.unselectIndex;
    this.systemNameCodeList = this.dataManager.filterSystemNameCodes(this.systemTypeList[index].key);
    this.newButtonDisabled = false;
    //this.preselectDiscipline(this.systemTypeList[index].key);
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
      this.userInputSystemName = '';
      this.userInputSystemCode = '';
      this.userInputFieldsDisabled = true;
      this.userInputButtonsVisible = false;
      return;
    }
    this.userInputSystemName = this.systemNameCodeList[index].name;
    this.userInputSystemCode = this.systemNameCodeList[index].code;
    this.userInputFieldsDisabled = false;
    this.userInputTitleText = 'editSystemNameCode';
    this.deleteButtonDisabled = false;
    this.userInputButtonsVisible = true;
  }

  // /**
  //  * Preselects discipline if the user directly selects a system type
  //  * @param systemTypeKey
  //  */
  // private preselectDiscipline(systemTypeKey: string) {
  //   const preselectDisciplineKey = this.dataManager.getDisciplineKeyOfSystemType(systemTypeKey);
  //   if (
  //     this.selectedDisciplineIndex === this.unselectIndex ||
  //     preselectDisciplineKey !== this.disciplineList[this.selectedDisciplineIndex].key
  //   ) {
  //     const disciplineIndex = this.disciplineList.findIndex(element => element.key === preselectDisciplineKey);
  //     this.systemTypeList = this.dataManager.filterSystemTypes(this.disciplineList[disciplineIndex].key);
  //     this.selectedDisciplineIndex = disciplineIndex;
  //     this.selectedSystemTypeIndex = this.systemTypeList.findIndex(element => element.key === systemTypeKey);
  //   }
  // }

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
    }
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  cancelWarningConfirmation(confirmation: boolean) {
    this.isCancelWarningVisible = false;
    if (confirmation) {
      this.deleteButtonDisabled = true;
      this.deleteButtonOnEditDisabled = false;
      this.userInputSystemName = undefined;
      this.userInputSystemCode = undefined;
      this.userInputFieldsDisabled = true;
      this.userInputButtonsVisible = false;
      this.systemNameCodeListDisabled = false;
      this.userInputTitleText = 'systemNameCode';
      this.selectedSystemNameCodeIndex = this.unselectIndex;
    }
  }

  newButtonClicked() {
    this.userInputTitleText = 'newSystemNameCode';
    this.selectedSystemNameCodeIndex = this.unselectIndex;
    this.deleteButtonDisabled = true;
    this.userInputSystemName = '';
    this.userInputSystemCode = '';
    this.userInputFieldsDisabled = false;
    this.userInputButtonsVisible = true;
    this.systemNameCodeListDisabled = true;
  }

  deleteButtonClicked() {
    this.itemToDelete = this.systemNameCodeList[this.selectedSystemNameCodeIndex].name;
    this.isDeleteWarningVisible = true;
  }

  saveUserChanges(listProperty: ListProperty) {
    this.deleteButtonDisabled = false;
    this.deleteButtonOnEditDisabled = false;
    if (this.selectedSystemNameCodeIndex === this.unselectIndex) {
      //New
      this.userInputSystemName = '';
      this.userInputSystemCode = '';
      this.deleteButtonDisabled = true;
      this.userInputFieldsDisabled = false;
      this.systemNameCodeListDisabled = false;
      this.userInputButtonsVisible = false;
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
    }
  }

  cancelUserChanges(areChanges: boolean) {
    if (areChanges) {
      this.isCancelWarningVisible = true;
    } else {
      this.userInputSystemName = undefined;
      this.userInputSystemCode = undefined;
      this.userInputFieldsDisabled = true;
      this.userInputButtonsVisible = false;
      this.systemNameCodeListDisabled = false;
      this.userInputTitleText = 'systemNameCode';
      this.selectedSystemNameCodeIndex = this.unselectIndex;
    }
  }
}
