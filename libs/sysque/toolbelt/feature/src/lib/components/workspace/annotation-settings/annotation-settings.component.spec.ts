/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import {
  Annotation,
  AnnotationSettingsInfo,
  AnnotationSettingsTabType,
  CurrentSelectionResult,
} from '../../../models/annotation-settings';
import { FormsModule } from '@angular/forms';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import {
  ANNOTATION_SETTINGS_TOKEN,
  IAnnotationSettingsInterface,
} from '../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { of, Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList, provideZoneChangeDetection } from '@angular/core';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab/annotation-settings-tab.component';
import { AnnotationSettingsReturnCodes } from '../../../models/annotation-settings-codes';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { SysQuePopupComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('AnnotationSettingsComponent', () => {
  let component: AnnotationSettingsComponent;
  let fixture: ComponentFixture<AnnotationSettingsComponent>;
  let child: AnnotationSettingsTabComponent;
  let dataLoadedSubject: Subject<void>;

  const itemsFromXml: Annotation[] = [
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
  ];

  const mockAnnotationSettingsFacade = {
    getAnnotationSettings: jest.fn().mockReturnValue(of(new AnnotationSettingsInfo())),
    getRevitInformation: jest.fn(),
    getRevitVersionFromLocalStorage: jest.fn(),
    updateStorage: jest.fn(),
    getTagDataFromLocalStorageByTagName: jest.fn(),
    saveAnnotationSettings: jest.fn(),
    getActivePropertyByTagName: jest.fn(),
    isCurrentSelectionValid: jest.fn().mockReturnValue(of({ validForCableTray: true, validForConduit: false })),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getDuctDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getPipeDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getRevitInformationFromStore: jest.fn().mockReturnValue(of('')),
    getOccurrencePropertyByName: jest.fn(),
    getPropertiesPropertyByName: jest.fn(),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(),
    setPlacementValueToStorage: jest.fn(),
    setOffsetValueToStorage: jest.fn(),
    setOccurrenceValueToStorage: jest.fn(),
    setPropertiesValueToStorage: jest.fn(),
    setIgnoreStraightsValueToStorage: jest.fn(),
    setTagPathValueToStorage: jest.fn(),
    setFittingTagPathValueToStorage: jest.fn(),
    getTagLocationPath: jest.fn().mockReturnValue(of('')),
    getFittingsTagLocationPath: jest.fn().mockReturnValue(of('')),
    getCurrentSelectionResult: jest.fn().mockReturnValue(of({})),
    applyData: jest.fn(),
    getConduitSettingsDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getTagsStateFromStorageByTabName: jest.fn().mockReturnValue({}),
    loadImageByTabAndState: jest.fn(),
    getDataToLoadByTabAndAnnonationName: jest.fn().mockReturnValue(itemsFromXml),
  };

  const mockAnnotationSettings = {
    reload: jest.fn(),
    selectedTab: jest.fn().mockReturnValue(0),
  };

  dataLoadedSubject = new Subject<void>();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AnnotationSettingsComponent,
        MockComponent(SysQuePopupComponent),
        MockComponent(AlertComponent),
        MockComponent(AnnotationSettingsTabComponent),
        MockComponent(DxButtonComponent),
        MockComponent(SysQuePopupComponent),
        MockComponent(AlertComponent),
        MockComponent(AnnotationSettingsTabComponent),
      ],
      imports: [CommonModule, FormsModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade },
        { provide: ANNOTATION_SETTINGS_TOKEN, useValue: mockAnnotationSettings },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsComponent);
    component = fixture.componentInstance;
    component.dataLoaded$ = dataLoadedSubject.asObservable();
    component.data = {
      discardButtonName: 'Discard',
      saveButtonName: 'Save',
      applyToSelectionButtonName: 'Apply to Selection',
      textId: '',
    };
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should buttonName be apply to selection', () => {
    // Act
    component.loadData();

    // Assert
    expect(component.buttonName).toBe(component.data.applyToSelectionButtonName);
  });

  it('should buttonName be save', () => {
    // Arrange
    mockAnnotationSettingsFacade.isCurrentSelectionValid.mockReturnValue(
      of({ validForCableTray: false, validForConduit: false })
    );

    // Act
    component.loadData();

    // Assert
    expect(component.buttonName).toBe(component.data.saveButtonName);
  });

  it('should get data from xml', () => {
    // Act
    component.ngOnInit();
    dataLoadedSubject.next();

    // Assert
    expect(mockAnnotationSettingsFacade.getAnnotationSettings).toHaveBeenCalled();
  });

  it('should update storage', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
  });

  it('should handleValidationResult corectly for apply to selection', () => {
    // Act
    const currentSelection = new CurrentSelectionResult();
    currentSelection.validForCableTray = true;
    currentSelection.validForConduit = false;
    component.childComponents.first.selectedTab = AnnotationSettingsTabType.CableTray;
    component.handleValidationResult(currentSelection);

    // Assert
    expect(component.buttonName).toBe(component.data.applyToSelectionButtonName);
  });

  it('should handleValidationResult corectly for save', () => {
    // Act
    const currentSelection = new CurrentSelectionResult();
    currentSelection.validForCableTray = true;
    currentSelection.validForConduit = false;
    component.childComponents.first.selectedTab = AnnotationSettingsTabType.Conduit;
    component.handleValidationResult(currentSelection);

    // Assert
    expect(component.buttonName).toBe(component.data.saveButtonName);
  });

  it('should show alert', () => {
    // Act
    (component as any).showAlert('This is a warning message', AlertStatus.Warning);

    // Assert
    expect((component as any).warningMessage).toBe('This is a warning message');
    expect((component as any).alertStatus).toBe(AlertStatus.Warning);
  });

  it('should hide alert', () => {
    // Act
    (component as any).hideAlert();

    // Assert
    expect(component.warningMessage).toBe('');
  });

  it('should apply', () => {
    // Arrange
    component.currentSelectionResult = { validForCableTray: true, validForConduit: false };
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.CableTray;
    component.childComponents = new QueryList<IAnnotationSettingsInterface>();
    component.childComponents.reset([child]);

    // Act
    component.apply();

    // Assert
    expect(mockAnnotationSettingsFacade.saveAnnotationSettings).toHaveBeenCalled();
    expect(mockAnnotationSettingsFacade.applyData).toHaveBeenCalled();
  });

  it('should apply', () => {
    // Arrange
    component.currentSelectionResult = { validForCableTray: false, validForConduit: true };
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.Conduit;
    component.childComponents = new QueryList<IAnnotationSettingsInterface>();
    component.childComponents.reset([child]);

    // Act
    component.apply();

    // Assert
    expect(mockAnnotationSettingsFacade.saveAnnotationSettings).toHaveBeenCalled();
    expect(mockAnnotationSettingsFacade.applyData).toHaveBeenCalled();
  });

  it('should handleStorageEvent correctly for emplty value', () => {
    // Arrange
    const event = new StorageEvent('storage', { key: GlobalConstants.ApplyDataResponse, newValue: '' });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual('');
  });

  it('should handleStorageEvent correctly for Success result', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ApplyDataResponse,
      newValue: JSON.stringify(AnnotationSettingsReturnCodes.Success),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.APPLY_DATA_SUCCESS);
  });

  it('should handleStorageEvent correctly for NoSelection result', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ApplyDataResponse,
      newValue: JSON.stringify(AnnotationSettingsReturnCodes.NoSelection),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.PLEASE_SELECT_ONE_ELEMENT);
  });

  it('should handleStorageEvent correctly for UnlockedView result', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ApplyDataResponse,
      newValue: JSON.stringify(AnnotationSettingsReturnCodes.UnlockedView),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.VIEW_3D_UNLOCKED);
  });

  it('should handleStorageEvent correctly for IncorrectFamilyTag result', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ApplyDataResponse,
      newValue: JSON.stringify(AnnotationSettingsReturnCodes.IncorrectFamilyTag),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(component.warningMessage).toEqual(GlobalConstants.SELECTED_TAG_WRONG_CATEGORY);
  });

  it('should discard', () => {
    // Arrange
    child = new AnnotationSettingsTabComponent(mockAnnotationSettingsFacade);
    child.selectedTab = AnnotationSettingsTabType.CableTray;
    const childrenComponents = new QueryList<IAnnotationSettingsInterface>();
    childrenComponents.reset([child]);
    const reloadSpy = jest.spyOn(child, 'reload').mockImplementation(() => {});
    component.childComponents = childrenComponents;

    // Act
    component.discard();

    // Assert
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });
});
