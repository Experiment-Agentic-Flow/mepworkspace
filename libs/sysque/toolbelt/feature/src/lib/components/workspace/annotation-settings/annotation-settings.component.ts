/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output, QueryList, ViewChildren } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { AnnotationSettings, AnnotationSettingsInfo, AnnotationSettingsTabType, CurrentSelectionResult, DisplayUnit } from '../../../models/annotation-settings';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { IAnnotationSettingsFacade, ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from '../../../constants/global-constants';
import { Observable, Subscription } from 'rxjs';
import { IAnnotationSettingsInterface } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-interface";
import { AnnotationSettingsReturnCodes } from '../../../models/annotation-settings-codes';

@Component({
  selector: 'sysque-annotation-settings',
  templateUrl: './annotation-settings.component.html',
  styleUrls: ['./annotation-settings.component.scss'],
})
export class AnnotationSettingsComponent implements OnInit, OnDestroy {
  @Input() data: AnnotationSettingsInfo;
  @Input() visible: boolean;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  @ViewChildren('child') childComponents!: QueryList<IAnnotationSettingsInterface>;
  alertType: string;
  warningMessage: string = '';
  isDiscardButtonDisabled: boolean = false;
  isApplyButtonDisabled: boolean = false;
  dataFromXmlSubscription: Subscription;
  dataFromXml$: Observable<AnnotationSettings>
  currentSelectionValidSubscription: Subscription;
  unit$: Observable<DisplayUnit>;
  currentSelectionResult: CurrentSelectionResult = new CurrentSelectionResult();
  buttonName: string = '';

  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade,
    @Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }

  ngOnInit(): void {
    // get data from xml file
    this.dataFromXml$ = this.annotationSettingsFacade.getAnnotationSettings();
    this.dataFromXmlSubscription = this.dataFromXml$.subscribe((data) => {
      console.log('Annotation settings', data);
      this.annotationSettingsFacade.updateStorage(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME, data);
    });

    //get the units
    this.annotationSettingsFacade.getDisplayUnits();

    this.currentSelectionValidSubscription = this.annotationSettingsFacade.isCurrentSelectionValid().subscribe((data) => {
      this.currentSelectionResult = data;
    });

    this.buttonName = this.currentSelectionResult.validForCableTray ? this.data.applyToSelectionButtonName : this.data.saveButtonName;

    this.RemoveSelectionsFromStorage();

    this.toolbeltFacade.showWindow();

    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  handleValidationResult(isSelectionValid: boolean) {
    this.buttonName = isSelectionValid ? this.data.applyToSelectionButtonName : this.data.saveButtonName;
  }

  showAlert(message: string, alertType: string) {
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.warningMessage = '';
  }

  apply() {
    let selectedTab = AnnotationSettingsTabType.CableTray;
    this.childComponents.forEach((child) => {
      selectedTab = child.selectedTab;
    });

    this.annotationSettingsFacade.saveAnnotationSettings(this.CollectDataToSaveInXmlFile());

    //apply to selection if the current selection is valid based on the selected tab
    if (selectedTab == AnnotationSettingsTabType.CableTray && this.currentSelectionResult.validForCableTray || 
      this.currentSelectionResult.validForConduit) {
      //apply to selection
      this.annotationSettingsFacade.applyData(selectedTab);
    } 

     // get data from xml file and resave in local storage
    this.RefreshLocalStorageWithXmlData()
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'applyDataResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == AnnotationSettingsReturnCodes.Success) {
        this.showAlert(GlobalConstants.APPLY_DATA_SUCCESS, AlertType.Success);
      } else if (response == AnnotationSettingsReturnCodes.NoSelection) {
        this.showAlert(GlobalConstants.PLEASE_SELECT_ONE_ELEMENT, AlertType.Warning);
      } else if (response == AnnotationSettingsReturnCodes.UnlockedView) {
        this.showAlert(GlobalConstants.VIEW_3D_UNLOCKED, AlertType.Info);
      }else if (response == AnnotationSettingsReturnCodes.IncorrectFamilyTag) {
        this.showAlert(GlobalConstants.SELECTED_TAG_WRONG_CATEGORY, AlertType.Warning);
      } 
    }
  }

  // clean the selections from the local storage!!! 
  // reload the first child which is reloading the all children hierarchically
  discard() {
    this.RemoveSelectionsFromStorage();
    this.childComponents.forEach((child) => {
      child.reload();
    });
    this.hideAlert();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  ngOnDestroy() {
    this.dataFromXmlSubscription.unsubscribe();
    this.currentSelectionValidSubscription.unsubscribe();
  }

  //#region private methods

  //remove all the selections from storage
  private RemoveSelectionsFromStorage() {

    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME, null);

    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME, null);
  }

  // collect data from local storage in order to save data in xml file
  private CollectDataToSaveInXmlFile(): AnnotationSettings {
    const data: AnnotationSettings = new AnnotationSettings();
    const ctSelection = [
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME)
    ].filter(x => x !== null);

    ctSelection.forEach(x => data.cableTrayAnnotation.push(x));

    const csSelection = [
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME),
      this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME)
    ].filter(x => x !== null);
    csSelection.forEach(x => data.conduitAnnotation.push(x));

    return data;
  }

  // get data from xml file and resave in local storage
  private RefreshLocalStorageWithXmlData(): void {
    this.dataFromXml$ = this.annotationSettingsFacade.getAnnotationSettings();
    this.dataFromXmlSubscription = this.dataFromXml$.subscribe((data) => {
      this.annotationSettingsFacade.updateStorage(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME, data);
    });
  }

  //#endregion
}
