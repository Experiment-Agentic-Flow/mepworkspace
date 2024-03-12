/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsItemNumberTagComponent } from './conduit-settings-item-number-tag.component';
import { Annotation } from 'libs/sysque/toolbelt/feature/src/lib/models/annotation-settings';
import { Guid } from 'guid-typescript';
import { GlobalConstants } from "../../../../../../../constants/global-constants";
import { SysQueSharedUiModule } from '../../../../../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { of } from 'rxjs';

describe('ConduitSettingsItemNumberTagComponent', () => {
  let component: ConduitSettingsItemNumberTagComponent;
  let fixture: ComponentFixture<ConduitSettingsItemNumberTagComponent>;
  let xmlAnnotation: Annotation = {
    id: Guid.create().toString(),
    annotationName: GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
    annotationID: '1',
    active: 'true',
    option: 'test',
    location: 'test',
    xOffset: '1',
    yOffset: '1',
    tagPath: 'test',
    showLeader: 'true',
    horizontal: 'true',
    showBorder: 'true',
    fittingTagPath: 'test',
    ignoreLength: '10'
  };
  let conduitSettingsItemNumberDataSelection: Annotation = {
    id: Guid.create().toString(),
    annotationName: GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
    annotationID: '1',
    active: 'true',
    option: 'test',
    location: 'test',
    xOffset: '1',
    yOffset: '1',
    tagPath: 'test',
    showLeader: 'true',
    horizontal: 'true',
    showBorder: 'true',
    fittingTagPath: 'test',
    ignoreLength: '10'
  }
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
    getTagsStateFromStorageByTabName: jest.fn(),
    loadImageByTabAndState: jest.fn()
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsItemNumberTagComponent],
      imports: [SysQueSharedUiModule, FormsModule, DxButtonModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade }
      ]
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
    expect(component.locationPlaceholder).toBe("C:\\ProgramData\\Building Data\\Support");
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
      { label: GlobalConstants.SHOW_BORDER, isChecked: true }
    ]);
  });

  it('should have a value cableTrayElevationDataSelection', () => {
    expect(component.conduitSettingsItemNumberDataSelection).toEqual(conduitSettingsItemNumberDataSelection);
  });

  it('should have a value elevationDataFromXml', () => {
    expect(component.itemNumberDataFromXml).toEqual(xmlAnnotation);
  });

  it('should call loadData', () => {
    jest.spyOn(component, 'loadData');
    component.ngOnInit();
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should call loadData for no selection', () => {
    jest.spyOn(component, 'loadData');
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagDataFromLocalStorageByTagName').mockReturnValue(null);
    component.ngOnInit();
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should set placementSelectedValue', () => {
    component.loadData(xmlAnnotation);
    expect(component.placementSelectedValue).toBe(xmlAnnotation.location);
  });

  it('should set propertiesItems', () => {
    component.loadData(xmlAnnotation);
    expect(component.propertiesItems).toEqual([
      { label: GlobalConstants.SHOW_LEADER, isChecked: true },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: true },
      { label: GlobalConstants.SHOW_BORDER, isChecked: true }
    ]);
  });

  it('should call setPlacementValueToStorage', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'setPlacementValueToStorage');
    component.onPlacementValueChanged('test');
    expect(mockAnnotationSettingsFacade.setPlacementValueToStorage).toHaveBeenCalled();
  });

  it('should call setPropertiesValueToStorage', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'setPropertiesValueToStorage');
    component.onPropertiesValueChanged({ label: 'test', isChecked: true });
    expect(mockAnnotationSettingsFacade.setPropertiesValueToStorage).toHaveBeenCalled();
  });

  it('should call setTagDataToStorageByTagName', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'setTagPathValueToStorage');
    component.onLocationValueChanged('test');
    expect(mockAnnotationSettingsFacade.setTagPathValueToStorage).toHaveBeenCalled();
  });

  it('should call setFittingTagPathValueToStorage', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'setFittingTagPathValueToStorage');
    component.onFittingsLocationValueChanged('test');
    expect(mockAnnotationSettingsFacade.setFittingTagPathValueToStorage).toHaveBeenCalled();
  });

  it('should call getTagLocationPath', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagLocationPath');
    component.getTagLocationPath();
    expect(mockAnnotationSettingsFacade.getTagLocationPath).toHaveBeenCalled();
  });

  it('should call getFittingsTagLocationPath', () => {
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagLocationPath');
    component.getFittingsTagLocationPath();
    expect(mockAnnotationSettingsFacade.getTagLocationPath).toHaveBeenCalled();
  });

  it('should call ngOnDestroy', () => {
    jest.spyOn(component, 'ngOnDestroy');
    component.ngOnDestroy();
    expect(component.ngOnDestroy).toHaveBeenCalled();
  });
});
