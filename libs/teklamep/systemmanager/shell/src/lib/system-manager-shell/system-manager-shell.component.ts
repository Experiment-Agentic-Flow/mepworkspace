/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ɵɵcontainerRefreshEnd } from '@angular/core';
import { DataManagerService } from '../data-manager/data-manager.service';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  isWarningVisible = false;
  itemToDelete: string;
  disciplineList: Array<ListProperty>;
  systemTypeList: Array<ListProperty>;
  systemNameCodeList: Array<ListProperty>;
  selectedDisciplineIndex = -1;
  selectedSystemTypeIndex = -1;
  selectedSystemNameCodeIndex = -1;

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
    this.systemTypeList = this.dataManager.systemTypes;
  }

  /**
   * Function called on selecting/deselecting a discipline
   * @param index
   * @returns
   */
  onSelectDiscipline(index: number) {
    this.selectedDisciplineIndex = index;
    if (index === -1) {
      this.systemTypeList = this.dataManager.systemTypes;
      this.onSelectSystemType(-1);
      return;
    }
    this.systemTypeList = this.dataManager.filterSystemTypes(this.disciplineList[index].key);
    this.selectedSystemTypeIndex = -1;
    this.systemNameCodeList = [];
  }

  /**
   * Function called on selecting/deselecting a system type
   * @param index
   * @returns
   */
  onSelectSystemType(index: number) {
    this.selectedSystemTypeIndex = index;
    if (index === -1) {
      this.systemNameCodeList = [];
      this.onSelectSystemNameCode(-1);
      return;
    }
    this.selectedSystemNameCodeIndex = -1;
    this.systemNameCodeList = this.dataManager.filterSystemNameCodes(this.systemTypeList[index].key);
    this.preselectDiscipline(this.systemTypeList[index].key);
  }

  /**
   * Function called on selecting/deselecting a system nameCode
   * @param index
   */
  onSelectSystemNameCode(index: number) {
    this.selectedSystemNameCodeIndex = index;
  }

  /**
   * Preselects discipline if the user directly selects a system type
   * @param systemTypeKey
   */
  private preselectDiscipline(systemTypeKey: string) {
    const preselectDisciplineKey = this.dataManager.getDisciplineKeyOfSystemType(systemTypeKey);
    if (
      this.selectedDisciplineIndex === -1 ||
      preselectDisciplineKey !== this.disciplineList[this.selectedDisciplineIndex].key
    ) {
      const disciplineIndex = this.disciplineList.findIndex(element => element.key === preselectDisciplineKey);
      this.systemTypeList = this.dataManager.filterSystemTypes(this.disciplineList[disciplineIndex].key);
      this.selectedDisciplineIndex = disciplineIndex;
      this.selectedSystemTypeIndex = this.systemTypeList.findIndex(element => element.key === systemTypeKey);
    }
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  deleteWarningConfirmation(confirmation: boolean) {
    this.isWarningVisible = false;
  }
}
