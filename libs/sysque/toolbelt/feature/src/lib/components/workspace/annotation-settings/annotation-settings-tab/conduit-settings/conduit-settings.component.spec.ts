/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsComponent } from './conduit-settings.component';
import { GlobalConstants } from '../../../../../constants/global-constants';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { Guid } from 'guid-typescript';
import { Annotation, DisplayUnit } from '../../../../../models/annotation-settings';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { of } from 'rxjs';

describe('ConduitSettingsComponent', () => {
  let component: ConduitSettingsComponent;
  let fixture: ComponentFixture<ConduitSettingsComponent>;
  const itemsFromXml: Annotation[] = [
   new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
   new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
   new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
   new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
  ];

  const mockAnnotationSettingsFacade = {
    getRevitInformationFromStore: jest.fn().mockReturnValue(of(DisplayUnit.Metric)),
    getConduitSettingsDataFromXml: jest.fn().mockReturnValue(itemsFromXml),
    getTagDataFromLocalStorageByTagName: jest.fn().mockReturnValue(itemsFromXml[0]),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn().mockReturnValue(itemsFromXml[0]),
    getActivePropertyByTagName: jest.fn().mockReturnValue(true),
    updateStorage: jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName: jest.fn().mockReturnValue(true),
    getOccurrencePropertyByName: jest.fn().mockReturnValue(true),
    getPropertiesPropertyByName: jest.fn().mockReturnValue(true),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    getTagsStateFromStorageByTabName: jest
      .fn()
      .mockReturnValue({ sizeTag: true, elevationTag: true, itemNumberTag: true, spoolTag: true }),
    loadImageByTabAndState: jest.fn(),
    getDataToLoadByTabAndAnnonationName: jest.fn().mockReturnValue(itemsFromXml[0]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsComponent],
      imports: [FormsModule, DxButtonModule],
      providers: [{ provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load data for each tag', () => {
    component.ngOnInit();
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

  it('should set active state for the selected tag in the local storage', () => {
    // Arrange
    const item = {
      title: GlobalConstants.SIZE_TAG_NAME,
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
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
      content: ConduitSettingsComponent,
      expanded: true,
      enabled: false,
    } as SysqueOptionLineVM;

    // Act
    component.onSwitchClicked(item);

    // Assert
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });
});
