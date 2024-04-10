/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayComponent } from './cable-tray.component';
import { GlobalConstants } from "../../../../../constants/global-constants";
import { SysQueSharedUiModule } from '../../../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { ANNOTATION_SETTINGS_FACADE_TOKEN } from "../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { Guid } from 'guid-typescript';
import { Annotation, DisplayUnit } from '../../../../../models/annotation-settings';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { of } from 'rxjs';

describe('CableTrayComponent', () => {
  let component: CableTrayComponent;
  let fixture: ComponentFixture<CableTrayComponent>;
  const itemsFromXml : Annotation[] = [
    {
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
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.SPOOL_ANNOTATION_NAME,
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
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.SIZE_ANNOTATION_NAME,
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
    },
    {
      id: Guid.create().toString(),
      annotationName: GlobalConstants.ELEVATION_ANNOTATION_NAME,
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
  ];

  const mockAnnotationSettingsFacade = {
    getDisplayUnitsFromStore : jest.fn().mockReturnValue(of(DisplayUnit.Metric)),
    getCableTrayDataFromXml : jest.fn().mockReturnValue(itemsFromXml),
    getTagDataFromLocalStorageByTagName: jest.fn().mockReturnValue(itemsFromXml[0]),
    getTagDataFromXmlByTabNameAndAnnotationName : jest.fn().mockReturnValue(itemsFromXml[0]),
    getActivePropertyByTagName : jest.fn().mockReturnValue(true),
    updateStorage : jest.fn(),
    setActiveValueToLocalStorageByTabNameAndTagName : jest.fn(),
    getOccurrencePropertyByName : jest.fn().mockReturnValue(true),
    getPropertiesPropertyByName : jest.fn().mockReturnValue(true),
    setDefaultSelectionToStorageByTabNameAndAnnotationName : jest.fn(),
    getTagsStateFromStorageByTabName : jest.fn(),
    loadImageByTabAndState : jest.fn(),
    getDataToLoadByTabAndAnnonationName : jest.fn().mockReturnValue(itemsFromXml[0])
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTrayComponent],
      imports: [SysQueSharedUiModule, FormsModule, DxButtonModule],
      providers: [
        { provide: ANNOTATION_SETTINGS_FACADE_TOKEN, useValue: mockAnnotationSettingsFacade }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableTrayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get cable tray data from xml', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getCableTrayDataFromXml).toHaveBeenCalled();
  });

  it('should get tag data from local storage', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getTagDataFromLocalStorageByTagName).toHaveBeenCalled();
  });

  it('should get tag data from xml', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName).toHaveBeenCalled();
  });

  it('should load data for each tag', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should update storage', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
  });

  it('should get occurrence property by name', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getOccurrencePropertyByName).toHaveBeenCalled();
  });

  it('should get properties property by name', () => {
    component.ngOnInit();
    expect(mockAnnotationSettingsFacade.getPropertiesPropertyByName).toHaveBeenCalled();
  });

  it('should call loadData for no selection', () => {
    jest.spyOn(component, 'loadData');
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagDataFromLocalStorageByTagName')
    .mockReturnValue(null);
    component.ngOnInit();
    jest.spyOn(mockAnnotationSettingsFacade, 'getTagDataFromXmlByTabNameAndAnnotationName')
    .mockReturnValueOnce(itemsFromXml[2])
    .mockReturnValueOnce(itemsFromXml[3])
    .mockReturnValueOnce(itemsFromXml[1])
    .mockReturnValueOnce(itemsFromXml[0]);
    component.ngOnInit();
    expect(component.loadData).toHaveBeenCalled();
  });

  it('should load data', () => {
    component.loadData(itemsFromXml);
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should load data for each tag', () => {
    component.loadData(itemsFromXml);
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should get active properties for each tag based on tag name', () => {
    component.loadData(itemsFromXml);
    expect(mockAnnotationSettingsFacade.getActivePropertyByTagName).toHaveBeenCalled();
  });

  it('should save the state of the tags in the local storage', () => {
    component.loadData(itemsFromXml);
    expect(mockAnnotationSettingsFacade.updateStorage).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.SIZE_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  }
  );

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: true
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.SIZE_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

  it('should set active state for the selected tag in the local storage', () => {
    const item = {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: CableTrayComponent,
      expanded: true,
      enabled: false
    } as SysqueOptionLineVM;
    component.onSwitchClicked(item);
    expect(mockAnnotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalled();
  });

});
