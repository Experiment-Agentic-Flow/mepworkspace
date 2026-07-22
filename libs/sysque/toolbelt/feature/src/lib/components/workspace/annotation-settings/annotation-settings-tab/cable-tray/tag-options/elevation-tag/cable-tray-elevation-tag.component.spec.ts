/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayElevationTagComponent } from './cable-tray-elevation-tag.component';
import { GlobalConstants } from '../../../../../../../constants/global-constants';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from '../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface';
import { Annotation, DisplayUnit } from '../../../../../../../models/annotation-settings';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueDropdownOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-dropdown-options-line';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueRadioButtonOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-radio-button-options-line';
import { SysqueCheckboxOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-check-box-options-line';
import { SysqueLocationOptionsLineComponent } from '../../../../../../../../../../../shared/ui/src/lib/components/sysque-location-options-line';
import { MockComponent } from 'ng-mocks';

describe('CableTrayElevationTagComponent', () => {
  let component: CableTrayElevationTagComponent;
  let fixture: ComponentFixture<CableTrayElevationTagComponent>;
  let xmlAnnotation = new Annotation(
    GlobalConstants.CABLE_TRAY_TAB_NAME,
    GlobalConstants.ELEVATION_ANNOTATION_NAME,
    '2022'
  );
  let cableTrayElevationDataSelection = new Annotation(
    GlobalConstants.CABLE_TRAY_TAB_NAME,
    GlobalConstants.ELEVATION_ANNOTATION_NAME,
    '2022'
  );

  const mockAnnotationSettingsFacade = {
    getRevitInformationFromStore: jest
      .fn()
      .mockReturnValue(of({ revitDisplayUnit: DisplayUnit.Metric, revitVersion: '2022' })),
    getTagDataFromLocalStorageByTagName: jest.fn().mockReturnValue(cableTrayElevationDataSelection),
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
        CableTrayElevationTagComponent,
        MockComponent(SysqueDropdownOptionsLineComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueRadioButtonOptionsLineComponent),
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

    fixture = TestBed.createComponent(CableTrayElevationTagComponent);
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
    expect(component.locationLabel).toBe(GlobalConstants.ELEVATION_LOCATION_LABEL);
  });

  it('should have a value location placeholder', () => {
    expect(component.locationPlaceholder).toBe('');
  });

  it('should have a value occurrence label', () => {
    expect(component.occurrenceLabel).toBe(GlobalConstants.OCCURRENCE_LABEL);
  });

  it('should have a value properties label', () => {
    expect(component.propertiesLabel).toBe(GlobalConstants.PROPERTIES_LABEL);
  });

  it('should have a value ignore straights label', () => {
    expect(component.ignoreStraightsLabel).toBe(GlobalConstants.IGNORE_STRAIGHTS_LABEL);
  });

  it('should have a value placement placeholder', () => {
    expect(component.placementPlaceholder).toBe(GlobalConstants.DEFAULT);
  });

  it('should have a value showOffsetSpinButtons', () => {
    expect(component.showOffsetSpinButtons).toBe(true);
  });

  it('should have a value ignoreStraightsSpinButtons', () => {
    expect(component.ignoreStraightsSpinButtons).toBe(true);
  });

  it('should have a value placementItems', () => {
    expect(component.placementItems).toEqual([GlobalConstants.ABOVE, GlobalConstants.CENTER, GlobalConstants.BELOW]);
  });

  it('should have a value offsetItems', () => {
    expect(component.offsetItems).toEqual([
      { label: GlobalConstants.X_OFFSET, value: 0, isMetric: true },
      { label: GlobalConstants.Y_OFFSET, value: 0, isMetric: true },
    ]);
  });

  it('should have a value occurrenceItems', () => {
    expect(component.occurrenceItems).toEqual([
      { label: GlobalConstants.AT_ELEVATION_CHANGE, isChecked: true },
      { label: GlobalConstants.UPON_SIZE_OR_DIRECTION_CHANGE, isChecked: true },
    ]);
  });

  it('should have a value propertiesItems', () => {
    expect(component.propertiesItems).toEqual([
      { label: GlobalConstants.SHOW_LEADER, isChecked: true },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: true },
      { label: GlobalConstants.SHOW_BORDER, isChecked: true },
    ]);
  });

  it('should have a value ignoreStraightsItems', () => {
    expect(component.ignoreStraightsItems).toEqual([{ label: '', value: 0, isMetric: true, minValue: 0 }]);
  });

  it('should have a value cableTrayElevationDataSelection', () => {
    expect(component.cableTrayElevationDataSelection).toEqual(cableTrayElevationDataSelection);
  });

  it('should have a value elevationDataFromXml', () => {
    expect(component.elevationDataFromXml).toEqual(xmlAnnotation);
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

  it('should set offsetItems', () => {
    // Act
    component.loadData(xmlAnnotation);

    // Assert
    expect(component.offsetItems).toEqual([
      { label: GlobalConstants.X_OFFSET, value: parseInt(xmlAnnotation.xOffset), isMetric: true },
      { label: GlobalConstants.Y_OFFSET, value: parseInt(xmlAnnotation.yOffset), isMetric: true },
    ]);
  });

  it('should set occurrenceItems', () => {
    // Act
    component.loadData(xmlAnnotation);

    // Assert
    expect(component.occurrenceItems).toEqual([
      { label: GlobalConstants.AT_ELEVATION_CHANGE, isChecked: true },
      { label: GlobalConstants.UPON_SIZE_OR_DIRECTION_CHANGE, isChecked: true },
    ]);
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

  it('should set ignoreStraightsItems', () => {
    // Act
    component.loadData(xmlAnnotation);

    // Assert
    expect(component.ignoreStraightsItems).toEqual([
      { label: '', value: parseInt(xmlAnnotation.ignoreLength), isMetric: true, minValue: 0 },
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

  it('should call setOffsetValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setOffsetValueToStorage');

    // Act
    component.onOffsetValueChanged({ label: 'test', value: 1 });

    // Assert
    expect(mockAnnotationSettingsFacade.setOffsetValueToStorage).toHaveBeenCalled();
  });

  it('should call setOccurrenceValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setOccurrenceValueToStorage');

    // Act
    component.onOccurrenceValueChanged('test');

    // Assert
    expect(mockAnnotationSettingsFacade.setOccurrenceValueToStorage).toHaveBeenCalled();
  });

  it('should call setPropertiesValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setPropertiesValueToStorage');

    // Act
    component.onPropertiesValueChanged({ label: 'test', isChecked: true });

    // Assert
    expect(mockAnnotationSettingsFacade.setPropertiesValueToStorage).toHaveBeenCalled();
  });

  it('should call setIgnoreStraightsValueToStorage', () => {
    // Arrange
    jest.spyOn(mockAnnotationSettingsFacade, 'setIgnoreStraightsValueToStorage');

    // Act
    component.onIgnoreStraightValueChanged({ label: 'test', value: 1 });

    // Assert
    expect(mockAnnotationSettingsFacade.setIgnoreStraightsValueToStorage).toHaveBeenCalled();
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
    // Arrange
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
