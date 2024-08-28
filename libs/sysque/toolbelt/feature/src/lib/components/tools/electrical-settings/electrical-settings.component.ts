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
  isEnableTooltips: boolean;
  isNominalSize: boolean = false;
  isWorksharingAlerts: boolean;
  isEditDeleteAddFitting: boolean;
  imageDescriptionChanged: string;
  alternateDescriptionChanged: string;
  fittingRotation: string;
  connectSize: string;
  errorMessage: string | null = null;
  activeTab: string = 'Keyboard Shortcuts';
  items: ElectricalSettingsShortcutInformation[];
  optionsKeyOne: string[];
  optionsKeyTwo: string[];
  optionsKeyThree: string[];
  selectedValueMap: ElectricalSettingsShortcutInformation[] = [];
  invalidElements: { element: string; message: string }[] = [];
  isApplyButtonDisabled: boolean = false;
  isRevertButtonClicked: boolean = false;
  isApplyButtonClicked: boolean = false;
  isImageDescriptionChanged: boolean = false;
  dockedState = new SysqueElectricalState();

  electricalShortcutsOptions$: Observable<ElectricalSettingsShortcuts>;
  electricalSettingInformation$: Observable<ElectricalSettingsInformation>;
  electricalSettingInformationSub: Subscription;
  electricalChangesApplied$: Observable<ElectricalSettingsStatusResult>;
  electricalSettingChangesSub: Subscription;

  imageDescription = [
    'None',
    'Image with family name',
    'Image with instance description',
    'Image with type description',
  ];
  alternateDescription = ['None', 'Both', 'Description instance', 'Description type'];

  tabs = [
    {
      id: 'Keyboard Shortcuts',
      active: true,
      label: 'Keyboard Shortcuts',
    },
    {
      id: 'Preferences',
      label: 'Preferences',
      active: false,
    },
  ];

  constructor(
    @Inject(ELECTRICAL_SETTINGS_FACADE_TOKEN) private electricalSettingsFacade: IElectricalSettingsFacade,
    private cdr: ChangeDetectorRef,
    private acrylicSurfaceService: AcrylicSurfaceService
  ) {}

  ngOnInit(): void {
    this.data.firstSlideName = 'Keyboard Shortcuts';
    this.data.secondSlideName = 'Preferences';
    this.data.applyName = 'Apply';
    this.data.restoreName = 'Restore defaults';
    this.componentTitle = 'SysQue Settings';
    this.electricalSettingsFacade
      .getElectricalSystemsInformation()
      .pipe(
        filter((result) => Object.keys(result).length > 0),
        takeUntil(this.closed$)
      )
      .subscribe((response) => {
        let result = response.result;
        this.items = result.menuInfo;
        this.isEnableTooltips = result.tooltips;
        this.isWorksharingAlerts = result.worksharingNotification;
        this.isEditDeleteAddFitting = result.editDeleteAddFitting;
        this.fittingRotation = result.rotationAngle;
        this.connectSize = result.connectSize;
        this.imageDescriptionChanged = result.imageDescription;
        this.alternateDescriptionChanged = result.alternateDescription;
        this.isNominalSize = result.nominalSize;
      });
    this.electricalSettingsFacade
      .getElectricalShortcutsModifiersInformation()
      .pipe(
        filter((result) => Object.keys(result).length > 0),
        takeUntil(this.closed$)
      )
      .subscribe((response) => {
        const result = response.result;
        this.optionsKeyOne = result.shortcutsKeyOne;
        this.optionsKeyTwo = result.shortcutsKeyTwo;
        this.optionsKeyThree = result.shortcutsKeyThree;
      });
  }

  ngOnDestroy(): void {
    this.closed$.next();
    this.closed$.complete();
    if (this.electricalSettingInformationSub) {
      this.electricalSettingInformationSub.unsubscribe();
    }
    if (this.electricalSettingChangesSub) {
      this.electricalSettingChangesSub.unsubscribe();
    }
  }

  setDefaultModifierShortcuts(item: ElectricalSettingsShortcutInformation) {
    if (item.modifiers != '') {
      item.defaultModifier = item.modifiers;
      return item.modifiers;
    }
    return '';
  }

  setDefaultKeyOneShortcuts(item: ElectricalSettingsShortcutInformation) {
    if (item.key2 != '') {
      item.defaultKey1 = item.key2;
      return item.key2;
    }
    return '';
  }

  setDefaultKeyTwoShortcuts(item: ElectricalSettingsShortcutInformation) {
    if (item.key1 != '') {
      item.defaultKey2 = item.key1;
      return item.key1;
    }
    return '';
  }

  isElementInvalid(element: any): boolean {
    return this.invalidElements.some((item) => item.element.toLowerCase() === element.optionMenu.toLowerCase());
  }

  onEnableClick(event: { value: boolean }) {
    this.isEnableTooltips = event.value;
  }

  onWorksharingClick(event: { value: boolean }) {
    this.isWorksharingAlerts = event.value;
  }

  onEditDeleteAddFittingClick(event: { value: boolean }) {
    this.isEditDeleteAddFitting = event.value;
  }

  onNominalSizeClick(event: { value: boolean }) {
    this.isNominalSize = event.value;
  }

  onFittingRotationChange(event: Event) {
    const parsedValue = parseFloat((event.target as HTMLInputElement).value).toString();
    if (parsedValue && parsedValue.split('.')[1]?.length <= 4) {
      this.fittingRotation = parsedValue;
    } else {
      this.fittingRotation = null;
    }
  }

  onConnectSizeChange(event: Event) {
    const parsedValue = parseFloat((event.target as HTMLInputElement).value).toString();
    if (parsedValue && parsedValue.split('.')[1]?.length <= 4) {
      this.connectSize = parsedValue;
    } else {
      this.connectSize = null;
    }
  }

  onImageDescritpionChanged(event: { value: string }) {
    this.imageDescriptionChanged = event.value;
    this.isImageDescriptionChanged = true;
  }

  onAlternateDescritpionChanged(event: { value: string }) {
    this.alternateDescriptionChanged = event.value;
  }

  onValueChanged(key: string, item: any, event: any) {
    this.isApplyButtonClicked = false;
    this.isApplyButtonDisabled = false;
    if (this.isRevertButtonClicked) {
      return;
    }
    if (this.invalidElements.some((element) => element.element === this.selectedValueMap[item.optionMenu].optionMenu)) {
      this.invalidElements = this.invalidElements.filter((element) => element.element !== item.optionMenu);
    }
    if (!this.selectedValueMap[item.optionMenu]) {
      this.selectedValueMap[item.optionMenu] = { optionMenu: item.optionMenu, modifiers: '', key1: '', key2: '' };
    }
    if (this.invalidElements.some((element) => element.element === this.selectedValueMap[item.optionMenu].optionMenu)) {
      this.invalidElements = this.invalidElements.filter((element) => element.element !== item.optionMenu);
    }
    if (key === 'modifiers') {
      this.selectedValueMap[item.optionMenu].modifiers = event.value;
    } else if (item.defaultModifier && key != 'modifiers') {
      this.selectedValueMap[item.optionMenu].modifiers = item.defaultModifier;
    }
    if (key === 'keyOne') {
      this.selectedValueMap[item.optionMenu].key1 = event.value;
    } else if (item.defaultKey1 && key != 'keyOne') {
      this.selectedValueMap[item.optionMenu].key1 = item.defaultKey1;
    }
    if (key === 'keyTwo') {
      this.selectedValueMap[item.optionMenu].key2 = event.value;
    } else if (item.defaultKey2 && key != 'keyTwo') {
      this.selectedValueMap[item.optionMenu].key2 = item.defaultKey2;
    }
  }

  public onTabChange(event: { detail: string }) {
    this.activeTab = event.detail;
  }

  showErrorMessage(item: ElectricalSettingsShortcutInformation) {
    this.invalidElements.forEach((element) => {
      if (element.element.toLowerCase() === item.optionMenu.toLowerCase()) {
        this.errorMessage = element.message;
      }
    });
  }

  onApplyClick() {
    this.isRevertButtonClicked = false;
    this.isApplyButtonClicked = true;
    this.invalidElements = [];
    let electricalSettingsChanges: ElectricalSettingsInformation = {
      menuInfo: [],
      tooltips: false,
      worksharingNotification: false,
      editDeleteAddFitting: false,
      nominalSize: false,
      imageDescription: '',
      alternateDescription: '',
      rotationAngle: '',
      connectSize: '',
    };
    if (this.activeTab === 'Keyboard Shortcuts') {
      this.verifySelectedValues(electricalSettingsChanges);
      this.electricalChangesApplied$ = this.electricalSettingsFacade.getInvalidShortcuts(electricalSettingsChanges);
      this.electricalChangesApplied$.pipe(filter((result) => Object.keys(result).length > 0)).subscribe((response) => {
        let errorMessage: string;
        for (let item in response.result) {
          this.verifyReturnCode(response.result, item, errorMessage);
        }
      });
      this.isApplyButtonDisabled = true;
    } else {
      electricalSettingsChanges.tooltips = this.isEnableTooltips;
      electricalSettingsChanges.alternateDescription = this.alternateDescriptionChanged;
      electricalSettingsChanges.connectSize = this.connectSize;
      electricalSettingsChanges.editDeleteAddFitting = this.isEditDeleteAddFitting;
      if (this.isImageDescriptionChanged) {
        this.isImageDescriptionChanged = false;
        electricalSettingsChanges.imageDescription = this.imageDescriptionChanged;
        this.updateDockState();
      }
      electricalSettingsChanges.rotationAngle = this.fittingRotation;
      electricalSettingsChanges.worksharingNotification = this.isWorksharingAlerts;
      electricalSettingsChanges.nominalSize = this.isNominalSize;
      this.electricalSettingsFacade.applyPreferences(electricalSettingsChanges);
      this.closeWindow();
    }
  }

  updateDockState() {
    this.dockedState = this.electricalSettingsFacade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);

    this.electricalSettingsFacade
      .getFittings(this.dockedState.selectedSystem, this.dockedState.selectedCategory)
      .pipe(take(1))
      .subscribe((response) => {
        this.dockedState.fittingList = response;
      });
    this.electricalSettingsFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  verifySelectedValues(electricalSettingsChanges: ElectricalSettingsInformation) {
    if (this.selectedValueMap) {
      for (let key in this.selectedValueMap) {
        electricalSettingsChanges.menuInfo.push(this.selectedValueMap[key]);
      }
    }
  }

  verifyReturnCode(response: ElectricalSettingsStatusChanges[], item: string, errorMessage: string) {
    switch (response[item].returnCodes) {
      case ElectricalSettingsReturnCodes.Success: {
        this.closeWindow();
        break;
      }
      case ElectricalSettingsReturnCodes.ModifierNotFound: {
        errorMessage = 'Please select a value for modifiers for ' + response[item].settingName.toLowerCase();
        break;
      }
      case ElectricalSettingsReturnCodes.Key1NotFound: {
        errorMessage = 'Please select a value for key1 for ' + response[item].settingName.toLowerCase();
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateModifiersKey1: {
        errorMessage = 'Modifiers and Key1 cannot be same. Please choose different key combination';
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateModifiersKey2: {
        errorMessage = 'Modifiers and Key2 cannot be same. Please choose different key combination';
        break;
      }
      case ElectricalSettingsReturnCodes.DuplicateKey1Key2: {
        errorMessage = 'Key1 and Key2 cannot be same. Please choose different key combination';
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationAlreadyAssigned: {
        errorMessage = 'Key combination is already assigned please try another key combination';
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationAnotherApplication: {
        errorMessage =
          'Key combination is already assigned to ' +
          response[item].applicationName.toLocaleLowerCase() +
          ' application please try another key combination';
        break;
      }
      case ElectricalSettingsReturnCodes.KeyCombinationExistInRevit: {
        errorMessage =
          'Key combination is already assigned to another Revit command. Please try with another key combination';
        break;
      }
    }

    this.invalidElements.push({ element: response[item].settingName, message: errorMessage });
  }

  onRevertClick() {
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

  closeWindow() {
    this.electricalSettingsFacade.closeWindow();
    this.close.emit();
    this.acrylicSurfaceService.hide();
  }
}
