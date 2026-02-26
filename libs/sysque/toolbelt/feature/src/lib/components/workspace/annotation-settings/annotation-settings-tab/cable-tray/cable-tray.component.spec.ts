/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayComponent } from './cable-tray.component';
import { GlobalConstants } from '../../../../../constants/global-constants';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { Annotation, DisplayUnit } from '../../../../../models/annotation-settings';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysqueOptionsLineComponent } from '../../../../../../../../../shared/ui/src/lib/components/sysque-options-line';
import { CableTraySpoolTagComponent } from './tag-options/spool-tag';
import { CableTraySizeTagComponent } from './tag-options/size-tag';
import { CableTrayItemNumberTagComponent } from './tag-options/item-number-tag';
import { CableTrayElevationTagComponent } from './tag-options/elevation-tag';
import { MockComponent } from 'ng-mocks';

describe('CableTrayComponent', () => {
  let component: CableTrayComponent;
  let fixture: ComponentFixture<CableTrayComponent>;
  const itemsFromXml: Annotation[] = [
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022')
  ];

  const mockAnnotationSettingsFacade = {
    getRevitInformationFromStore: jest.fn().mockReturnValue(of(DisplayUnit.Metric)),
    getCableTrayDataFromXml: jest.fn().mockReturnValue(itemsFromXml),
    getTagDataFromLocalStorageByTagName: jest.fn().mockReturnValue(itemsFromXml[0]),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn().mockReturnValue(itemsFromXml[0]),
    getActivePropertyByTagName: jest.fn().mockReturnValue(true),
    updateStorage: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(),
    getOccurrencePropertyByName: jest.fn().mockReturnValue(true),
    getPropertiesPropertyByName: jest.fn().mockReturnValue(true),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    getTagsStateFromStorageByTabName: jest.fn(),
    loadImageByTabAndState: jest.fn(),
    getDataToLoadByTabAndAnnonationName: jest.fn().mockReturnValue(itemsFromXml[0]),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CableTrayComponent,
        MockComponent(SysqueOptionsLineComponent),
        MockComponent(CableTraySpoolTagComponent),
        MockComponent(CableTraySizeTagComponent),
        MockComponent(CableTrayItemNumberTagComponent),
        MockComponent(CableTrayElevationTagComponent)
      ],
      imports: [
        CommonModule
      ],
      providers: [{ provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTrayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load data for each tag', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should call loadData for no selection', () => {
    // Arrange
    jest.spyOn(component, 'loadData');
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagDataFromLocalStorageByTagName').mockReturnValue(null);

    jest
      .spyOn(mockAnnotationSettingsFacade, 'getTagDataFromXmlByTabNameAndAnnotationName')
      .mockReturnValueOnce(itemsFromXml[2])
      .mockReturnValueOnce(itemsFromXml[3])
      .mockReturnValueOnce(itemsFromXml[1])
      .mockReturnValueOnce(itemsFromXml[0]);

    // Act
    component.ngOnInit();

    // Assert
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should load data', () => {
    // Act
    component.loadData(itemsFromXml);

    // Assert
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should load data for each tag', () => {
    // Act
    component.loadData(itemsFromXml);

    // Assert
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should get active properties for each tag based on tag name', () => {
    // Act
    component.loadData(itemsFromXml);

    // Assert
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should save the state of the tags in the local storage', () => {
    // Act
    component.loadData(itemsFromXml);

    // Assert
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.SIZE_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.SIZE_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });
});
