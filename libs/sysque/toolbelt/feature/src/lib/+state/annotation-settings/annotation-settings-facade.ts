/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store } from '@ngrx/store';
import {
  ApplyData,
  GetAnnotationSettingsFromXMLFile,
  GetDisplayUnits,
  GetTagLocationPath,
  IsCurrentSelectionValid,
  SaveAnnotationSettingsToXmlFile,
} from './annotation-settings-actions';
import {
  selectAnnotationSettings,
  selectDisplayUnits,
  selectCurrentSelectionResult,
  selectTagLocationPath,
} from './annotation-settings-selector';
import { Injectable } from '@angular/core';
import { AnnotationSettingsService } from '../../../../../utils/src/lib/sysque-backend/annotation-settings.service';
import { Observable } from 'rxjs';
import {
  Annotation,
  AnnotationSettings,
  AnnotationSettingsTabType,
  CurrentSelectionResult,
  DisplayUnit,
  TagsState,
} from '../../models/annotation-settings';
import { IAnnotationSettingsFacade } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { AnnotationSettingsReceiveController } from '../../receive-controllers/annotation-settings-receive-controller';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { AnnotationSettingsLabelsManager } from '../../../../../utils/src/lib/common-helper/annotation-settings-labels-manager/annotation-settings-labels-manager';

@Injectable({
  providedIn: 'root',
})
export class AnnotationSettingsFacade implements IAnnotationSettingsFacade {
  constructor(
    private store: Store,
    private localStorageService: LocalStorageService,
    private annotationSettingsService: AnnotationSettingsService,
    private readonly receiveMessageService: ReceiveMessageHandler,
    private readonly annotationSettingsLabelsManager: AnnotationSettingsLabelsManager
  ) {
    this.receiveMessageService.registerController(new AnnotationSettingsReceiveController(localStorageService));
  }

  getAnnotationSettings(): Observable<AnnotationSettings> {
    this.store.dispatch(GetAnnotationSettingsFromXMLFile());
    return this.store.select(selectAnnotationSettings);
  }

  saveAnnotationSettings(annotationSettings: AnnotationSettings) {
    this.store.dispatch(SaveAnnotationSettingsToXmlFile({ annotationSettings }));
  }

  getDisplayUnits(): void {
    this.store.dispatch(GetDisplayUnits());
  }

  getDisplayUnitsFromStore(): Observable<DisplayUnit> {
    return this.store.select(selectDisplayUnits);
  }

  getTagLocationPath(): Observable<string> {
    this.store.dispatch(GetTagLocationPath());
    return this.store.select(selectTagLocationPath);
  }

  isCurrentSelectionValid(): Observable<CurrentSelectionResult> {
    this.store.dispatch(IsCurrentSelectionValid());
    return this.store.select(selectCurrentSelectionResult);
  }

  getCurrentSelectionResult(): Observable<CurrentSelectionResult> {
    return this.store.select(selectCurrentSelectionResult);
  }

  applyData(selectedTab: AnnotationSettingsTabType) {
    this.store.dispatch(ApplyData({ selectedTab }));
  }

  updateStorage(key: string, value: any): void {
    this.localStorageService.updateStorage(key, value);
  }

  getCableTrayDataFromXml(): Annotation[] {
    return this.annotationSettingsService.getCableTrayDataFromXml();
  }

  getConduitSettingsDataFromXml(): Annotation[] {
    return this.annotationSettingsService.getConduitSettingsDataFromXml();
  }

  getActivePropertyByTagName(name: string, items: Annotation[]): boolean {
    return this.annotationSettingsService.getActivePropertyByTagName(name, items);
  }

  getTagsStateFromStorageByTabName(tabName: string): TagsState {
    return this.annotationSettingsService.getTagsStateFromStorageByTabName(tabName);
  }

  setDefaultSelectionToStorageByTabNameAndAnnotationName(
    currentXmlAnnotation: Annotation,
    tabName: string,
    annotationName: string,
    selectionName: string
  ): void {
    this.annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(
      currentXmlAnnotation,
      tabName,
      annotationName,
      selectionName
    );
  }

  getTagDataFromXmlByTabNameAndAnnotationName(tabName: string, tagName: string): Annotation {
    return this.annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(tabName, tagName);
  }

  getOccurrencePropertyByName(name: string, data: Annotation): boolean {
    return this.annotationSettingsService.getOccurrencePropertyByName(name, data);
  }

  getPropertiesPropertyByName(name: string, data: Annotation): boolean {
    return this.annotationSettingsService.getPropertiesPropertyByName(name, data);
  }

  getTagDataFromLocalStorageByTagName(tagName: string): Annotation {
    return this.annotationSettingsService.getTagDataFromLocalStorageByTagName(tagName);
  }

  getDataToLoadByTabAndAnnonationName(tabName: string, annotationName: string, dataSelectionName: string): Annotation {
    return this.annotationSettingsService.getDataToLoadByTabAndAnnonationName(
      tabName,
      annotationName,
      dataSelectionName
    );
  }

  setActiveValueToLocalStorageByTabNameAndTagName(tabName: string, tagName: string, value: string): void {
    this.annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(tabName, tagName, value);
  }

  setPlacementValueToStorage(dataObjName: string, value: string): void {
    this.annotationSettingsService.setPlacementValueToStorage(dataObjName, value);
  }

  setOffsetValueToStorage(dataObjName: string, label: string, value: number): void {
    this.annotationSettingsService.setOffsetValueToStorage(dataObjName, label, value);
  }

  setOccurrenceValueToStorage(dataObjName: string, value: string): void {
    this.annotationSettingsService.setOccurrenceValueToStorage(dataObjName, value);
  }

  setPropertiesValueToStorage(dataObjName: string, label: string, value: boolean): void {
    this.annotationSettingsService.setPropertiesValueToStorage(dataObjName, label, value);
  }

  setIgnoreStraightsValueToStorage(dataObjName: string, value: number): void {
    this.annotationSettingsService.setIgnoreStraightsValueToStorage(dataObjName, value);
  }

  setTagPathValueToStorage(dataObjName: string, value: string): void {
    this.annotationSettingsService.setTagPathValueToStorage(dataObjName, value);
  }

  setFittingTagPathValueToStorage(dataObjName: string, value: string): void {
    this.annotationSettingsService.setFittingTagPathValueToStorage(dataObjName, value);
  }

  loadImageByTabAndState(tabName: string, tagState: TagsState, data: Annotation[]): void {
    this.annotationSettingsLabelsManager.loadImageByTabAndState(tabName, tagState, data);
  }
}
