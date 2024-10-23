/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { ElectricalSettingsInfo } from '../../../models/electrical-settings-model';
import { Observable, Subject, Subscription, filter, take, takeUntil } from 'rxjs';
import { ElectricalSettingsShortcutInformation } from '../../../models/electrical-settings-menu-info';
import { ElectricalSettingsInformation } from '../../../models/electrical-settings-information';
import { ElectricalSettingsStatusChanges, ElectricalSettingsStatusResult } from '../../../models/electrical-settings-return';
import { ElectricalSettingsShortcuts } from '../../../models/electrical-settings-shortcuts';
import {
  ELECTRICAL_SETTINGS_FACADE_TOKEN,
  IElectricalSettingsFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/electrical-settings-facade-interface';
import { ElectricalSettingsReturnCodes } from '../../../models/electrical-settings-return-codes';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { GlobalConstants } from '../../../constants/global-constants';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { AlertStatus, IAlert } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

@Component({
  selector: 'sysque-electrical-settings',
  templateUrl: './electrical-settings.component.html',
  styleUrls: ['./electrical-settings.component.scss'],
})
export class ElectricalSettingsComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  public data: ElectricalSettingsInfo = {
    firstSlideName: '',
    secondSlideName: '',
    applyName: '',
    restoreName: '',
  };
  public componentTitle = '';
  private readonly closed$ = new Subject<void>();
  public isEnableTooltips: boolean;
  public isNominalSize: boolean;
  public isWorksharingAlerts: boolean;
  public isEditDeleteAddFitting: boolean;
  public imageDescriptionChanged: string;
  public alternateDescriptionChanged: string;
  public fittingRotation: string;
  public connectSize: string;
  public errorMessage: string | null = null;
  public activeTab: string = GlobalConstants.KeyboardShortcuts;
  public items: ElectricalSettingsShortcutInformation[];
  public optionsKeyOne: string[];
  public optionsKeyTwo: string[];
  public optionsKeyThree: string[];
  public selectedValueMap: ElectricalSettingsShortcutInformation[] = [];
  public invalidElements: { element: string; message: string }[] = [];
  public isApplyButtonDisabled: boolean = false;
  public isApplyButtonClicked: boolean = false;
  public isRevertButtonClicked: boolean = false;
  public dockedState = new SysqueElectricalState();
  public isAlertVisible = false;

  public electricalShortcutsOptions$: Observable<ElectricalSettingsShortcuts>;
  public electricalSettingInformation$: Observable<ElectricalSettingsInformation>;
  public electricalSettingInformationSub: Subscription;
  public electricalChangesApplied$: Observable<ElectricalSettingsStatusResult>;
  public electricalSettingChangesSub: Subscription;

  public placeholders = ['', GlobalConstants.ModifierPlaceholder, GlobalConstants.KeyOnePlaceholder, GlobalConstants.KeyTwoPlaceholder];

  public imageDescription = [
    GlobalConstants.None,
    GlobalConstants.ImageFamilyName,
    GlobalConstants.ImageInstanceDescription,
    GlobalConstants.ImageTypeDescription
  ];
  public alternateDescription = [GlobalConstants.None, GlobalConstants.Both, GlobalConstants.DescriptionInstance, GlobalConstants.DescriptionType];

  public tabs = [
    {
      id: GlobalConstants.KeyboardShortcuts,
      active: true,
      label: GlobalConstants.KeyboardShortcuts,
    },
    {
      id: GlobalConstants.Preferences,
      label: GlobalConstants.Preferences,
      active: false,
    },
  ];

  private alertHeight = 740;
  private nonAlertHeight = 650;

  public get alert(): IAlert {
    return {
      message: GlobalConstants.ChangesAppliedSuccessfully,
      type: AlertStatus.Success,
      isDismissable: true,
    };
  }

  constructor(
    @Inject(ELECTRICAL_SETTINGS_FACADE_TOKEN) private electricalSettingsFacade: IElectricalSettingsFacade,
    private cdr: ChangeDetectorRef,
    private acrylicSurfaceService: AcrylicSurfaceService
  ) {}

  public ngOnInit(): void {
    this.data.firstSlideName = GlobalConstants.KeyboardShortcuts;
    this.data.secondSlideName = GlobalConstants.Preferences;
    this.data.applyName = GlobalConstants.ApplyButton;
    this.data.restoreName = GlobalConstants.RestoreDefaultsButton;
    this.componentTitle = GlobalConstants.SysQueSettings;
    this.electricalSettingsFacade
      .getElectricalSystemsInformation()
      .pipe(
        filter((result) => Object.keys(result).length > 0),
        takeUntil(this.closed$)
      )
      .subscribe((response) => {
        let result = response.result;
        this.isEnableTooltips = result.tooltips;
        this.isWorksharingAlerts = result.worksharingNotification;
        this.isEditDeleteAddFitting = result.editDeleteAddFitting;
        this.fittingRotation = result.rotationAngle;
        this.connectSize = result.connectSize;
        this.imageDescriptionChanged = result.imageDescription;
        this.alternateDescriptionChanged = result.alternateDescription;
        this.isNominalSize = result.isNominalSize;
        this.items = result.menuInfo;
        this.initializeSelectedValues();
      });
    this.electricalSettingsFacade
      .getElectricalShortcutsModifiersInformation()
      .pipe(
        filter((result) => Object.keys(result).length > 0),
        takeUntil(this.closed$)
      )
      .subscribe((response) => {
        const result = response.result;
        this.optionsKeyOne = [GlobalConstants.NoValue, ...result.shortcutsKeyOne];
        this.optionsKeyTwo = [GlobalConstants.NoValue, ...result.shortcutsKeyTwo];
        this.optionsKeyThree = [GlobalConstants.NoValue, ...result.shortcutsKeyThree];
      });
  }

  public ngOnDestroy(): void {
    this.closed$.next();
    this.closed$.complete();
    if (this.electricalSettingInformationSub) {
      this.electricalSettingInformationSub.unsubscribe();
    }
    if (this.electricalSettingChangesSub) {
      this.electricalSettingChangesSub.unsubscribe();
    }
  }

  public setDefaultModifierShortcuts(item: ElectricalSettingsShortcutInformation): string {
    if (item.modifiers !== '') {
      item.defaultModifier = item.modifiers;
      return item.modifiers;
    }
    return '';
  }

  public setDefaultKeyOneShortcuts(item: ElectricalSettingsShortcutInformation): string {
    if (item.key1 !== '') {
      item.defaultKey1 = item.key1;
      return item.key1;
    }
    return '';
  }

  public setDefaultKeyTwoShortcuts(item: ElectricalSettingsShortcutInformation): string {
    if (item.key2 !== '') {
      item.defaultKey2 = item.key2;
      return item.key2;
    }
    return '';
  }

  public isElementInvalid(element: ElectricalSettingsShortcutInformation): boolean {
    return this.invalidElements.some((item) => item.element.toLowerCase() === element.optionMenu.toLowerCase());
  }

  public onEnableTooltipClick(): void {
    this.isEnableTooltips = !this.isEnableTooltips;
  }

  public onWorksharingClick(): void {
    this.isWorksharingAlerts = !this.isWorksharingAlerts;
  }

  public onEditDeleteAddFittingClick(): void {
    this.isEditDeleteAddFitting = !this.isEditDeleteAddFitting;
  }

  public onNominalSizeClick(): void {
    this.isNominalSize = !this.isNominalSize;
  }

  public onFittingRotationChange(event: Event): void {
    const parsedValue = parseFloat((event.target as HTMLInputElement).value).toString();
    if (parsedValue && parsedValue.split('.')[1]?.length <= 4) {
      this.fittingRotation = parsedValue;
    } else {
      this.fittingRotation = null;
    }
  }

  public onConnectSizeChange(event: Event): void {
    const parsedValue = parseFloat((event.target as HTMLInputElement).value).toString();
    if (parsedValue && parsedValue.split('.')[1]?.length <= 4) {
      this.connectSize = parsedValue;
    } else {
      this.connectSize = null;
    }
  }

  public onImageDescritpionChanged(event: { value: string }): void {
    this.imageDescriptionChanged = event.value;
  }

  public onAlternateDescritpionChanged(event: { value: string }): void {
    this.alternateDescriptionChanged = event.value;
  }

  public onValueChanged(key: string, item: ElectricalSettingsShortcutInformation, event: any): void {
    this.isApplyButtonClicked = false;
    this.isApplyButtonDisabled = false;
    if (this.placeholders.includes(event.value)) {
      return;
    }

    this.isRevertButtonClicked = false;

    const index = this.selectedValueMap.findIndex((element) => element.optionMenu === item.optionMenu);
    const finalIndex = index === -1 ? this.selectedValueMap.length : index;

    this.setInvalidElements(item, finalIndex);

    this.setSelectedValues(item, key, finalIndex, event.value);

    this.cdr.detectChanges();
  }

  public onTabChange(event: { detail: string }) {
    this.activeTab = event.detail;
  }

  public showErrorMessage(item: ElectricalSettingsShortcutInformation): void {
    this.invalidElements.forEach((element) => {
      if (element.element.toLowerCase() === item.optionMenu.toLowerCase()) {
        this.errorMessage = element.message;
      }
    });
  }

  /**
   * This method is used to handle the click event of the dismiss button from the alert message
   */
  public onDismissClick(): void {
    this.electricalSettingsFacade.onWindowResize(this.nonAlertHeight);
    this.isAlertVisible = false;
  }

  public onApplyClick(): void {
    this.isRevertButtonClicked = false;
    this.isApplyButtonClicked = true;
    this.invalidElements = [];
    let electricalSettingsChanges: ElectricalSettingsInformation = {
      menuInfo: [],
      tooltips: false,
      worksharingNotification: false,
      editDeleteAddFitting: false,
      isNominalSize: false,
      imageDescription: '',
      alternateDescription: '',
      rotationAngle: '',
      connectSize: '',
    };
    if (this.activeTab === GlobalConstants.KeyboardShortcuts) {
      this.saveKeyboardShortcuts(electricalSettingsChanges);
    } else {
      this.savePreferences(electricalSettingsChanges);
    }
    this.cdr.detectChanges();
  }

  public onRevertClick(): void {
    this.selectedValueMap = [];
    this.items.forEach((item) => {
      item.modifiers = '';
      item.key1 = '';
      item.key2 = '';
    });
    this.invalidElements = [];
    this.isRevertButtonClicked = true;
    this.isApplyButtonClicked = false;
    this.cdr.detectChanges();
  }

  public closeWindow(): void {
    this.electricalSettingsFacade.closeWindow();
    this.close.emit();
    this.acrylicSurfaceService.hide();
  }

  //#region Private metehods

  /**
   * Save keyboard shortcuts
   * @param electricalSettingsChanges - electrical settings changes
   */
  private saveKeyboardShortcuts(electricalSettingsChanges: ElectricalSettingsInformation): void {
    this.verifySelectedValues(electricalSettingsChanges);
    this.electricalChangesApplied$ = this.electricalSettingsFacade.getInvalidShortcuts(electricalSettingsChanges);
    this.electricalChangesApplied$.pipe(filter((result) => Object.keys(result).length > 0)).subscribe((response) => {
      let errorMessage: string;
      for (let item in response.result) {
        this.verifyReturnCode(response.result, item, errorMessage);
      }
    });
    this.isApplyButtonDisabled = true;
  }

  /**
   * Save preferences settings
   * @param electricalSettingsChanges - electrical settings changes
   */
  private savePreferences(electricalSettingsChanges: ElectricalSettingsInformation): void {
    electricalSettingsChanges.tooltips = this.isEnableTooltips;
    electricalSettingsChanges.alternateDescription = this.alternateDescriptionChanged;
    electricalSettingsChanges.connectSize = this.connectSize;
    electricalSettingsChanges.editDeleteAddFitting = this.isEditDeleteAddFitting;
    electricalSettingsChanges.imageDescription = this.imageDescriptionChanged;
    electricalSettingsChanges.rotationAngle = this.fittingRotation;
    electricalSettingsChanges.worksharingNotification = this.isWorksharingAlerts;
    electricalSettingsChanges.isNominalSize = this.isNominalSize;
    this.electricalSettingsFacade.applyPreferences(electricalSettingsChanges);

    this.updateStorage();
    
    //Show alert message
    this.electricalSettingsFacade.onWindowResize(this.alertHeight);
    this.isAlertVisible = true;
  }

  private updateStorage(): void {
    // Update local storage for tooltips
    localStorage.removeItem(GlobalConstants.IS_TOOLTIP_ON);
    this.electricalSettingsFacade.updateLocalStorage(GlobalConstants.IS_TOOLTIP_ON, this.isEnableTooltips.toString());

    //Update local storage for electrical settings save success
    localStorage.removeItem(GlobalConstants.ELECTRICAL_SETTINGS_SAVE_SUCCESS);
    this.electricalSettingsFacade.updateLocalStorage(GlobalConstants.ELECTRICAL_SETTINGS_SAVE_SUCCESS, 'true');
  }

  private verifyReturnCode(response: ElectricalSettingsStatusChanges[], item: string, errorMessage: string): void {
    switch (response[item].returnCodes) {
      case ElectricalSettingsReturnCodes.Success: {
        //Show alert message
        this.electricalSettingsFacade.onWindowResize(this.alertHeight);
        this.isAlertVisible = true;
        break;
      }
      case ElectricalSettingsReturnCodes.ModifierNotFound: {
        errorMessage = GlobalConstants.ModifierNotFound + response[item].settingName.toLowerCase();
        break;
      }
      case ElectricalSettingsReturnCodes.Key1NotFound: {
        errorMessage = GlobalConstants.Key1NotFound + response[item].settingName.toLowerCase();
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateModifiersKey1: {
        errorMessage = GlobalConstants.DuplicateModifiersKey1;
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateModifiersKey2: {
        errorMessage = GlobalConstants.DuplicateModifiersKey2;
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateKey1Key2: {
        errorMessage = GlobalConstants.DuplicateKey1Key2;
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationAlreadyAssigned: {
        errorMessage = GlobalConstants.KeyCombinationAlreadyAssigned;
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationAnotherApplication: {
        errorMessage =
          GlobalConstants.KeyCombinationAlreadyAssignedTo +
          response[item].applicationName.toLocaleLowerCase() +
          GlobalConstants.PleaseTryAnotherKeyCombination;
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationExistInRevit: {
        errorMessage = GlobalConstants.KeyCombinationExistInRevit;
        break;
      }
    }

    this.invalidElements.push({ element: response[item].settingName, message: errorMessage });
  }

  private verifySelectedValues(electricalSettingsChanges: ElectricalSettingsInformation): void {
    if (this.selectedValueMap) {
      for (let key in this.selectedValueMap) {
        electricalSettingsChanges.menuInfo.push(this.selectedValueMap[key]);
      }
    }
  }

  /**
   * Set invalid elements
   * @param item - item for which the invalid elements are to be set
   * @param index - index of the item
   */
  private setInvalidElements(item: ElectricalSettingsShortcutInformation, index: number): void {
    if (this.selectedValueMap[index] && this.invalidElements.some((element) => element.element === this.selectedValueMap[index].optionMenu)) {
      this.invalidElements = this.invalidElements.filter((element) => element.element !== item.optionMenu);
    }

    if (!this.selectedValueMap[index]) {
      this.selectedValueMap[index] = { optionMenu: item.optionMenu, modifiers: '', key1: '', key2: '' };
    }

    if (this.invalidElements.some((element) => element.element === this.selectedValueMap[index].optionMenu)) {
      this.invalidElements = this.invalidElements.filter((element) => element.element !== item.optionMenu);
    }
  }
  
  /**
   * Set selected values
   * @param item - item for which the selected values are to be set
   * @param key - key to identify the selected value
   * @param index - index of the item
   * @param value - value to be set
   */
  private setSelectedValues(item: ElectricalSettingsShortcutInformation, key: string, index: number, value: string): void {
    // Set selected values if key is 'Modifiers'
    if (key === GlobalConstants.Modifiers) {
      this.selectedValueMap[index].modifiers = item.modifiers = value !== GlobalConstants.NoValue ? value : '';
    } else if (item.defaultModifier && key !== GlobalConstants.Modifiers) {
      this.selectedValueMap[index].modifiers = item.defaultModifier;
    }

    // Set selected values if key is 'Key1'
    if (key === GlobalConstants.KeyOne) {
      this.selectedValueMap[index].key1 = item.key1 = value !== GlobalConstants.NoValue ? value : '';
    } else if (item.defaultKey1 && key !== GlobalConstants.KeyOne) {
      this.selectedValueMap[index].key1 = item.defaultKey1;
    }

    // Set selected values if key is 'Key2'
    if (key === GlobalConstants.KeyTwo) {
      this.selectedValueMap[index].key2 = item.key2 = value !== GlobalConstants.NoValue ? value : '';
    } else if (item.defaultKey2 && key !== GlobalConstants.KeyTwo) {
      this.selectedValueMap[index].key2 = item.defaultKey2;
    }
  }
  
  private initializeSelectedValues(): void {
    this.items.forEach((item) => {
      if(item.modifiers !== '') {
        this.selectedValueMap.push({ optionMenu: item.optionMenu, modifiers: item.modifiers, key1: item.key1, key2: item.key2 });
      }
    });
  }

  //#endregion
}
