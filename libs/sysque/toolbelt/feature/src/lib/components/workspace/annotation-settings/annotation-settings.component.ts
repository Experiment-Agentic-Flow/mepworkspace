/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { AnnotationSettings, AnnotationSettingsInfo, DisplayUnit } from '../../../models/annotation-settings';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { IAnnotationSettingsFacade, ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from '../../../constants/global-constants';
import { Observable, Subscription } from 'rxjs';
import { IAnnotationSettingsInterface } from "../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-interface";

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
  warningMessage: string;
  isDiscardButtonDisabled: boolean = false;
  isApplyButtonDisabled: boolean = false;
  annotationSettingsSubscription: Subscription;
  dataFromXml$: Observable<AnnotationSettings>
  unit$: Observable<DisplayUnit>;

  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade,
    @Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }

  ngOnInit(): void {
    // get data from xml file
    this.dataFromXml$ = this.annotationSettingsFacade.getAnnotationSettings();
    this.annotationSettingsSubscription = this.dataFromXml$.subscribe((data) => {
      console.log('Annotation settings', data);
      this.annotationSettingsFacade.updateStorage(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME, data);
    });

    //get the units
    this.annotationSettingsFacade.getDisplayUnits();

    this.RemoveSelectionsFromStorage();

    this.toolbeltFacade.showWindow();
    this.showAlert('This is a warning message', AlertType.Warning);
  }

  private RemoveSelectionsFromStorage() {
    //remove all the selections from storage
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME, null);

    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME, null);
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME, null);
  }

  showAlert(message: string, alertType: string) {
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.warningMessage = '';
  }

  apply() {

    //collect data to save in xml file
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

    this.annotationSettingsFacade.saveAnnotationSettings(data);

    // get data from xml file and resave in xml file
    this.dataFromXml$ = this.annotationSettingsFacade.getAnnotationSettings();
    this.annotationSettingsSubscription = this.dataFromXml$.subscribe((data) => {
      this.annotationSettingsFacade.updateStorage(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME, data);
    });
  }

  // clean the selections from the local storage!!! 
  // reload the first child which is reloading the all children hierarchically
  discard() {
    this.RemoveSelectionsFromStorage();
    this.childComponents.forEach((child) => {
      child.reload();
    });
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  ngOnDestroy() {
    this.annotationSettingsSubscription.unsubscribe();
  }
}
