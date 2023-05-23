/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, HostListener, Inject, OnInit } from '@angular/core';
import { DataManagerService } from '../services/data-manager.service';
import { SystemManagerItem } from '@hcworkspace/teklamep/systemmanager/util';
import { SortingCriteria } from '@hcworkspace/teklamep/shared/single-option-list';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { AptrinsicService, GainsightHelper, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import {
  DataTransformationType,
  RequestController,
  SystemManagerConfig,
  UserConfig,
} from '@hcworkspace/teklamep/shared/utils/user-config';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SystemManagerReceiveController } from '../system-manager-receive-controller';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss'],
})
export class SystemManagerShellComponent implements OnInit {
  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    if (!this.isWindowClosed) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.closeByXButton, {});
    }
  }

  private readonly unselectIndex = -1;
  private readonly startIndex = 2;
  readonly emptyItemPlaceholder = '-';
  readonly boundMethodDataSharingConsent = 'setDataSharingConsent';
  readonly boundMethodSetContent = 'setContent';

  boundObjectName: string;
  boundMethodCloseButton = 'closeWindow';
  itemToDelete: string;
  isDeleteWarningVisible = false;
  isCancelWarningVisible = false;
  disciplineList: Array<SystemManagerItem>;
  preselectedDiscipline: string;
  systemTypeList: Array<SystemManagerItem>;
  systemNameAndCodeList: Array<SystemManagerItem>;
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
  isWindowClosed = false;
  consent = undefined;
  private gainisghtKey: string;

  constructor(
    private readonly dataManager: DataManagerService,
    private readonly cdr: ChangeDetectorRef,
    private readonly aptrinsicService: AptrinsicService,
    private readonly gainsightHelper: GainsightHelper,
    private readonly receiveMessageService: ReceiveMessageHandler,
    private readonly requestController: RequestController,
    @Inject('gainsightKey') gainsightKey: string
  ) {
    this.gainisghtKey = gainsightKey;
    this.receiveMessageService.registerController(
      new SystemManagerReceiveController(() => {
        this.populateLists();
        if (this.disciplineList) {
          this.preselectedDiscipline = this.getSelectedDiscipline();
          if (this.preselectedDiscipline) {
            this.preselectDiscipline(this.preselectedDiscipline);
          }
        }
        this.cdr.detectChanges();
      })
    );
  }

  ngOnInit() {
    const url = new URL(window.location.href);
    UserConfig.setCommunicationConfig<SystemManagerConfig>(url, {
      accessToken: DataTransformationType.Default,
      consent: DataTransformationType.Default,
      featureFlags: DataTransformationType.JsonParse,
      content: DataTransformationType.Default,
      preselectedDiscipline: DataTransformationType.Default,
    });
    if (!UserConfig.BasePortalConfig?.accessToken) {
      this.boundObjectName = UserConfig.setBoundObject(url);
    }

    this.populateLists();
    UserConfig.AccessToken = this.dataManager.getAccessToken();
    UserConfig.Consent = this.dataManager.getConsent();
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openSystemManager, {});
    if (this.disciplineList) {
      this.preselectedDiscipline = this.getSelectedDiscipline();
      if (this.preselectedDiscipline) {
        this.preselectDiscipline(this.preselectedDiscipline);
      }
    }

    this.setupDataSharing();
    this.cdr.detectChanges();
  }

  /**
   * Show the modal for collecting data and store the consent
   */
  private setupDataSharing() {
    this.gainsightHelper.consent.subscribe((userConsent) => (this.consent = userConsent));
    this.gainsightHelper.setupDataSharing(
      this.gainisghtKey,
      IdentifyService.defaultSMAccount,
      UserConfig.BasePortalConfig?.consent ?? UserConfig.Consent,
      this.boundObjectName
    );
  }

  /**
   * Function called on selecting/deselecting a discipline
   * @param index
   * @returns
   */
  onSelectDiscipline(index: number, isPreselected: boolean = false) {
    this.selectedDisciplineIndex = index;
    if (index === this.unselectIndex) {
      this.systemTypeList = [];
      this.onSelectSystemType(this.unselectIndex);
      return;
    } else if (!isPreselected) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectDiscipline(this.disciplineList[index].name), {});
    }
    this.setUserInputs(undefined, undefined);
    this.disableDeleteButtonAndNameCodeList(true, false);
    this.newButtonDisabled = true;
    this.userInputTitleText = 'systemNameCode';
    this.systemTypeList = this.dataManager.filterSystemTypes(this.disciplineList[index].key);
    this.selectedSystemTypeIndex = this.unselectIndex;
    this.systemNameAndCodeList = [];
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
      this.systemNameAndCodeList = [];
      this.selectedSystemNameCodeIndex = index;
      this.newButtonDisabled = true;
      return;
    } else {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectSystemType(this.systemTypeList[index].name), {});
    }
    this.newButtonDisabled = false;
    this.systemNameAndCodeList = this.dataManager.filterSystemNameCodes(this.systemTypeList[index].key);
    this.deleteButtonOnEditDisabled = this.systemNameAndCodeList.length === 1;
    this.cdr.detectChanges();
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
    } else {
      this.aptrinsicService.aptrinsicTrack(
        AptrinsicConstants.selectSystemNameAndCode(this.systemNameAndCodeList[index].name),
        {}
      );
    }
    this.setUserInputs(
      this.systemNameAndCodeList[index].name,
      this.systemNameAndCodeList[index].code,
      false,
      true,
      true
    );
    this.setDisabledStateOnDeleteButtons(false, this.systemNameAndCodeList.length === 1);
    this.userInputTitleText = 'editSystemNameCode';
    this.cdr.detectChanges();
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  deleteWarningConfirmation(confirmation: boolean) {
    this.isDeleteWarningVisible = false;
    if (confirmation) {
      this.aptrinsicService.aptrinsicTrack(
        AptrinsicConstants.deleteSystemCodeAndName(this.systemNameAndCodeList[this.selectedSystemNameCodeIndex].name),
        {}
      );
      this.dataManager.deleteSystemProperty(
        this.systemNameAndCodeList[this.selectedSystemNameCodeIndex],
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameAndCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );
      this.onSelectSystemNameCode(this.unselectIndex);
      this.deleteButtonOnEditDisabled = this.systemNameAndCodeList.length === 1;
      var properties = this.dataManager.getJSONDataAsString();
      if (properties && window[this.boundObjectName]) {
        window[this.boundObjectName][this.boundMethodSetContent](properties);
      }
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
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.newButton, {});
    this.setUserInputs('', '', false, true, false);
    this.disableDeleteButtonAndNameCodeList();
    this.newButtonDisabled = true;
    this.resetInputsTitleAndNameCodeIndex('newSystemNameCode');
  }

  /**
   * Method called when Delete button is pressed.
   */
  deleteButtonClicked() {
    this.itemToDelete = this.systemNameAndCodeList[this.selectedSystemNameCodeIndex].name;
    this.isDeleteWarningVisible = true;
  }

  /**
   * Method called when the Save button is clicked.
   * Handles both new and edit events.
   * @param listProperty
   */
  saveUserChanges(listProperty: SystemManagerItem) {
    if (listProperty === undefined) {
      return;
    }
    this.setDisabledStateOnDeleteButtons(false, false);
    this.newButtonDisabled = false;
    if (this.selectedSystemNameCodeIndex === this.unselectIndex) {
      //New mode
      this.setUniqueSystemName(listProperty);
      this.setUserInputs(undefined, undefined);
      this.systemNameCodeListDisabled = false;
      this.dataManager.createSystemProperty(
        listProperty,
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameAndCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );
      this.aptrinsicService.aptrinsicTrack(
        AptrinsicConstants.addSystemCodeAndName(this.systemNameAndCodeList[this.systemNameAndCodeList.length - 1].name),
        {}
      );
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.saveButton, {});
    } else {
      //Edit mode
      const oldListProperty = this.systemNameAndCodeList[this.selectedSystemNameCodeIndex];
      this.dataManager.updateSystemProperty(
        oldListProperty,
        listProperty,
        this.systemTypeList[this.selectedSystemTypeIndex].key,
        this.disciplineList[this.selectedDisciplineIndex].key
      );
      this.systemNameAndCodeList = this.dataManager.filterSystemNameCodes(
        this.systemTypeList[this.selectedSystemTypeIndex].key
      );

      this.aptrinsicService.aptrinsicTrack(
        AptrinsicConstants.editSystemNameAndCode(
          oldListProperty.name,
          oldListProperty.code,
          this.systemNameAndCodeList[this.selectedSystemNameCodeIndex].name,
          this.systemNameAndCodeList[this.selectedSystemNameCodeIndex].code
        ),
        {}
      );
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.saveButton, {});

      this.deleteButtonOnEditDisabled = this.systemNameAndCodeList.length === 1;
    }

    var properties = this.dataManager.getJSONDataAsString();
    if (properties && window[this.boundObjectName]) {
      window[this.boundObjectName][this.boundMethodSetContent](properties);
    }
  }

  /**
   * Method called when the cancel button is pressed
   * @param areChanges Specifies if there are any changes to the input fields
   */
  cancelUserChanges(areChanges: boolean) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.cancelButton, {});
    if (areChanges) {
      this.isCancelWarningVisible = true;
    }
  }

  /**
   * Closes window
   */
  closeWindow() {
    this.requestController.place(this.dataManager.getJSONDataAsString());
    this.requestController.closeWindow();
    this.isWindowClosed = true;
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.closeButton, {});
    window[this.boundObjectName][this.boundMethodCloseButton]();
  }

  /**
   * Ensures that the system name of the list property that will be added or modified is unique
   * @param listProperty The list property that will be added or modified
   */
  private setUniqueSystemName(listProperty: SystemManagerItem) {
    if (!this.systemNameAndCodeList) {
      return;
    }

    // verify if value already exists, if not leave it unchanged
    const exists = this.systemNameAndCodeList.find((systemNameCode) => {
      return systemNameCode.name === listProperty.name;
    });
    if (!exists) {
      return;
    }

    // else, ensure that the cloned systemNameCodeList is sorted in ascending order by name property
    const systemNameCodeListClone = this.systemNameAndCodeList.slice();
    const expectedSort = this.sortListsCriteria === SortingCriteria.Ascending && this.sortListsProperty === 'name';
    if (!expectedSort) {
      systemNameCodeListClone.sort(function (first: SystemManagerItem, second: SystemManagerItem): number {
        return first.name.toLowerCase() < second.name.toLowerCase() ? -1 : 1;
      });
    }

    // and, start with target index from set starting index finding smallest available one
    const target = this.getNameIndex(listProperty.name);
    this.findAvailableIndex(systemNameCodeListClone, target);

    listProperty.name = target.index === -1 ? target.name : `${target.name} ${target.index.toString()}`;
  }

  /**
   * Finds smallest available index, starting from this.uniqueNameStartingIndex
   * @param list List in which it should look out for the index
   * @param target Target name and index of the listProperty that will be added or modified
   */
  private findAvailableIndex(list: SystemManagerItem[], target: { [key: string]: any }) {
    target.index = -1;
    const targetName = target.name.toLowerCase();
    for (const systemNameAndCode of list) {
      const current = this.getNameIndex(systemNameAndCode.name);

      if (targetName > current.name.toLowerCase()) {
        continue;
      } else if (target.name === current.name) {
        if (target.index === current.index) {
          target.index = target.index === -1 ? this.startIndex : Number(target.index) + 1;
        } else if (current.index < this.startIndex) {
          continue;
        } else {
          break;
        }
      } else {
        break;
      }
    }
  }

  /**
   * Splits a given string into a name and index pair (ex: "String 3" => ["String", 3])
   * @param name String to be split into name and index
   * @param separator Separator to be considered when splitting the string (default = " ")
   * @returns A tuple of string and number, representing the name and the index of the given string (index = -1 if inexistent)
   */
  private getNameIndex(name: string, separator = ' '): { [key: string]: any } {
    const splitString = name.split(separator);
    const indexSlot = +splitString[splitString.length - 1];

    if (isNaN(indexSlot)) {
      return { name, index: -1 }; // no index
    }

    const indexLength = indexSlot.toString().length;
    return { name: name.substring(0, name.length - indexLength - 1), index: indexSlot };
  }

  /**
   * Populates disciplines and system types lists
   */
  private populateLists() {
    const disciplines = this.dataManager.getData();
    if (this.disciplineList?.length && disciplines?.length) {
      if (!this.disciplineList.every((currentItem) => disciplines.find((item) => item.name === currentItem.name))) {
        this.disciplineList = disciplines;
      }
    } else {
      this.disciplineList = disciplines;
    }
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
      (discipline) => discipline.name === preselectedDiscipline
    );
    if (preslectedDisciplineIndex !== -1) {
      this.onSelectDiscipline(preslectedDisciplineIndex, true);
    } else {
      this.onSelectDiscipline(0, true);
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
