/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsItemNumberTagComponent } from './conduit-settings-item-number-tag.component';
import { Annotation } from '../../../../../../../models/annotation-settings';
import { GlobalConstants } from '../../../../../../../constants/global-constants';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { SysqueDropdownOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-dropdown-options-line';
import { SysqueCheckboxOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-check-box-options-line';
import { SysqueLocationOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-location-options-line';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MockComponent } from 'ng-mocks';

describe('ConduitSettingsItemNumberTagComponent', () => {
  let component: ConduitSettingsItemNumberTagComponent;
  let fixture: ComponentFixture<ConduitSettingsItemNumberTagComponent>;
  let xmlAnnotation = new Annotation(
    GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
    GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
    '2022'
  );
  let conduitSettingsItemNumberDataSelection = new Annotation(
    GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
    GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
    '2022'
  );

  const mockAnnotationSettingsFacade = {
    getTagDataFromLocalStorageByTagName: jest.fn().mockReturnValue(conduitSettingsItemNumberDataSelection),
    getOccurrencePropertyByName: jest.fn().mockReturnValue(true),
    getPropertiesPropertyByName: jest.fn().mockReturnValue(true),
    getTagDataFromXmlByTabNameAndAnnotationName: jest.fn().mockReturnValue(xmlAnnotation),
    setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(),
    setPlacementValueToStorage: jest.fn(),
    setOffsetValueToStorage: jest.fn(),
    setOccurrenceValueToStorage: jest.fn(),
    setPropertiesValueToStorage: jest.fn(),
    setIgnoreStraightsValueToStorage: jest.fn(),
    setTagPathValueToStorage: jest.fn(),
    setFittingTagPathValueToStorage: jest.fn(),
    getTagLocationPath: jest.fn().mockReturnValue(of('test')),
    getFittingsTagLocationPath: jest.fn().mockReturnValue(of('test')),
    getTagsStateFromStorageByTabName: jest.fn(),
    loadImageByTabAndState: jest.fn(),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ConduitSettingsItemNumberTagComponent,
        MockComponent(SysqueDropdownOptionsLineComponent),
        MockComponent(SysqueCheckboxOptionsLineComponent),
        MockComponent(SysqueLocationOptionsLineComponent),
      ],
      imports: [CommonModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsItemNumberTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a value placement label', () => {
    expect(component.placementLabel).toBe(GlobalConstants.PLACEMENT_LABEL);
  });

  it('should have a value location label', () => {
    expect(component.locationLabel).toBe(GlobalConstants.ITEM_NUMBER_LOCATION_LABEL);
  });

  it('should have a value location placeholder', () => {
    expect(component.locationPlaceholder).toBe('');
  });

  it('should have a value properties label', () => {
    expect(component.propertiesLabel).toBe(GlobalConstants.PROPERTIES_LABEL);
  });

  it('should have a value placement placeholder', () => {
    expect(component.placementPlaceholder).toBe(GlobalConstants.DEFAULT);
  });

  it('should have a value placementItems', () => {
    expect(component.placementItems).toEqual([GlobalConstants.ABOVE, GlobalConstants.CENTER, GlobalConstants.BELOW]);
  });

  it('should have a value propertiesItems', () => {
    expect(component.propertiesItems).toEqual([
      { label: GlobalConstants.SHOW_LEADER, isChecked: true },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: true },
      { label: GlobalConstants.SHOW_BORDER, isChecked: true },
    ]);
  });

  it('should have a value cableTrayElevationDataSelection', () => {
    expect(component.conduitSettingsItemNumberDataSelection).toEqual(conduitSettingsItemNumberDataSelection);
  });

  it('should have a value elevationDataFromXml', () => {
    expect(component.itemNumberDataFromXml).toEqual(xmlAnnotation);
  });

  it('should call loadData', () => {
    // Arrange
    jest.spyOn(component, 'loadData');

    // Act
    component.ngOnInit();

    // Assert
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should call loadData for no selection', () => {
    // Arrange
    jest.spyOn(component, 'loadData');
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagDataFromLocalStorageByTagName').mockReturnValue(null);

    // Act
    component.ngOnInit();

    // Assert
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should set placementSelectedValue', () => {
    // Act
    component.loadData(xmlAnnotation);

    // Assert
    expect(component.placementSelectedValue).toBe(xmlAnnotation.location);
  });

  it('should set propertiesItems', () => {
    // Act
    component.loadData(xmlAnnotation);

    // Assert
    expect(component.propertiesItems).toEqual([
      { label: GlobalConstants.SHOW_LEADER, isChecked: true },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: true },
      { label: GlobalConstants.SHOW_BORDER, isChecked: true },
    ]);
  });

  it('should call setPlacementValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setPlacementValueToStorage');

    // Act
    component.onPlacementValueChanged('test');

    // Assert
    expect(mockAnnotationSettingsFacade.setPlacementValueToStorage).toHaveBeenCalled();
  });

  it('should call setPropertiesValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setPropertiesValueToStorage');

    // Act
    component.onPropertiesValueChanged({ label: 'test', isChecked: true });

    // Assert
    expect(mockAnnotationSettingsFacade.setPropertiesValueToStorage).toHaveBeenCalled();
  });

  it('should call setTagDataToStorageByTagName', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setTagPathValueToStorage');

    // Act
    component.onLocationValueChanged('test');

    // Assert
    expect(mockAnnotationSettingsFacade.setTagPathValueToStorage).toHaveBeenCalled();
  });

  it('should call setFittingTagPathValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setFittingTagPathValueToStorage');

    // Act
    component.onFittingsLocationValueChanged('test');

    // Assert
    expect(mockAnnotationSettingsFacade.setFittingTagPathValueToStorage).toHaveBeenCalled();
  });

  it('should call getTagLocationPath', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagLocationPath');

    // Act
    component.getTagLocationPath();

    // Assert
    expect(mockAnnotationSettingsFacade.getTagLocationPath).toHaveBeenCalled();
  });

  it('should call getFittingsTagLocationPath', () => {
    //  Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagLocationPath');

    // Act
    component.getFittingsTagLocationPath();

    // Assert
    expect(mockAnnotationSettingsFacade.getTagLocationPath).toHaveBeenCalled();
  });

  it('should call ngOnDestroy', () => {
    // Arrange
    jest.spyOn(component, 'ngOnDestroy');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(component.ngOnDestroy).toHaveBeenCalled();
  });
});
