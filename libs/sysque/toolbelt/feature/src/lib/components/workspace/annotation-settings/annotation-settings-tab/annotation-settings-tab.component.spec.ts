/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab.component';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { GlobalConstants } from '../../../../constants/global-constants';
import { of, Subject } from 'rxjs';
import { Annotation, CurrentSelectionResult } from '../../../../models/annotation-settings';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysqueTabComponent } from '../../../../../../../../shared/ui/src/lib/components/sysque-tab';
import { ConduitSettingsComponent } from './conduit-settings';
import { CableTrayComponent } from './cable-tray';
import { MockComponent } from 'ng-mocks';

describe('AnnotationSettingsTabComponent', () => {
  let component: AnnotationSettingsTabComponent;
  let fixture: ComponentFixture<AnnotationSettingsTabComponent>;
  let dataLoadedSubject: Subject<void>;
  const itemsFromXml: Annotation[] = [
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
  ];

  const result = new CurrentSelectionResult();
  result.validForCableTray = true;
  result.validForConduit = false;

  const mockAnnotationSettingsFacade = {
    getCurrentSelectionResult: jest.fn().mockReturnValue(of(result)),
    getTagDataFromLocalStorageByTagName: jest.fn(),
    getActivePropertyByTagName: jest.fn(),
    updateStorage: jest.fn(),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getConduitSettingsDataFromXml: jest.fn().mockReturnValue(of([itemsFromXml])),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn().mockReturnValue(of(itemsFromXml)),
    getOccurrencePropertyByName: jest.fn(),
    getPropertiesPropertyByName: jest.fn(),
    getTagLocationPath: jest.fn().mockReturnValue(of('test')),
    applyData: jest.fn(),
    isCurrentSelectionValid: jest.fn().mockReturnValue(of(result)),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(),
    setPlacementValueToStorage: jest.fn(),
    setOffsetValueToStorage: jest.fn(),
    setOccurrenceValueToStorage: jest.fn(),
    setPropertiesValueToStorage: jest.fn(),
    setIgnoreStraightsValueToStorage: jest.fn(),
    setTagPathValueToStorage: jest.fn(),
    setFittingTagPathValueToStorage: jest.fn(),
    loadImageByTabAndState: jest.fn(),
    getTagsStateFromStorageByTabName: jest.fn(),
    getDataToLoadByTabAndAnnonationName: jest.fn().mockReturnValue(of(itemsFromXml[0])),
  };
  dataLoadedSubject = new Subject<void>();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AnnotationSettingsTabComponent,
        MockComponent(SysqueTabComponent),
        MockComponent(ConduitSettingsComponent),
        MockComponent(CableTrayComponent),
      ],
      imports: [CommonModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsTabComponent);
    component = fixture.componentInstance;
    component.dataLoaded = dataLoadedSubject.asObservable();
    component.destroy$ = new Subject<void>();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load data', () => {
    // Act
    component.loadData();
    dataLoadedSubject.next();

    // Assert
    expect(component.content.length).toBeGreaterThan(0);
  });

  it('should call loadData on initialization', () => {
    // Arrange
    const loadDataSpy = jest.spyOn(component, 'loadData');

    // Act
    component.ngOnInit();
    dataLoadedSubject.next();

    // Assert
    expect(loadDataSpy).toHaveBeenCalled();
  });

  it('should call titleClick and emit validationResult for cable tray', () => {
    // Arrange
    const validationResultSpy = jest.spyOn(component.validationResult, 'emit');

    // Act
    component.titleClick({ itemIndex: 0, itemData: { name: 'Cable Tray' } });

    // Assert
    expect(validationResultSpy).toHaveBeenCalled();
  });

  it('should call titleClick and emit validationResult for conduit settings', () => {
    // Arrange
    const validationResultSpy = jest.spyOn(component.validationResult, 'emit');

    // Act
    component.titleClick({ itemIndex: 1, itemData: { name: 'Conduit Settings' } });

    // Assert
    expect(validationResultSpy).toHaveBeenCalled();
  });

  it('should call ngOnDestroy', () => {
    // Arrange
    component.titleClick({ itemIndex: 0, itemData: { name: 'Cable Tray' } });
    const unsubscribeSpy = jest.spyOn(component.validSelectionSubscription, 'unsubscribe');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should reload', () => {
    // Arrange
    const ngOnInitSpy = jest.spyOn(component, 'ngOnInit');

    // Act
    component.reload();

    // Assert
    expect(ngOnInitSpy).toHaveBeenCalled();
  });
});
